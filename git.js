import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { copyFile, lstat, mkdtemp, open, rename, rm, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { StringDecoder } from 'node:string_decoder';

const patchLimit = 128 * 1024;
const historyLimit = 8 * 1024;
const truncation = '\n[Git output truncated]\n';
const activeOperations = new Set();
const syncTimeout = 120_000;
const syncKillDelay = 1_500;
const operationPaths = [
  'MERGE_HEAD', 'CHERRY_PICK_HEAD', 'REVERT_HEAD', 'REBASE_HEAD',
  'rebase-merge', 'rebase-apply', 'sequencer', 'BISECT_START',
];

export class GitError extends Error {
  constructor(code, message, options) {
    super(message, options);
    this.name = 'GitError';
    this.code = code;
  }
}

function git(cwd, args, { index, input, limit = 64 * 1024, stopAtLimit = false, records, allowed = [0], sync } = {}) {
  const env = { ...process.env, LC_ALL: 'C', GIT_OPTIONAL_LOCKS: '0' };
  // Resolve repository paths from cwd, even when the host was itself started by Git.
  for (const key of [
    'GIT_DIR', 'GIT_WORK_TREE', 'GIT_COMMON_DIR', 'GIT_INDEX_FILE', 'GIT_PREFIX',
    'GIT_OBJECT_DIRECTORY', 'GIT_ALTERNATE_OBJECT_DIRECTORIES', 'GIT_NAMESPACE',
    'GIT_GRAFT_FILE', 'GIT_SHALLOW_FILE', 'GIT_IMPLICIT_WORK_TREE',
  ]) delete env[key];
  if (index) env.GIT_INDEX_FILE = index;
  if (sync) {
    Object.assign(env, {
      GIT_TERMINAL_PROMPT: '0',
      GIT_ASKPASS: '',
      SSH_ASKPASS_REQUIRE: 'never',
      GCM_INTERACTIVE: 'never',
      GIT_EDITOR: 'true',
    });
  }

  return new Promise((resolve, reject) => {
    if (sync?.signal?.aborted) return reject(syncAborted());
    const detached = Boolean(sync) && process.platform !== 'win32';
    const child = spawn('git', args, { cwd, env, detached, stdio: ['pipe', 'pipe', 'pipe'] });
    let interruption;
    let killTimer;
    function stopProcessGroup(signal) {
      try {
        if (detached && child.pid) process.kill(-child.pid, signal);
        else child.kill(signal);
      } catch (error) {
        if (error.code !== 'ESRCH') throw error;
      }
    }
    function interrupt(error) {
      if (interruption) return;
      interruption = error;
      stopProcessGroup('SIGTERM');
      killTimer = setTimeout(() => stopProcessGroup('SIGKILL'), syncKillDelay);
    }
    const abort = () => interrupt(syncAborted());
    const timeout = sync && setTimeout(() => {
      interrupt(new GitError('timeout', 'The Git operation timed out. Refresh the repository status before retrying.'));
    }, syncTimeout);
    sync?.signal?.addEventListener('abort', abort, { once: true });
    const chunks = [];
    const errors = [];
    const decoder = records && new StringDecoder('utf8');
    let pending = '';
    let size = 0;
    let errorSize = 0;
    let truncated = false;

    let processError;
    child.on('error', cause => { processError = cause; });
    child.stdin.on('error', cause => {
      if (cause.code !== 'EPIPE') processError = cause;
    });
    child.stdout.on('data', chunk => {
      if (records) {
        const parts = (pending + decoder.write(chunk)).split('\0');
        pending = parts.pop();
        for (const part of parts) records(part);
        return;
      }
      if (truncated) return;
      const room = limit - size;
      chunks.push(chunk.subarray(0, room));
      size += Math.min(chunk.length, room);
      if (chunk.length > room) {
        truncated = true;
        if (stopAtLimit) child.kill();
      }
    });
    child.stderr.on('data', chunk => {
      const room = 16 * 1024 - errorSize;
      if (room <= 0) return;
      errors.push(chunk.subarray(0, room));
      errorSize += Math.min(chunk.length, room);
    });
    child.on('close', (code, signal) => {
      clearTimeout(timeout);
      clearTimeout(killTimer);
      sync?.signal?.removeEventListener('abort', abort);
      if (interruption) return reject(interruption);
      const stdout = Buffer.concat(chunks).toString('utf8');
      if (!processError && ((truncated && stopAtLimit) || allowed.includes(code))) {
        resolve({ stdout, code, truncated });
        return;
      }
      const stderr = Buffer.concat(errors).toString('utf8').trim();
      if (sync) return reject(syncFailure(sync.action, stdout, stderr));
      if (processError) return reject(new GitError('git', processError.message, { cause: processError }));
      reject(new GitError('git', stderr || stdout.trim() || `git ${args[0]} failed (${signal || code})`));
    });
    child.stdin.end(input);
  });
}

function gitLine(result) {
  return result.stdout.replace(/\n$/, '');
}

function stale() {
  return new GitError('stale', 'The repository changed after the preview. Generate a new preview.');
}

function busy() {
  return new GitError('busy', 'Another Git operation is using this worktree. Retry when it finishes.');
}

function inProgress() {
  return new GitError('inProgress', 'Finish the Git operation or resolve the index conflicts before continuing.');
}

function syncAborted() {
  return new GitError('aborted', 'The Git operation was cancelled. Refresh the repository status before retrying.');
}

function syncFailure(action, stdout, stderr) {
  // Git transport and hook output can contain URLs or credentials.
  if (/Unable to create .*\.lock|cannot lock ref/i.test(stderr)) return busy();
  if (action === 'pull' && /Not possible to fast-forward/i.test(stderr)) {
    return new GitError('nonFastForward', 'The branch and its upstream have diverged. Pull requires a fast-forward.');
  }
  if (action === 'push' && /\[rejected\].*\((?:non-fast-forward|fetch first)\)/i.test(stdout)) {
    return new GitError('nonFastForward', 'The upstream has commits that are missing locally. Push requires a fast-forward.');
  }
  if (/Authentication failed|Permission denied \(publickey|terminal prompts disabled|could not read (?:Username|Password)/i.test(stderr)) {
    return new GitError('auth', 'Git could not authenticate using the configured credentials.');
  }
  return new GitError('git', action === 'pull'
    ? 'Git could not fast-forward from the upstream branch.'
    : 'Git could not push the branch to its upstream.');
}

async function exists(path) {
  try {
    await lstat(path);
    return true;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return false;
  }
}

async function repository(cwd) {
  let root;
  try {
    root = gitLine(await git(cwd, ['rev-parse', '--show-toplevel']));
  } catch (error) {
    if (/not a git repository|must be run in a work tree/i.test(error.message)) {
      throw new GitError('noRepo', 'This directory is outside a Git worktree.');
    }
    throw error;
  }
  const [gitDir, index] = await Promise.all([
    git(root, ['rev-parse', '--absolute-git-dir']).then(gitLine),
    git(root, ['rev-parse', '--path-format=absolute', '--git-path', 'index']).then(gitLine),
  ]);
  return { root, gitDir, index };
}

async function checkOperation(repo) {
  const active = await Promise.all(operationPaths.map(path => exists(join(repo.gitDir, path))));
  if (active.some(Boolean)) throw inProgress();
}

async function indexFingerprint(path) {
  const hash = createHash('sha256');
  try {
    for await (const chunk of createReadStream(path)) hash.update(chunk);
    return hash.digest('hex');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }
}

async function headState(repo) {
  const [branch, head] = await Promise.all([
    git(repo.root, ['symbolic-ref', '-q', 'HEAD'], { allowed: [0, 1] }),
    git(repo.root, ['rev-parse', '--verify', '-q', 'HEAD^{commit}'], { allowed: [0, 1] }),
  ]);
  return {
    root: repo.root,
    branch: branch.code === 0 ? gitLine(branch).replace(/^refs\/heads\//, '') : null,
    head: head.code === 0 ? gitLine(head) : null,
  };
}

async function state(repo) {
  await checkOperation(repo);
  const [current, baseIndex] = await Promise.all([headState(repo), indexFingerprint(repo.index)]);
  return { ...current, baseIndex };
}

async function withOperationLock(repo, run) {
  if (activeOperations.has(repo.index)) throw busy();
  activeOperations.add(repo.index);
  try {
    if (await exists(`${repo.index}.lock`)) throw busy();
    return await run();
  } finally {
    activeOperations.delete(repo.index);
  }
}

async function configValues(repo, key) {
  const values = [];
  await git(repo.root, ['config', '--null', '--get-all', key], {
    allowed: [0, 1], records: value => values.push(value),
  });
  return values;
}

async function remoteDetails(repo, remote) {
  if (remote === '.') return { fetchUrls: ['.'], pushUrls: ['.'], config: [] };
  const name = await git(repo.root, ['check-ref-format', `refs/remotes/${remote}/HEAD`], { allowed: [0, 1] });
  if (name.code !== 0) return null;
  const config = [];
  const prefix = `remote.${remote}.`;
  const urls = async push => {
    const result = await git(repo.root, ['remote', 'get-url', '--all', ...(push ? ['--push'] : []), '--', remote], { allowed: [0, 2, 128] });
    if (result.code !== 0 || result.truncated) return [];
    const values = gitLine(result).split('\n');
    return values.every(Boolean) ? values : [];
  };
  const [fetchUrls, pushUrls] = await Promise.all([
    urls(false),
    urls(true),
    git(repo.root, ['config', '--null', '--get-regexp', '^remote\\.'], {
      allowed: [0, 1], records(value) {
        const key = value.slice(0, value.indexOf('\n'));
        if (key.startsWith(prefix) && key.lastIndexOf('.') === prefix.length - 1) config.push(value);
      },
    }),
  ]);
  return fetchUrls.length ? { fetchUrls, pushUrls, config } : null;
}

function destinationLabel(url) {
  if (!url || /[\x00-\x1f\x7f]/.test(url) || /^[a-z][a-z0-9+._-]*::/i.test(url)) return null;
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(url)) {
    try {
      const parsed = new URL(url);
      if (parsed.protocol === 'file:') return destinationLabel(parsed.pathname);
      if (!['http:', 'https:', 'ssh:', 'git:', 'ftp:', 'ftps:'].includes(parsed.protocol)) return null;
      return parsed.host ? `${parsed.host}${parsed.pathname}` : null;
    } catch {
      return null;
    }
  }
  const scp = /^(?:[^@/:]+@)?(\[[\da-f:]+\]|[^@/:]+):([^?#]+)(?:[?#].*)?$/i.exec(url);
  if (scp && !/^[a-z]:[\\/]/i.test(url)) {
    return /^[^/]*@[^/]*:/.test(scp[2]) ? null : `${scp[1]}:${scp[2]}`;
  }
  const path = url.split(/[?#]/, 1)[0];
  const name = basename(path);
  return name ? ['…', basename(dirname(path)), name].filter(Boolean).join('/') : null;
}

async function upstreamState(repo) {
  const { root, branch, head } = await headState(repo);
  const status = { root, branch, remote: null, ref: null, target: null, stamp: null, pushReady: false };
  if (!branch) return { status, head };
  const [remotes, refs] = await Promise.all([
    configValues(repo, `branch.${branch}.remote`),
    configValues(repo, `branch.${branch}.merge`),
  ]);
  const remote = remotes.at(-1) || null;
  const ref = refs.length === 1 && refs[0].startsWith('refs/') ? refs[0] : null;
  const details = remote && await remoteDetails(repo, remote).catch(() => {
    throw new GitError('git', 'Git could not read the upstream remote configuration.');
  });
  if (details) status.remote = remote;
  if (!ref) return { status, head };
  const validRef = await git(repo.root, ['check-ref-format', ref], { allowed: [0, 1] });
  if (validRef.code !== 0) return { status, head };
  status.ref = ref;
  if (!details) return { status, head };
  status.target = `${remote}/${ref.replace(/^refs\/heads\//, '')}`;
  status.stamp = createHash('sha256').update(JSON.stringify([
    root, repo.gitDir, branch, head, remotes, ref, details,
  ])).digest('hex');
  status.pushReady = Boolean(head && remote !== '.' && !remote.includes('=') &&
    ref.startsWith('refs/heads/') && details.pushUrls.length === 1);
  if (details.pushUrls.length === 1 && details.fetchUrls[0] !== details.pushUrls[0]) {
    status.fetchLocation = destinationLabel(details.fetchUrls[0]);
    status.pushLocation = destinationLabel(details.pushUrls[0]);
    if (!status.fetchLocation || !status.pushLocation) status.pushReady = false;
  }
  return { status, head };
}

export async function upstream(cwd) {
  const { status } = await upstreamState(await repository(cwd));
  return status;
}

export async function syncUpstream(cwd, action, expectedStamp, signal) {
  if (action !== 'pull' && action !== 'push') throw new GitError('git', 'Choose Pull or Push.');
  if (signal?.aborted) throw syncAborted();
  const repo = await repository(cwd);
  return withOperationLock(repo, async () => {
    await checkOperation(repo);
    const conflicts = await git(repo.root, ['ls-files', '--unmerged', '-z'], { limit: 1, stopAtLimit: true });
    if (conflicts.stdout) throw inProgress();
    const { status, head } = await upstreamState(repo);
    if (!status.branch) throw new GitError('detachedHead', 'Check out a branch before pulling or pushing.');
    if (!status.stamp) throw new GitError('noUpstream', 'Configure a single upstream for this branch.');
    if (status.stamp !== expectedStamp) {
      throw new GitError('stale', 'The branch or its upstream changed. Refresh the repository status.');
    }
    const { remote, ref } = status;
    const options = { sync: { action, signal } };
    if (action === 'pull') {
      await git(repo.root, [
        '-c', 'credential.interactive=false', '-c', 'merge.autostash=false',
        'pull', '--ff-only', '--no-rebase', '--no-autostash', '--no-squash',
        '--no-recurse-submodules', '--no-tags', '--no-prune', '--', remote, ref,
      ], options);
      return { changed: (await headState(repo)).head !== head };
    }
    if (!status.pushReady) throw new GitError('pushUnavailable', 'Push requires a commit, an upstream branch, and exactly one remote push URL.');
    // Pin the reviewed commit so a concurrent branch update cannot change the refspec source.
    const result = await git(repo.root, [
      '-c', 'credential.interactive=false', '-c', `remote.${remote}.mirror=false`,
      'push', '--porcelain', '--no-mirror', '--no-follow-tags', '--no-force',
      '--recurse-submodules=no', '--', remote, `${head}:${ref}`,
    ], options);
    return { changed: result.stdout.split('\n').some(line => /^[ *]\t/.test(line)) };
  });
}

function verifyState(current, expected) {
  if (current.root !== expected.root || current.branch !== expected.branch ||
      current.head !== expected.head || current.baseIndex !== expected.baseIndex) throw stale();
}

async function withTemporaryIndex(run) {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-git-index-'));
  try {
    return await run(join(directory, 'index'));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

async function prepareIndex(repo, initial, index, includeUntracked) {
  if (initial.baseIndex !== null) {
    try {
      await copyFile(repo.index, index);
    } catch (error) {
      if (error.code === 'ENOENT') throw stale();
      throw error;
    }
    if (await indexFingerprint(index) !== initial.baseIndex) throw stale();
  }
  const options = { index };
  if (initial.baseIndex === null) {
    // A worktree with a HEAD and no index has no staged entries. Git starts it empty.
    await git(repo.root, ['read-tree', '--empty'], options);
  }
  const conflicts = await git(repo.root, ['ls-files', '--unmerged', '-z'], { index, limit: 1, stopAtLimit: true });
  if (conflicts.stdout) throw inProgress();
  await git(repo.root, ['-c', 'core.splitIndex=false', 'add', includeUntracked ? '-A' : '-u', '--', '.'], options);
  return gitLine(await git(repo.root, ['write-tree'], options));
}

async function baseTree(repo, head) {
  if (head) return gitLine(await git(repo.root, ['rev-parse', `${head}^{tree}`]));
  return gitLine(await git(repo.root, ['hash-object', '-t', 'tree', '--stdin'], { input: '' }));
}

function bounded(result) {
  return result.truncated ? result.stdout + truncation : result.stdout;
}

export async function preview(cwd, includeUntracked = false) {
  includeUntracked = includeUntracked === true;
  const repo = await repository(cwd);
  if (await exists(`${repo.index}.lock`)) throw busy();
  const initial = await state(repo);
  return withTemporaryIndex(async index => {
    const tree = await prepareIndex(repo, initial, index, includeUntracked);
    const base = await baseTree(repo, initial.head);
    verifyState(await state(repo), initial);
    if (tree === base) throw new GitError('clean', 'There are no changes to commit.');

    const files = [];
    let status;
    const diff = [
      'diff', '--no-ext-diff', '--no-textconv', '--no-color',
      '--no-renames', '--no-relative', '--ignore-submodules=none',
    ];
    const [patch, history] = await Promise.all([
      git(repo.root, ['-c', 'core.bigFileThreshold=8m', ...diff, '--patch', '--submodule=short', '--src-prefix=a/', '--dst-prefix=b/', base, tree, '--'], { limit: patchLimit, stopAtLimit: true }).then(bounded),
      initial.head ? git(repo.root, ['log', '-8', '--format=%s', '--no-notes', '--no-decorate', '--no-show-signature', initial.head, '--'], { limit: historyLimit, stopAtLimit: true }).then(bounded) : '',
      git(repo.root, [...diff, '--name-status', '-z', base, tree, '--'], {
        records(record) {
          if (status === undefined) {
            status = record;
          } else {
            files.push({ status, path: record });
            status = undefined;
          }
        },
      }),
    ]);
    verifyState(await state(repo), initial);
    return { ...initial, tree, files, patch, history, includeUntracked };
  });
}

export async function commit(cwd, snapshot, message) {
  if (typeof message !== 'string' || !message.trim() || message.includes('\0')) {
    throw new GitError('git', 'Enter a non-empty commit message.');
  }
  if (!snapshot || typeof snapshot.tree !== 'string' || typeof snapshot.includeUntracked !== 'boolean') throw stale();
  // Copy the reviewed fields before awaiting so the caller cannot mutate the approval.
  const { root, branch, head, baseIndex, tree, includeUntracked } = snapshot;
  const expected = { root, branch, head, baseIndex };
  const repo = await repository(cwd);
  const lockPath = `${repo.index}.lock`;
  return withOperationLock(repo, async () => {
    verifyState(await state(repo), expected);
    return await withTemporaryIndex(async index => {
      const stagedTree = await prepareIndex(repo, expected, index, includeUntracked);
      if (stagedTree !== tree) throw stale();
      if (tree === await baseTree(repo, head)) throw new GitError('clean', 'There are no changes to commit.');
      verifyState(await state(repo), expected);

      // Hold Git's real index lock through the commit. Git and its hooks use the
      // prepared index, and the original index survives a failed commit unchanged.
      let lock;
      try {
        lock = await open(lockPath, 'wx', 0o666);
      } catch (error) {
        if (error.code === 'EEXIST') throw busy();
        throw error;
      }
      let installed = false;
      try {
        verifyState(await state(repo), expected);
        const prepared = await indexFingerprint(index);
        await copyFile(index, lockPath);
        verifyState(await state(repo), expected);
        await git(repo.root, ['-c', 'diff.ignoreSubmodules=none', 'commit', '--file=-'], { index, input: message });
        const shortHash = await git(repo.root, ['rev-parse', '--short', 'HEAD']).then(gitLine);
        try {
          // Hooks may update GIT_INDEX_FILE as they would the index in a normal commit.
          if (await indexFingerprint(index) !== prepared) await copyFile(index, lockPath);
          await lock.close();
          await rename(lockPath, repo.index);
          installed = true;
        } catch (cause) {
          const error = new GitError('indexAfterCommit', `Git created commit ${shortHash}, but the index could not be updated: ${cause.message}`, { cause });
          error.hash = shortHash;
          throw error;
        }
        return shortHash;
      } finally {
        await lock.close();
        if (!installed) {
          try {
            await unlink(lockPath);
          } catch (error) {
            if (error.code !== 'ENOENT') throw error;
          }
        }
      }
    });
  });
}
