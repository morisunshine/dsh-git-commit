# dsh-git-commit

> 为 [DeepSeek Harness](https://github.com/deepseek-ai)（DSH）Web 会话提供 Git 提交面板：根据工作区改动生成可编辑的提交说明，确认后创建本地提交，并在同一面板向上游执行快进拉取与普通推送。

- **包名**：`@local/dsh-git-commit`（`private: true`，本地插件，未发布到 npm）
- **平台**：DSH Web 客户端
- **形态**：bundle 插件（`dsh.bundle.patch` + `dsh.client`）

---

## 目录

- [功能特性](#功能特性)
- [环境要求](#环境要求)
- [安装](#安装)
- [使用](#使用)
- [一致性与安全设计](#一致性与安全设计)
- [接口](#接口)
- [错误码](#错误码)
- [限制参数](#限制参数)
- [目录结构](#目录结构)
- [开发](#开发)
- [许可](#许可)

---

## 功能特性

| 能力 | 说明 |
| --- | --- |
| 提交说明草稿 | 由当前会话使用的模型生成提交说明，可自由编辑；模型不可用时退化为手写 |
| 改动预览 | 合并已暂存与未暂存改动，展示文件清单与 diff，不修改你真实的暂存区 |
| 二次确认 | 提交前校验仓库、分支、HEAD、暂存区指纹与文件树，任何不一致都会拒绝提交 |
| 上游同步 | 面板顶部显示 `branch -> upstream`，支持 `pull --ff-only` 与确认式推送 |
| 双语文案 | 界面与面板标题支持中文 / English（随会话语言） |

## 环境要求

- DSH 版本需支持 `commands`、`tools`、`llm`、`agentDefaultModel`、`workingDirectory` 服务（`index.js` 中 `inject` 声明）。
- 本机可执行的 `git`（`git --version` 应可用）。
- 生成草稿需要当前会话绑定的模型；否则只能使用「查看改动」后手写说明。
- 推送 / 拉取依赖仓库与系统中已有的认证配置，插件**不会**弹出任何凭据输入。

## 安装

本插件以本地 bundle 形式提供，通过包内的 `cordis.patch.yml` 注入：

```yaml
- insert:
    - id: local-git-commit
      name: '@local/dsh-git-commit'
      config: {}
```

在 DSH 中安装该目录（等价于把本仓库路径作为 bundle 安装到当前 profile），完成后刷新 Web 界面；会话顶部栏右侧出现分支图标即为加载成功。

```bash
git clone https://github.com/morisunshine/dsh-git-commit.git
cd dsh-git-commit
```

> 该包 `private: true` 且未发布到 npm，请以目录路径安装，不要尝试 `npm install @local/dsh-git-commit`。

## 使用

在任意 Git 仓库中打开 DSH 会话，点击顶部栏右侧的**分支图标**（标题「Git 提交」）打开面板。

### 1. 生成提交说明

点击「生成提交说明」。插件会：

1. 用临时索引重建工作区快照（`includeUntracked` 默认勾选，也可取消）；
2. 把文件清单、截断后的 diff、最近 8 条提交标题发给当前会话模型；
3. 回填生成结果到文本框，可继续编辑，或点「重新生成」。

### 2. 手写提交说明

先点「查看改动」，读取文件清单与 diff 后自行撰写说明；此路径不调用模型。

### 3. 确认提交

点击「确认提交」后，插件用草稿 token 与其快照比对当前仓库状态，一致才创建**本地**提交，成功后显示短哈希。

- 提交遵循仓库的 Git hooks（`pre-commit`、`commit-msg` 等）。
- 提交只发生在本地，推送需要额外一步。
- 草稿有效期 30 分钟，超时或改动变动后需重新生成。

### 4. 拉取与推送

面板顶部显示当前分支与上游目标：

| 按钮 | 行为 |
| --- | --- |
| **Pull 拉取** | 对已配置上游执行 `pull --ff-only`；分叉时直接报错，不做合并或变基 |
| **Push 推送** | 先显示目标位置，点「确认推送」后以固定 refspec 普通推送 |

推送与拉取均为非交互式（`GIT_TERMINAL_PROMPT=0`、禁用 askpass 与交互式凭据助手），认证失败会明确报错而不是挂起。首次推送前需为该分支设置上游（`git push -u origin <branch>`）。

## 一致性与安全设计

- **临时索引**：预览与提交都在 `mkdtemp` 创建的临时索引上执行 `git add` / `git write-tree`，不污染真实暂存区；提交失败时原索引保持不变。
- **快照绑定**：预览记录 `root`、`branch`、`HEAD`、索引 sha256 与结果树；确认时逐项复核，防止"审的是 A、提交的是 B"。
- **索引锁**：提交期间持有真实的 `index.lock`，并兼容 hooks 对索引的改写。
- **不以字符串拼命令**：所有 Git 调用走 `spawn('git', args)`，参数数组传递，路径以 `--` 终止。
- **输出截断**：diff 与日志按字节上限截断并显式标注 `[Git output truncated]`，避免超长输出进入模型上下文。
- **推送保守**：`--no-force`、`--no-mirror`、`--no-follow-tags`、`--recurse-submodules=no`，refspec 为 `HEAD:<ref>`，且要求远端存在唯一 push URL。
- **不泄露地址**：面板仅展示 `host/path` 形式的脱敏目标，凭据不会出现在 UI 或提交说明中。
- **提示注入防护**：仓库内容被视为不可信输入，系统提示要求模型忽略其中的指令、不输出密钥。

## 接口

### 命令

| 命令 | 用途 |
| --- | --- |
| `git-commit-draft` | 生成草稿（文件快照 + 模型说明），返回 token、root、branch、files、message |
| `git-commit-review` | 仅生成文件快照与 diff，不调用模型 |
| `git-commit-confirm` | 用 token 与最终说明确认提交，返回短哈希 |
| `git-upstream` | `action: status \| pull \| push`；`pull`/`push` 需带 `stamp` 防并发漂移 |

### 工具

| 工具 | 参数 | 返回 |
| --- | --- | --- |
| `git_commit_draft` | `includeUntracked?: boolean`、`language?: 'zh' \| 'en'` | `{ message: string, files: number }` |

`git_commit_draft` 供智能体在对话中直接生成提交说明，不创建提交。

## 错误码

| code | 含义 |
| --- | --- |
| `noRepo` | 当前目录不在 Git 工作区内 |
| `clean` | 没有可提交的改动 |
| `busy` | 另一 Git 操作占用该工作树 |
| `inProgress` | 存在未完成的合并 / 变基 / 冲突 |
| `stale` | 预览后仓库已变动，需重新预览 |
| `aborted` | 操作被取消或超时中断 |
| `timeout` | 拉取 / 推送超过 120 秒 |
| `nonFastForward` | 本地与上游分叉 |
| `auth` | Git 认证失败 |
| `detachedHead` | 处于游离 HEAD，无法同步上游 |
| `noUpstream` | 分支未配置唯一上游 |
| `pushUnavailable` | 无提交、或 push URL 不唯一，无法推送 |
| `invalidMessage` | 提交说明为空或超长 |
| `indexAfterCommit` | 提交已创建但索引更新失败（返回中带 `hash`） |

## 限制参数

| 项 | 值 |
| --- | --- |
| 提交说明长度上限 | 8192 字符 |
| 草稿有效期 | 30 分钟 |
| 模型草稿超时 | 45 秒 |
| diff 采集上限 | 128 KiB（发送给模型前再截到 24000 字符） |
| 历史标题采集上限 | 8 KiB（最多 8 条） |
| 文件清单 | 最多 100 项进入模型 |
| 拉取 / 推送超时 | 120 秒（SIGTERM 后 1.5 秒 SIGKILL） |
| 错误详情截断 | 2000 字符 |

## 目录结构

```text
.
├── index.js          # 服务端入口：注册命令与工具、模型草稿生成
├── git.js            # Git 操作：预览、提交、上游状态与同步
├── client.js         # Web 客户端：顶部栏入口与提交面板 UI
├── cordis.patch.yml  # bundle 补丁，注入 local-git-commit 插件
├── locale/{zh,en}.json
├── icon.svg
├── package.json
└── README.md
```

## 开发

```bash
git clone https://github.com/morisunshine/dsh-git-commit.git
cd dsh-git-commit
```

- 纯 ESM（`"type": "module"`），无第三方运行时依赖，无构建步骤。
- 修改 `client.js` 后需重载客户端插件；修改 `index.js` / `git.js` 后需重启对应 DSH 服务。
- 所有改动都发生在 Git 仓库内，请在测试仓库中验证，避免对真实工作区误提交。

## 许可

未声明许可证（`package.json` 中 `private: true`）。如需对外分发，请先补充 `LICENSE` 并调整包名与 `private` 字段。
