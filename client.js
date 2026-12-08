window.__ModuleLoader__.load({
  id: '@local/dsh-git-commit',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const namespace = 'local-git-commit';
    const slot = 'conversation.session.header.utilities';
    const icons = {
      branch: 'M6 8v8m12-8a6 6 0 0 1-6 6H6 M8 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm0 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM20 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
      files: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
      refresh: 'M20 10a8 8 0 1 0-2 7m2-12v5h-5',
      spark: 'M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6L12 2Z',
      check: 'm5 12 4 4L19 6',
      close: 'm6 6 12 12M18 6 6 18',
      pull: 'M12 3v12m-4-4 4 4 4-4M5 17v4h14v-4',
      push: 'M12 16V4M8 8l4-4 4 4M5 17v4h14v-4',
    };

    function glyph(name, size = 16) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: false,
      }, h('path', { d: icons[name] }));
    }
    const en = {
      title: 'Git commit', generate: 'Generate message', again: 'Regenerate', review: 'Review changes', refresh: 'Refresh changes', confirm: 'Confirm commit',
      reviewing: 'Checking changes…', A: 'Added', M: 'Modified', D: 'Deleted', T: 'Type changed',
      untracked: 'Include untracked files', message: 'Commit message', scope: 'Includes staged and unstaged changes. Partially staged files use their working-tree version.',
      modelInput: 'Generation sends a diff excerpt and recent commit subjects to the session model.',
      generating: 'Generating draft…', committing: 'Creating commit…', detached: 'Detached HEAD',
      complete: 'Local commit created', files: 'Files in this commit', close: 'Close',
      modelError: 'The model could not draft a message. You can enter one below.',
      noRepo: 'This session is outside a Git repository.', clean: 'There are no changes in the selected scope.',
      inProgress: 'Finish the current Git operation before committing here.', busy: 'Another Git operation holds the index lock. Try again shortly.',
      stale: 'This preview is out of date. Refresh changes before committing.',
      invalidMessage: 'Enter a valid commit message.', gitError: 'The Git operation failed.',
      indexAfterCommit: 'Git created the commit. Check the index before continuing.',
      upstream: 'Upstream', refreshUpstream: 'Refresh upstream', pull: 'Pull', push: 'Push', pushConfirm: 'Confirm push', cancel: 'Cancel',
      pushQuestion: 'Push local commits to this branch?',
      checkingSync: 'Checking upstream…', pulling: 'Pulling…', pushing: 'Pushing…',
      pulled: 'Local branch updated.', pushed: 'Local commits pushed.',
      refreshAfterPull: 'Refresh the changes before committing. Your message is still available.',
      fetchLocation: 'Pull source', pushLocation: 'Push destination',
      pullCurrent: 'Nothing new to pull.', pushCurrent: 'Nothing new to push.',
      noUpstream: 'Set an upstream for this branch to use Pull and Push.',
      detachedHead: 'Check out a branch to use Pull and Push.',
      pushUnavailable: 'Push is unavailable for this upstream configuration.',
      syncStale: 'The branch or upstream changed. Review the current target and try again.',
      nonFastForward: 'Git rejected the update because it cannot fast-forward. Check the local and upstream histories.',
      auth: 'Git authentication failed. Check the credentials configured for this remote.',
      timeout: 'Git did not finish in time. Check the remote before retrying.',
      aborted: 'Git synchronization was interrupted. Check the remote before retrying.',
    };
    const zh = {
      title: 'Git 提交', generate: '生成提交说明', again: '重新生成', review: '查看改动', refresh: '刷新改动', confirm: '确认提交',
      reviewing: '正在读取改动…', A: '新增', M: '修改', D: '删除', T: '类型变更',
      untracked: '包含未跟踪文件', message: '提交说明', scope: '包含已暂存和未暂存的改动。同一文件部分暂存时，以工作区版本为准。',
      modelInput: '生成时会向会话模型发送部分差异和近期提交标题。',
      generating: '正在生成草稿…', committing: '正在创建提交…', detached: '分离的 HEAD',
      complete: '已创建本地提交', files: '待提交文件', close: '关闭',
      modelError: '模型未能生成提交说明，可以在下方手动填写。',
      noRepo: '当前会话目录不在 Git 仓库中。', clean: '当前范围内没有可提交的改动。',
      inProgress: '请先完成仓库中正在进行的 Git 操作。', busy: 'Git 暂存区正被占用，请稍后重试。',
      stale: '预览已过期或改动已变化，请先刷新改动。',
      invalidMessage: '请填写有效的提交说明。', gitError: 'Git 操作失败。',
      indexAfterCommit: 'Git 已创建提交，请检查暂存区后再继续。',
      upstream: '上游分支', refreshUpstream: '刷新上游分支', pull: 'Pull 拉取', push: 'Push 推送', pushConfirm: '确认推送', cancel: '取消',
      pushQuestion: '将本地提交推送到此分支？',
      checkingSync: '正在检查上游分支…', pulling: '正在拉取…', pushing: '正在推送…',
      pulled: '本地分支已更新。', pushed: '本地提交已推送。',
      refreshAfterPull: '提交前请点击「刷新改动」。已编辑的说明仍会保留。',
      fetchLocation: '拉取来源', pushLocation: '推送目标',
      pullCurrent: '没有新的提交可拉取。', pushCurrent: '没有新的提交可推送。',
      noUpstream: '请先为当前分支设置上游，再使用拉取和推送。',
      detachedHead: '请先切换到一个分支，再使用拉取和推送。',
      pushUnavailable: '当前上游配置不支持从这里推送。',
      syncStale: '分支或上游已变化，请核对当前目标后重试。',
      nonFastForward: 'Git 拒绝了这次更新，因为无法快进。请检查本地和上游的提交历史。',
      auth: 'Git 认证失败，请检查该远端的凭据配置。',
      timeout: 'Git 同步超时，请检查远端状态后再重试。',
      aborted: 'Git 同步已中断，请检查远端状态后再重试。',
    };

    const css = `
      .dgc { color:var(--dsw-alias-label-primary); font:inherit; font-size:13px; line-height:1.5; }
      .dgc button { display:inline-flex; align-items:center; justify-content:center; gap:6px; font:inherit; line-height:1.35; min-height:32px; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; padding:4px 10px; color:inherit; background:var(--dsw-alias-bg-layer-1); cursor:pointer; white-space:nowrap; }
      .dgc svg { flex:none; vertical-align:middle; }
      .dgc .dgc-icon-button { width:32px; padding:0; border-color:transparent; background:transparent; color:var(--dsw-alias-label-secondary); }
      .dgc button:hover:not(:disabled), .dgc button[aria-expanded=true] { background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-primary); }
      .dgc button:disabled { opacity:.52; cursor:default; }
      .dgc :is(button,input,textarea,summary):focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:2px; }
      .dgc button.dgc-primary { border-color:var(--dsw-alias-brand-primary); color:var(--dsw-alias-brand-primary); font-weight:600; }
      .dgc .dgc-dialog { --dgc-top:clamp(12px, 10dvh, 84px); box-sizing:border-box; inline-size:min(520px, calc(100vw - 24px)); max-height:calc(100dvh - var(--dgc-top) - 12px); margin-block-start:var(--dgc-top); padding:0; border:1px solid var(--dsw-alias-border-l2); border-radius:14px; color:inherit; background:var(--dsw-alias-bg-overlay); }
      .dgc .dgc-dialog[open] { display:flex; flex-direction:column; }
      .dgc .dgc-header, .dgc .dgc-footer { flex:none; }
      .dgc .dgc-body { overflow-y:auto; }
      .dgc-dialog::backdrop { background:color-mix(in srgb, var(--dsw-alias-label-primary) 20%, transparent); }
      .dgc .dgc-header { padding:12px 16px; border-bottom:1px solid var(--dsw-alias-border-l1); }
      .dgc .dgc-heading { margin:0; font-size:15px; font-weight:600; }
      .dgc .dgc-body { display:grid; gap:12px; padding:14px 16px; }
      .dgc .dgc-sync { display:grid; gap:8px; padding:10px; border:1px solid var(--dsw-alias-border-l1); border-radius:9px; background:var(--dsw-alias-bg-layer-1); }
      .dgc .dgc-sync-target { min-width:0; flex:1 1 160px; }
      .dgc .dgc-sync-confirm { display:grid; gap:8px; padding-top:8px; border-top:1px solid var(--dsw-alias-border-l1); }
      .dgc .dgc-footer { display:grid; gap:7px; padding:12px 16px; border-top:1px solid var(--dsw-alias-border-l1); }
      .dgc .dgc-row { display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
      .dgc .dgc-between { justify-content:space-between; }
      .dgc .dgc-secondary { color:var(--dsw-alias-label-secondary); margin:0; }
      .dgc .dgc-mono { font-family:ui-monospace,monospace; overflow-wrap:anywhere; }
      .dgc summary { cursor:pointer; }
      .dgc .dgc-files { list-style:none; padding:5px 10px; margin:6px 0 0; max-height:160px; overflow:auto; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-layer-1); }
      .dgc .dgc-files li { display:grid; grid-template-columns:6.5rem minmax(0,1fr); gap:6px; align-items:start; padding:4px 0; }
      .dgc .dgc-files li + li { border-top:1px solid var(--dsw-alias-border-l1); }
      .dgc textarea { display:block; box-sizing:border-box; width:100%; min-height:88px; max-height:200px; margin-top:5px; padding:8px 10px; color:inherit; background:var(--dsw-alias-bg-base); border:1px solid var(--dsw-alias-border-l2); border-radius:8px; resize:vertical; font:inherit; }
      @media (pointer:coarse) { .dgc textarea { font-size:16px; } }
      .dgc .dgc-error { color:var(--dsw-alias-state-error-primary); white-space:pre-wrap; overflow-wrap:anywhere; margin:0; max-height:100px; overflow:auto; }
      .dgc .dgc-done { color:var(--dsw-alias-state-success-primary); margin:0; }
    `;

    function panelFor(ctx) {
      const t = ctx.locale.bind(namespace);
      return function GitPanel({ sessionId }) {
        const locale = React.useSyncExternalStore(
          (listener) => ctx.locale.subscribe(listener), () => ctx.locale.getSnapshot());
        const [open, setOpen] = React.useState(false);
        const [untracked, setUntracked] = React.useState(true);
        const [draft, setDraft] = React.useState(null);
        const [message, setMessage] = React.useState('');
        const [busy, setBusy] = React.useState('');
        const [error, setError] = React.useState(null);
        const [hash, setHash] = React.useState('');
        const [upstream, setUpstream] = React.useState(null);
        const [upstreamError, setUpstreamError] = React.useState(null);
        const [syncNotice, setSyncNotice] = React.useState('');
        const [confirmPush, setConfirmPush] = React.useState(false);
        const working = React.useRef(false);
        const dialog = React.useRef(null);
        const status = React.useRef(null);
        const syncStatus = React.useRef(null);
        const pushButton = React.useRef(null);
        const restorePushFocus = React.useRef(false);
        const editor = React.useRef(null);
        const focusAfterAction = React.useRef(false);
        const id = React.useId();
        const headingId = `${id}-heading`;

        React.useEffect(() => {
          if (!open || !focusAfterAction.current) return;
          const target = focusAfterAction.current === 'sync' ? syncStatus.current : status.current;
          if (busy) {
            target?.focus({ preventScroll: true });
            return;
          }
          const focus = focusAfterAction.current === 'sync' || error || hash ? target : editor.current;
          focusAfterAction.current = false;
          focus?.focus();
        }, [open, busy, error, hash, syncNotice]);

        React.useEffect(() => {
          if (confirmPush || !restorePushFocus.current) return;
          restorePushFocus.current = false;
          pushButton.current?.focus();
        }, [confirmPush]);

        function cancelPush() {
          restorePushFocus.current = true;
          setConfirmPush(false);
        }

        async function run(command, data) {
          const rpc = await ctx.remote.commands.execute(sessionId, `/${command} ${JSON.stringify(data)}`, []);
          if (!rpc.ok || !rpc.value) throw new Error(rpc.error?.message ?? 'Command unavailable');
          const { kind, text } = rpc.value.result;
          if (kind === 'error') {
            let failure;
            try { failure = JSON.parse(text); } catch { throw new Error(text); }
            throw Object.assign(new Error(failure.detail), { code: failure.code });
          }
          return text;
        }

        async function loadUpstream() {
          try {
            setUpstream(JSON.parse(await run('git-upstream', { action: 'status' })));
            setUpstreamError(null);
          } catch (cause) {
            setUpstream(null);
            setUpstreamError(cause);
          }
        }

        async function perform(action, moveFocus = true) {
          if (working.current) return;
          const syncing = action === 'checkingSync' || action === 'pulling' || action === 'pushing';
          working.current = true;
          focusAfterAction.current = moveFocus && (syncing ? 'sync' : 'commit');
          setBusy(action);
          setError(null);
          setSyncNotice('');
          setConfirmPush(false);
          if (action === 'committing') setHash('');
          try {
            if (action === 'checkingSync') {
              await loadUpstream();
            } else if (action === 'pulling' || action === 'pushing') {
              const pull = action === 'pulling';
              const { changed } = JSON.parse(await run('git-upstream', { action: pull ? 'pull' : 'push', stamp: upstream.stamp }));
              if (pull && changed) setDraft((current) => current && { ...current, token: null, invalidatedByPull: true });
              setSyncNotice(pull ? (changed ? 'pulled' : 'pullCurrent') : (changed ? 'pushed' : 'pushCurrent'));
              await loadUpstream();
            } else if (action === 'committing') {
              const nextHash = await run('git-commit-confirm', { token: draft.token, message });
              setHash(nextHash);
              setDraft(null);
              setMessage('');
              await loadUpstream();
            } else {
              setDraft(null);
              const language = locale.active.toLowerCase().startsWith('zh') ? 'zh' : 'en';
              const reviewOnly = action === 'reviewing';
              const command = reviewOnly ? 'git-commit-review' : 'git-commit-draft';
              const next = JSON.parse(await run(command, { includeUntracked: untracked, language }));
              setDraft(next);
              if (!reviewOnly && next.message) setMessage(next.message);
            }
          } catch (cause) {
            const code = Object.hasOwn(en, cause.code) ? cause.code : 'gitError';
            setError({ code, syncing, detail: code === 'gitError' || code === 'indexAfterCommit' ? cause.message : '' });
            if (action === 'committing') setDraft((current) => current && { ...current, token: null });
            if (action === 'pulling' || action === 'pushing') await loadUpstream();
          } finally {
            working.current = false;
            setBusy('');
          }
        }

        const button = (label, icon, action, props = {}) => h('button', {
          type: 'button', onClick: action, ...props,
        }, glyph(icon), t(label));

        return h('div', { className: 'dgc' }, h('style', null, css),
          h('button', {
            type: 'button', 'aria-haspopup': 'dialog', 'aria-expanded': open, 'aria-controls': id,
            onClick: () => { dialog.current.showModal(); setOpen(true); void perform('checkingSync', false); },
          }, glyph('branch', 18), t('title')),
          h('dialog', {
            id, ref: dialog, className: 'dgc-dialog', 'aria-labelledby': headingId,
            onClose: () => { setOpen(false); setConfirmPush(false); },
            onCancel: (event) => {
              if (working.current || confirmPush) event.preventDefault();
              if (!working.current && confirmPush) cancelPush();
            },
          },
          h('header', { className: 'dgc-header dgc-row dgc-between' },
            h('h2', { id: headingId, className: 'dgc-heading dgc-row' }, glyph('branch', 18), t('title')),
            h('button', {
              type: 'button', className: 'dgc-icon-button', title: t('close'), 'aria-label': t('close'),
              disabled: Boolean(busy), onClick: () => dialog.current.close(),
            }, glyph('close'))),
          h('div', { className: 'dgc-body' },
            h('section', { className: 'dgc-sync', 'aria-label': t('upstream') },
              h('div', { className: 'dgc-row dgc-between' },
                h('div', { className: 'dgc-sync-target', title: upstream?.root }, h('strong', null, t('upstream')),
                  upstream?.target && h('div', { className: 'dgc-secondary dgc-mono' }, `${upstream.branch} → ${upstream.target}`)),
                h('div', { className: 'dgc-row' },
                  button('pull', 'pull', () => perform('pulling'), { disabled: Boolean(busy) || !upstream?.stamp || confirmPush }),
                  button('push', 'push', () => setConfirmPush(true), {
                    ref: pushButton, 'aria-expanded': confirmPush, disabled: Boolean(busy) || !upstream?.pushReady || confirmPush,
                  }),
                  h('button', {
                    type: 'button', className: 'dgc-icon-button', title: t('refreshUpstream'), 'aria-label': t('refreshUpstream'),
                    disabled: Boolean(busy), onClick: () => perform('checkingSync'),
                  }, glyph('refresh')))),
              upstreamError && h('p', { className: 'dgc-error', role: 'alert' },
                upstreamError.code === 'noRepo' ? t('noRepo') : `${t('gitError')} ${upstreamError.message}`),
              upstream && !upstream.target && h('p', { className: 'dgc-secondary' }, t(upstream.branch ? 'noUpstream' : 'detachedHead')),
              upstream?.target && !upstream.pushReady && h('p', { className: 'dgc-secondary' }, t('pushUnavailable')),
              upstream?.fetchLocation && h('p', { className: 'dgc-secondary dgc-mono' }, `${t('fetchLocation')} · ${upstream.fetchLocation}`),
              upstream?.pushLocation && h('p', { className: 'dgc-secondary dgc-mono' }, `${t('pushLocation')} · ${upstream.pushLocation}`),
              confirmPush && h('div', { className: 'dgc-sync-confirm' },
                h('p', { className: 'dgc-secondary' }, t('pushQuestion'), ' ', h('strong', { className: 'dgc-mono' },
                  [upstream.target, upstream.pushLocation].filter(Boolean).join(' · '))),
                h('div', { className: 'dgc-row' },
                  button('pushConfirm', 'check', () => perform('pushing'), { className: 'dgc-primary' }),
                  button('cancel', 'close', cancelPush, { autoFocus: true }))),
              h('div', { ref: syncStatus, tabIndex: -1, 'aria-label': t('upstream') },
                h('div', { role: 'status' },
                  ['checkingSync', 'pulling', 'pushing'].includes(busy) && h('p', { className: 'dgc-secondary' }, t(busy)),
                  syncNotice && h('p', { className: 'dgc-done dgc-row' }, glyph('check'), t(syncNotice))),
                error?.syncing && h('p', { className: 'dgc-error', role: 'alert' }, t(error.code), error.detail && `\n${error.detail}`))),
            draft?.invalidatedByPull && h('p', { className: 'dgc-secondary', role: 'status' }, t('refreshAfterPull')),
            h('p', { className: 'dgc-secondary' }, t('scope')),
            h('label', { className: 'dgc-row' }, h('input', {
              type: 'checkbox', checked: untracked, disabled: Boolean(busy),
              onChange: (event) => { setUntracked(event.target.checked); setDraft(null); setError(null); },
            }), t('untracked')),
            draft && h(React.Fragment, null,
              h('div', { className: 'dgc-secondary dgc-mono dgc-row', title: draft.root },
                glyph('branch', 14), h('span', null, `${draft.root} · ${draft.branch ?? t('detached')}`)),
              h('details', { open: true }, h('summary', null, `${t('files')} (${draft.files.length})`),
                h('ul', { className: 'dgc-files dgc-mono' }, draft.files.map(({ status, path }, index) =>
                  h('li', { key: index }, h('span', { className: 'dgc-secondary' }, Object.hasOwn(en, status) ? t(status) : status),
                    h('span', null, /[\u0000-\u001f\u007f]/u.test(path) ? JSON.stringify(path) : path))))),
              draft.modelError && h('p', { className: 'dgc-secondary', role: 'status' }, t('modelError')),
              h('label', null, t('message'), h('textarea', {
                ref: editor, value: message, maxLength: 8192, disabled: Boolean(busy), rows: 3,
                onChange: (event) => setMessage(event.target.value),
              }))),
            error && !error.syncing && h('p', { className: 'dgc-error', role: 'alert' }, t(error.code), error.detail && `\n${error.detail}`)),
          h('footer', { className: 'dgc-footer' },
            h('div', { className: 'dgc-row dgc-between' },
              h('div', { className: 'dgc-row' },
                button(draft ? 'refresh' : 'review', draft ? 'refresh' : 'files', () => perform('reviewing'), { disabled: Boolean(busy) }),
                button(draft?.message ? 'again' : 'generate', 'spark', () => perform('generating'), { disabled: Boolean(busy) })),
              draft && button('confirm', 'check', () => perform('committing'), {
                className: 'dgc-primary', disabled: Boolean(busy) || !draft.token || !message.trim(),
              })),
            h('p', { className: 'dgc-secondary' }, t('modelInput')),
            h('div', { ref: status, tabIndex: -1, role: 'status', 'aria-label': error ? t(error.code) : undefined },
              ['reviewing', 'generating', 'committing'].includes(busy) && h('p', { className: 'dgc-secondary' }, t(busy)),
              hash && h('p', { className: 'dgc-done dgc-row' }, glyph('check'), `${t('complete')} · ${hash}`)))));
      };
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.commands'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(namespace, { en, zh }));
        const Panel = panelFor(ctx);
        ctx.slots.inject(slot, () => ctx.slots.register({
          name: slot, id: namespace, order: 5,
        }, (props) => h(Panel, { key: props.sessionId, sessionId: props.sessionId })));
      },
    };
  },
});
