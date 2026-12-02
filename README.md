# clash-ai-rules

个人专用的「非大陆 AI」分流规则集，供 **Mihomo / Clash Verge Rev** 使用。

只做一件事：把三类海外原生 AI 的域名，稳定地钉进 `🔮 AI` 代理组，
不被 `myproxy`、`github-domain`、`twitter-domain`、`google-domain`、`microsoft-domain`
这些排在前面的规则集截胡，也不会把大陆模型中转站误抓进来。

## 覆盖范围

| 生态 | 典型客户端 | 关键域名 |
| --- | --- | --- |
| Codex / OpenAI | `codex` CLI、ChatGPT 网页、Azure OpenAI | `openai.com`、`chatgpt.com`、`oaistatic.com`、`oaiusercontent.com`、`openai.azure.com` |
| agy / Antigravity / Gemini | `agy`、Antigravity IDE、Cloud Code Assist、AI Studio | `antigravity.google`、`antigravity-unleash.goog`、`cloudcode-pa.googleapis.com`、`daily-cloudcode-pa.googleapis.com`、`generativelanguage.googleapis.com`、`ai.studio`、`gemini.google.com` |
| Claude / Anthropic | `claude` CLI、claude.ai、Claude Code | `anthropic.com`、`claude.ai`、`claude.com` |
| 其它海外 AI | Trae 海外版 | `trae-api-sg.mchost.guru` |

**故意不收**：普通 Google 搜索 / Gmail / YouTube、GitHub 普通仓库、`*.cn` 与大陆中转站。

## 文件

- `my-ai.yaml` — 规则集本体，`behavior: classical`，`payload` 里只有匹配条件、不含策略。
- `README.md` — 本说明。

## 在 Clash Verge Rev 里怎么用

### 1. 加一个 rule-provider

订阅档案的 **Merge / Script** 里加入（或直接改 profile 的 yaml）：

```yaml
rule-providers:
  my-ai:
    type: http
    behavior: classical
    format: yaml
    interval: 86400
    proxy: 默认
    url: "https://raw.githubusercontent.com/RovaLab/clash-ai-rules/main/my-ai.yaml"
    path: ./rule-providers/my-ai.yaml
```

> 仓库名或用户名不是 `RovaLab/clash-ai-rules` 时，只改 `url` 这一行即可。
> 想用本地文件（不联网更新）就换成：
>
> ```yaml
>   my-ai:
>     type: file
>     behavior: classical
>     format: yaml
>     path: ./rule-providers/my-ai.yaml
> ```

### 2. 规则顺序（关键）

`my-ai` 与 `ai-domain`（`category-ai-!cn.mrs` 底座）必须排在
`myproxy`、`github-domain`、`twitter-domain`、`google-domain`、`microsoft-domain` **之前**，
放在 `myreject` / `fuckmiui` / `fuckfz` **之后**：

```yaml
  - RULE-SET,myreject,REJECT
  - RULE-SET,fuckmiui,REJECT
  - RULE-SET,fuckfz,REJECT
  - RULE-SET,my-ai,🔮 AI          # ← 自有规则集优先
  - RULE-SET,ai-domain,🔮 AI      # ← 上游 AI 底座兜底
  - RULE-SET,myproxy,默认
  - RULE-SET,fcm-domain,📲 GoogleFCM
  - RULE-SET,github-domain,🐙 GitHub
  ...
```

规则是**自上而下第一条命中即生效**。顺序错了，`openai.com` 会被更靠前的
`myproxy` 或 `microsoft-domain` 先吃掉，AI 分组就形同虚设。

### 3. 进程兜底（可选）

`PROCESS-NAME` 不能写进 rule-provider，要单独放进主配置的 `rules:`：

```yaml
  - PROCESS-NAME,codex.exe,🔮 AI
  - PROCESS-NAME,agy.exe,🔮 AI
  - PROCESS-NAME,claude.exe,🔮 AI
```

**不要**放 `node.exe`、`python.exe`、`chrome.exe` 这类通用进程。

## 和本机 17891–17894 多端口的关系

本机的 `17891`（codex）、`17892`（agy）、`17893`（claude-magpie / gemini-magpie）、
`17894`（grok-magpie）来自 Clash Verge 的 **Script 扩展**注入的 `listeners`，
配合 `IN-NAME` 规则各自指向专属分组：

```js
config.listeners.push({name:"t3-codex", type:"mixed", listen:"127.0.0.1", port:17891}, ...)
rules.push("IN-NAME,t3-codex,🤖Codex自动")
```

`settings.json` 里各 provider 的 `HTTP_PROXY=http://127.0.0.1:1789x` 就是打到这些监听口。
它们是**在 `mixed-port` 之外额外开的入站口**，和 `mixed-port` / TUN 不冲突；
但如果你换成一份全新的独立 profile（没有这段 script），这些端口会消失，
`agy` 等客户端会直接连不上代理 —— 届时需要把 `listeners` + `IN-NAME` 一起补回去。

## 维护

1. 新增域名 → 改 `my-ai.yaml` → 本地 `mihomo -t -f` 或 Clash Verge 的配置检查。
2. `git commit` → `git push`。
3. 客户端等 `interval`（24h）自动拉取，或在 Clash Verge 里手动「更新」该 provider。
