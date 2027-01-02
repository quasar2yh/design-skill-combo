# Design Skill Combo

[한국어](README.md) · [English](README.en.md) · **简体中文** · [日本語](README.ja.md)

**用 Claude Code 和 Codex CLI 按不同技能、模型和 effort 运行同一个提示词，再并排比较结果。**

[打开结果画廊](https://quasar2yh.github.io/design-skill-combo/) · [详细结果](RESULTS.md)（韩语）

提示词、画廊界面和结果笔记都是韩语，本页只翻译 README。

![用各个技能运行图表提示词的结果对比](docs/compare/diagram.jpg)

## 功能

- **三类变体**：只用模型的 `baseline`；装好所有技能、让模型自己挑选的 `auto`；以及用 `/插件:技能` 强制调用某个技能的技能变体。全部在相同条件下运行。
- **FSS（full skill stack）**：先用提示词做出成果，再在同一对话中依次调用技能包里的各个子技能加以改进。五个 three.js 技能包都备有逐步提示词，画廊中可以全部查看。
- **隔离的运行环境**：每次运行都从一个空的临时文件夹开始，运行者自己的技能、插件、MCP 和 CLAUDE.md 都不会带入，只加载该变体指定的插件。技能固定到提交 SHA。
- **自动采集**：每次运行把耗时、费用（按 API 单价换算）、轮次与 token、模型实际调用的技能、生成的文件和完整对话记录写入 `meta.json`，并用浏览器给结果 HTML 截图。
- **需求项检查**：把提示词要求的项目写成正则表达式，工具会在渲染后的页面上找出缺失项、被截断的文字和 JS 错误。
- **游戏与动画场景测量**：由工具驱动页面的时钟，让所有结果都在相同时刻截图，所有游戏都接受相同的输入。同时测量帧率、空白画面、控制台错误，以及场景能否自动播放和循环。
- **自动评估**：按类别的评分标准（设计图 · 说明 · 数据 · UX/UI · 幻灯片）为每次运行逐项打分并给出理由，合计为满分 100 的综合分。评估模型只看截图和测量值，不知道结果是哪个模型或技能做的。游戏和动画场景不打分，由人在锦标赛中挑选。
- **对比画廊**，发布在 GitHub Pages 上：
  - 在起始页选择媒介（网页、幻灯片、游戏或动画场景），每页顶部的横条可直接切换到其他媒介
  - 缩略图画廊，以及最多 4 个结果并排的实时对比
  - 评估页（网页和幻灯片）：按综合、最佳结果、Token 效率和核心标准排名，并附质量–Token 散点图
  - 锦标赛：在隐藏条件的结果中一轮一轮地挑选，直到只剩一个冠军。点赞和冠军可以匿名收集，无需登录。
- **可续跑**：已成功的运行会被跳过；因用量上限而停止的运行会保留对话和文件，用同一条命令即可从中断处继续。

## 对比图

每一格是结果 HTML 的首屏（1440px），上方标注耗时、费用和通过的需求项数。在画廊里可以打开完整页面亲手操作。

**线框图**：虚构的社区物品租借服务"모음（Moeum）"的 3 套移动端方案

![线框图对比](docs/compare/wireframe.jpg)

**原型**：可以直接点击的"모음"租借申请流程移动端原型

![原型对比](docs/compare/prototype.jpg)

**落地页**："모음"的服务介绍落地页（桌面端和移动端）

![落地页对比](docs/compare/landing.jpg)

<details>
<summary><b>代码结构 · 规则说明 · Mermaid · 数据图表 · 模型与 effort 对比</b></summary>

![代码结构图对比](docs/compare/repo-diagram.jpg)

![规则说明页对比](docs/compare/explainer.jpg)

![Mermaid 对比](docs/compare/mermaid-redraw.jpg)

![数据图表对比](docs/compare/data-chart.jpg)

![图表：模型与 effort 对比](docs/compare/diagram-models.jpg)

![线框图：模型与 effort 对比](docs/compare/wireframe-models.jpg)

![原型：模型与 effort 对比](docs/compare/prototype-models.jpg)

![落地页：模型与 effort 对比](docs/compare/landing-models.jpg)

![代码结构图：模型与 effort 对比](docs/compare/repo-diagram-models.jpg)

![规则说明页：模型与 effort 对比](docs/compare/explainer-models.jpg)

![Mermaid：模型与 effort 对比](docs/compare/mermaid-redraw-models.jpg)

![数据图表：模型与 effort 对比](docs/compare/data-chart-models.jpg)

</details>

## 结果摘要

以下是 8 个网页提示词共 110 次运行的结果（Claude 94 次，GPT 16 次）。图表的九个条件各运行了 2–3 次，除线框图外其余六个提示词的只用模型的 Opus `high` 各运行了 2 次，其他条件各运行 1 次，请把结果看作趋势而非排名。表格和各提示词的观察记录见 [RESULTS.md](RESULTS.md)。

- 用**自动评估**（Opus 5.5 `high`）给全部 110 次运行打了分。技能在线框图、数据图表和代码仓库图上高于只用模型的 Opus `high`，在设计图和 Mermaid 上则更低，落地页则因技能而异。同一条件重复运行，分数最多相差 27 分，所以单次运行之间几分的差距不能当作优劣。
- 几乎所有运行都满足了全部需求项；我们重新验算过数字的数据图表和说明页也全部正确。技能改变的与其说是内容，不如说是**呈现方式**（布局、风格，以及流程播放器、方案切换之类的设计）。
- `auto` 会自己挑选合适的技能（图表 → diagram-design，Mermaid → import-mermaid，说明页 → archify，落地页 → taste-skill，其余 → effective-html）。在仓库结构图上它没有调用任何技能。
- 不用技能的 Sonnet `high` 和 Opus `low` 比 Opus `high` 的技能运行更便宜、更快，同时几乎满足了全部需求项。在用同一版本重复运行的图表中，diagram-design 的费用是 Sonnet 的 2.9 倍、Opus `low` 的 1.9 倍。
- 其余六个提示词也用不带技能的 Sonnet · Haiku `high` 和 Opus `low` · `medium` 各运行了一次。24 次运行都做对了要求的交互和数字，各提示词的平均值从 Opus `low` 的 1.5 分钟 · $0.41 到 `medium` 的 4.4 分钟 · $1.03（Haiku 为 $0.08）。同一版本的 Opus `high` 平均为 8.0 分钟 · $1.89，是 `medium` 的 1.8 倍，但平均评估分数的差距在 3 分以内。差别出在收尾上，比如图的整理和可点击的辅助功能。
- 在线框图中，把 Opus 的 effort 从 `low` 提到 `max`，每升一级耗时和费用大约翻一倍，但满足的需求项和方案构成几乎不变。在重复运行的图表中，`low` 与 `medium` 几乎相同（平均 $0.93 和 $1.02），到 `high` 时费用翻倍（$1.99）。
- 面向网站的技能 taste-skill 做一张落地页要 57–97 分钟、$8–13。其他变体大约 15 分钟、$3。
- 重复运行图表后，耗时和费用与首次运行相差很大。Opus `high` 中只用模型的运行和 diagram-design 的耗时不到首次的一半，费用为首次的 53–66%；而 `low` 的费用增加了 19–25%，archify 增加了 87%。期间 Claude Code 的版本也变了，因此耗时和费用只应在同一版本的运行之间比较。

## 运行环境

各变体之间只有两处不同：**加载的插件，以及加在提示词前面的技能调用**。其余条件完全相同。

| 变体 | 加载的插件 | 提示词 |
|---|---|---|
| `baseline` | 无 | 原文 |
| `auto` | 全部 5 个 | 原文；是否使用技能由模型决定 |
| `auto-slides` | 加上 3 个幻灯片技能，共 8 个 | 用于幻灯片提示词；原文 |
| `threejs-skills` | 仅该插件 | 原文；它没有需要先调用的入口技能，由模型自己挑选 |
| 其他技能变体 | 包含该技能的那一个插件 | 前面加上 `/插件:技能` |

上表是基本方式。FSS 方式（`--modes fss`）在提示词之后，为每个子技能再发送一条消息；步骤提示词方式（`--modes steps`）不加载技能，只发送同样的文字。这两种方式只用于详细需求（`-full` 提示词），画廊中也归在其下。

- **即使本机装了技能，也不会进入 baseline。** 每次运行都在仓库外的空临时文件夹中，以新的对话启动 `claude -p`。对话只用于在触及用量上限后继续运行，运行结束后即删除。
  - `--setting-sources project` 让它不读取用户文件夹（`~/.claude`）的设置。
  - 工作文件夹在仓库外，所以本仓库的 `.claude/settings.json` 也不会被读取。
  - 插件只通过 `--plugin-dir` 加入变体指定的那些。
- Claude Code 自带的技能也会关闭，且不接入任何 MCP 服务器。baseline 的模型拿不到技能列表，因此无法自行调用技能。
- 系统提示词、公共指令、允许的工具以及时间和费用上限，所有变体都相同。预设可以单独设定上限，effort 为 `max` 的运行不设上限。外部生成服务（Tripo、Gemini、ElevenLabs）的 API 密钥不会传给运行。baseline 不是通过 API 只调用模型，而是没有技能的 Claude Code。
- 运行开始时 Claude Code 报告的技能和插件列表会记入 `meta.json`，可以据此确认确实没有带入技能。

各参数的说明、Codex CLI 的隔离方式、检查命令和局限见 [HOW-IT-WORKS.md](HOW-IT-WORKS.md)（韩语）。

## 安装并亲自运行

### 1. 准备

- Node.js 20 及以上、git
- [Claude Code](https://code.claude.com/docs/en/setup) CLI。需要 Pro 及以上套餐或 Console 账号。安装后运行一次 `claude`，在浏览器中登录。

  ```bash
  curl -fsSL https://claude.ai/install.sh | bash   # macOS、Linux、WSL
  irm https://claude.ai/install.ps1 | iex          # Windows PowerShell
  ```

  如果 `claude` 不在 PATH 中，请用 `CLAUDE_BIN` 指定路径（VS Code 扩展自带的二进制文件会被自动找到）。
- [Codex CLI](https://github.com/openai/codex) 0.176.0 或更高版本，只在运行 GPT 模型时需要。安装后运行 `codex`，选择 "Sign in with ChatGPT" 登录。可以用 `CODEX_BIN` 指定其他可执行文件。

  ```bash
  npm install -g @openai/codex
  ```

- 用于截图的 Chrome 或 Edge。两者都没有时，运行 `npx playwright install chromium`。

### 2. 安装

```bash
git clone https://github.com/quasar2yh/design-skill-combo.git
cd design-skill-combo
npm ci                 # 安装截图用的 Playwright
npm run setup          # 按固定提交拉取 13 个技能，并只安装在本仓库内
npm run doctor         # 一次性检查准备项、登录状态和技能安装
```

缺少什么时，`npm run doctor` 会说明修复方法。基准测试开始前也会检查 Claude Code 的登录状态。

#### 技能的安装范围

`npm run setup` 只安装在本仓库内，不会装进用户文件夹（`~/.claude`、`~/.codex`）。技能版本按提交固定在 [bench.config.json](bench.config.json) 的 `skills` 中。

| 位置 | 用途 | git |
|---|---|---|
| `.cache/plugins/` | 基准测试运行。每个变体只用 `--plugin-dir` 加载自己需要的插件 | 忽略 |
| `.claude/settings.json` | 在本仓库中打开的 Claude Code 会话里，以项目范围启用这 8 个插件 | 纳入 |
| `.claude/settings.local.json` | 上述插件文件夹在本机上的路径 | 忽略 |
| `.agents/skills/design-skill-combo/` | 在本仓库中打开的 Codex 会话使用的技能 | 忽略 |

- **更新**：修改 `bench.config.json` 中的提交，再运行一次 `npm run setup`。
- **移除**：`npm run setup -- --remove` 会删除上表中不纳入 git 的文件和注册，让仓库回到刚克隆时的状态。
- **只用于基准测试**：`npm run setup -- --bench-only` 只生成 `.cache/plugins/`，不为 Claude Code 和 Codex 会话注册。
- 本仓库中的 Claude Code 会话会始终带上这 8 个插件（32 个技能）的说明，约 2,500 个 token。
- 用于游戏和动画场景的 5 个技能包（140 个技能）说明太长，因此不注册到会话，只放在 `.cache/plugins/` 中（`bench.config.json` 的 `benchOnly`）。
- 基准测试每次都在空文件夹中运行，因此既不读取用户文件夹中的技能，也不读取本仓库的项目设置。如果用户文件夹中也有同名技能，`npm run doctor` 会提示。

### 3. 运行

```bash
# 预览将要运行的内容
npm run bench -- --preset standard --dry-run

# 默认矩阵 22 次（比较技能、模型、effort；以 Opus 为主，耗时和用量都不小）
npm run bench -- --preset standard

# 只跑想要的组合
npm run bench -- --prompt diagram --variants baseline,archify,diagram-design --models opus,sonnet --efforts high

# 用自己的提示词（先保存为 prompts/<id>.md 再运行）
npm run bench -- --id coffee-landing --text "为一个虚构的咖啡订阅服务做一个 HTML 落地页" --variants baseline,auto,taste-skill

# 同一条件重复 3 次，观察波动
npm run bench -- --prompt wireframe --variants baseline --repeat 3
```

中途停止后，再次运行同一条命令即可：已成功的运行会跳过，其余继续。因用量上限而停止的运行会从中断处继续，因其他原因停止的运行则从头开始。

加上 `--modes fss`，即可依次使用技能包里的各个子技能。由于消息较多，耗时和费用也更高。

```bash
npm run bench -- --prompt game-runner-full --variants threejs-graphics --modes fss --timeout 240 --budget 60
```

GPT 试运行使用 GPT-6.1 Terra、GPT-6.1 Sol、GPT-6.2 Sol、GPT-6.2 Astra 和 GPT-6.3 Astra，以 `high` effort 比较 `diagram`、`wireframe` 和 `data-chart` 的基线和指定技能，共 30 次运行。完整矩阵覆盖已有的 8 个提示词及其技能变体，共 190 次运行。

`gpt-pilot-xhigh` 在相同的三个提示词上以 extra high effort 比较 GPT-6.2 Sol 和 GPT-6.3 Astra 的基线和指定技能。

```bash
npm run bench -- --preset gpt-pilot --dry-run
npm run bench -- --preset gpt-pilot --concurrency 1
npm run bench -- --preset gpt-pilot-xhigh --concurrency 1
npm run bench -- --preset skills,prototype,features --models gpt --concurrency 1
```

### 4. 查看结果

```bash
npm run shots          # 结果 HTML 截图 + 需求项检查
npm run judge          # 按评分标准自动评估（只评没有评估或评估已过期的运行；通过 Claude Code 运行）
npm run public         # 对游戏和动画场景只保留页面用到的文件和源代码，其余移到 work/full/
npm run site           # 更新画廊数据（docs/results/index.json）和 RESULTS.md 表格
npm run update         # 依次运行 shots → judge → public → site
npm run compare        # 更新 README 用的对比图（docs/compare/*.jpg）
npm run serve          # 在 http://localhost:4173 查看画廊
```

### 选项

| 选项 | 默认值 | 说明 |
|---|---|---|
| `--preset` | – | `bench.config.json` 中 `presets` 的名称，可用逗号分隔多个（`standard`、`prototype`、`features`、`features-models`、`game-pilot`、`scene-pilot`、`games`、`scenes`、`scenes-genres`、`games-max`、`scenes-max`、`fss-pilot`、按提示词命名的预设） |
| `--prompt` | 全部提示词 | `prompts/` 中的文件名（不含扩展名） |
| `--variants` | `baseline` | `bench.config.json` 中 `variants` 的键 |
| `--models` | 预设值或 `opus` | `bench.config.json` 中的模型 ID 或 `gpt` 分组。指定后会覆盖预设的模型列表。 |
| `--efforts` | `high` | `low`、`medium`、`high`、`xhigh`、`max` |
| `--modes` | `basic` | `basic`、`fss`（依次使用子技能）、`steps`（不用技能，只发送同样的文字）。`basic` 以外的方式只适用于 `-full` 提示词，`fss` 只适用于在 `prompts/fss/` 中有文件的变体 |
| `--steps-of` | – | `--modes steps` 从哪个技能包取文字（例如 `threejs-graphics`） |
| `--repeat` | 1 | 同一条件的重复次数 |
| `--concurrency` | 3 | 同时运行的数量 |
| `--timeout` | 预设值或 40，effort `max` 不设 | 每次运行的时间上限（分钟） |
| `--budget` | 预设值或 25，effort `max` 不设 | Claude Code 每次运行的费用上限（美元，`--max-budget-usd`） |
| `--force` | – | 已成功的结果也重新运行 |
| `--restart` | – | 因用量上限而停止的运行不再继续，而是从头开始 |

### 添加技能

在 `bench.config.json` 的 `skills` 中填写仓库和提交，在 `variants` 中添加变体，然后运行 `npm run setup`。

```jsonc
"skills": {
  "my-skill": { "repo": "https://github.com/me/my-skill", "commit": "<sha>", "pluginDir": ".", "pluginName": "my-skill", "license": "MIT" }
},
"variants": {
  "my-skill": { "label": "my-skill", "plugins": ["my-skill"], "invoke": "my-skill:my-skill" }
}
```

如果仓库里没有 `.claude-plugin/plugin.json`，只有 `SKILL.md` 文件夹，就用 `"wrap": { "name": "my-skill", "version": "1.0.0", "skills": ["path/to/skill-folder"] }` 代替 `pluginDir`，工具会自动生成清单（archify 就是这样配置的）。文件夹较多时可以写成 `"skills/*"` 这样的模式。加上 `"benchOnly": true` 则只用于基准测试运行，不注册到会话。

### 添加需求项

在 [`checks/<提示词>.json`](checks/) 中，为每一项写上要在渲染文字中查找的正则表达式。`all` 中的模式全部匹配即为通过。

```json
{ "requirements": [
  { "id": "clients", "label": "三种客户端", "all": ["고객\\s*앱", "사장님", "라이더\\s*앱"] }
] }
```

需要输入文件的提示词，可以把文件放在 [`fixtures/<提示词>/`](fixtures/) 中，运行时会复制到运行文件夹。

## 默认包含的技能

| 技能 | 仓库 @ 提交 | 特点 |
|---|---|---|
| effective-html | [plannotator/effective-html @ `5ce160a`](https://github.com/plannotator/effective-html/tree/5ce160a3e76dc1c0f9301f8a1903704ec607636a) | 面向单文件 HTML 产出物的技能集（`html` 路由 + 线框图、原型、图表专用技能） |
| archify | [tt-a1i/archify @ `3dccf81`](https://github.com/tt-a1i/archify/tree/3dccf81688933b5a019b2487c806ccf2c54e840b) | JSON 中间表示 → 经过校验的交互式图表 HTML |
| diagram-design | [cathrynlavery/diagram-design @ `8a6398c`](https://github.com/cathrynlavery/diagram-design/tree/8a6398c954b61fd98e0a7cfbd4f384ec10e1b7d6) | 编辑排版风格的 HTML/SVG 图表，可导入 Mermaid 等 |
| visual-explainer | [nicobailon/visual-explainer @ `916b212`](https://github.com/nicobailon/visual-explainer/tree/916b21212eac7ed002d00ef5dd12695099775521) | 以图为主的说明页（流程图、分步器、对比） |
| taste-skill | [Leonxlnx/taste-skill @ `952435f`](https://github.com/Leonxlnx/taste-skill/tree/952435f63acece7d2fcb4b4d3c1786c1c43603e0) | "看不出 AI 痕迹"的网站前端，附浏览器检查关卡 |
| frontend-slides | [zarazhangrui/frontend-slides @ `9906a34`](https://github.com/zarazhangrui/frontend-slides/tree/9906a34d640d2111f724544cbc50f7f130569ae1) | HTML 幻灯片：看图挑选风格，可转换 PPTX |
| huashu-design | [alchaincyf/huashu-design @ `6ac2c1c`](https://github.com/alchaincyf/huashu-design/tree/6ac2c1cd578d84efe7064cafaaf8b99e152785d8) | 用 HTML 制作原型、幻灯片和动画 |
| html-ppt | [lewislulu/html-ppt-skill @ `fd16290`](https://github.com/lewislulu/html-ppt-skill/tree/fd1629067909ff55b36b905476de4e5f26062a1f) | 基于模板的 HTML 幻灯片（多种主题、版式和动画） |
| threejs-skills | [CloudAI-X/threejs-skills @ `9dd1234`](https://github.com/CloudAI-X/threejs-skills/tree/9dd1234d3a3bbc23be6d0d46bce63c2962b940c6) | 按功能划分的 three.js 指南（18 个技能） |
| threejs-graphics | [scottstts/Threejs-Awesome-Graphics-Agent-Skills @ `9384ecd`](https://github.com/scottstts/Threejs-Awesome-Graphics-Agent-Skills/tree/9384ecd3073733427b21748eb07d10b288142392) | three.js 图形技法集，附路由技能（28 个技能） |
| threejs-game-skills | [majidmanzarpour/threejs-game-skills @ `def2d5b`](https://github.com/majidmanzarpour/threejs-game-skills/tree/def2d5b2525bde4cfc1a4f4be33049f7a09c60c9) | three.js 游戏制作技能集，附导演技能（10 个技能） |
| awesome-gamedev | [gamedev-skills/awesome-gamedev-agent-skills @ `2edd54a`](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be) | 涵盖游戏开发各方面的技能集（83 个技能） |
| threejs-cinematic | [michaelheina/threejs-cinematic-skill-for-agents @ `97cabb3`](https://github.com/michaelheina/threejs-cinematic-skill-for-agents/tree/97cabb3a2703d4793ac7ae94aba950fd8318267a) | three.js 电影感场景的导演与镜头 |

## 结果文件夹结构

```
docs/
  index.html                         画廊起始页：选择媒介（GitHub Pages）
  web/, slides/, games/, scenes/     各媒介的画廊（网页、幻灯片、游戏、动画场景）
  compare/<prompt>.jpg               README 对比图（npm run compare）
  share/<run-id>.html                锦标赛冠军的分享页（npm run site）
  results/index.json                 所有运行的摘要（npm run site）
  results/<prompt>/<run-id>/
    meta.json                        指标、加载/调用的技能、文件列表
    eval.json                        自动评估分数和理由（npm run judge）
    command.txt                      实际执行的 CLI 命令
    response.md                      模型的最后一条回复
    transcript.jsonl                 完整的流记录（本地路径、用户名和 Claude 账户邮箱已匿名化）
    output/…                         模型生成的原始文件（游戏和场景只保留页面用到的文件和源代码）
    shots/<n>.jpg, <n>.full.jpg      截图（首屏、整页；游戏和场景为代表画面和各时刻画面）
```

要接着跑之前的实验，请参考 [RESUME.md](RESUME.md)（韩语）。要从多人那里收集点赞和冠军，请按 [votes/SETUP.md](votes/SETUP.md)（韩语）操作。

## 许可

工具代码使用 MIT 许可。参与比较的技能归各自作者所有，遵循各自的许可（运行时下载，不包含在本仓库中）。`docs/results/` 中的产出物是上述技能和 Claude 根据虚构提示词生成的结果。其中包含的 three.js 等库和外部素材遵循各自的许可。
