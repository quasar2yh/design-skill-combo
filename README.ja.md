# Design Skill Combo

[한국어](README.md) · [English](README.en.md) · [简体中文](README.zh-CN.md) · **日本語**

**同じプロンプトを Claude Code と Codex CLI でスキル・モデル・effort ごとに実行し、結果を並べて比較するベンチマークツールです。**

[結果ギャラリーを開く](https://quasar2yh.github.io/design-skill-combo/) · [実行結果の詳細](RESULTS.md)（韓国語）

プロンプト、ギャラリーの画面、結果のメモは韓国語です。このページでは README だけを翻訳しています。

![図のプロンプトをスキルごとに実行した結果の比較](docs/compare/diagram.jpg)

## 機能

- **3 種類のバリアント**：モデルだけを使う `baseline`、全スキルを入れてモデルに選ばせる `auto`、`/プラグイン:スキル` で特定のスキルを強制的に呼ぶスキルバリアントを、同じ条件で比較します。
- **FSS（full skill stack）**：プロンプトで成果物を作ったあと、同じ会話でスキルパックの下位スキルを 1 つずつ順に呼んで改善します。three.js のスキルパック 5 つにステップごとのプロンプトがあり、ギャラリーですべて見られます。
- **隔離された実行環境**：毎回空の一時フォルダーで実行し、実行者自身のスキル・プラグイン・MCP・CLAUDE.md は持ち込まず、バリアントが指定したプラグインだけを読み込みます。スキルはコミット SHA で固定します。
- **自動収集**：実行ごとに所要時間、費用（API 単価で換算）、ターン数とトークン、モデルが実際に呼んだスキル、生成ファイル、全トランスクリプトを `meta.json` に残し、結果の HTML をブラウザーでスクリーンショットします。
- **要件チェック**：プロンプトが求める項目を正規表現で書いておくと、レンダリング後の画面から抜けている項目、切れた文字、JS エラーを見つけます。
- **ゲームとアニメーションシーンの測定**：ハーネスがページの時計を動かし、すべての成果物を同じ時刻に、ゲームには同じ入力を与えながら撮影します。fps、何も映らない画面、コンソールエラー、シーンの自動再生と繰り返しも測ります。
- **自動評価**：カテゴリごとの評価基準（設計図 · 説明 · データ · UX/UI · スライド）で、実行ごとに基準別の点数と根拠を付け、100 点満点の総合点を出します。評価モデルは、どのモデルとスキルで作ったかを知らないまま、スクリーンショットと測定値を見ます。ゲームとアニメーションシーンは採点せず、人がトーナメントで選びます。
- **比較ギャラリー**（GitHub Pages で公開）：
  - スタートページで媒体（Web ページ · スライド · ゲーム · アニメーションシーン）を選び、各ページ上部の帯から別の媒体へ直接移動
  - サムネイルギャラリーと、最大 4 件を並べるライブ比較
  - 評価タブ（Web ページ · スライド）：総合 · 最高の結果 · トークン効率 · 重点基準ごとの順位と、品質 · トークンの散布図
  - トーナメント：条件を隠した結果から 1 試合ずつ選び、優勝作を決めます。いいねと優勝作はログインなしで匿名で集められます。
- **途中から再開**：成功済みの実行はスキップし、利用上限で止まった実行は会話とファイルを残しておき、同じコマンドで止まったところから続けます。

## 比較画像

各マスは結果 HTML のファーストビュー（1440px）で、上に所要時間・費用・満たした要件の数を記しています。ギャラリーではページ全体を開いて実際に操作できます。

**ワイヤーフレーム**：架空のご近所レンタルサービス「모음（モウム）」のモバイル案 3 つ

![ワイヤーフレームの比較](docs/compare/wireframe.jpg)

**プロトタイプ**：「모음」のレンタル申請フローを実際に押して試せるモバイルプロトタイプ

![プロトタイプの比較](docs/compare/prototype.jpg)

**ランディングページ**：「모음」のサービス紹介ランディングページ（デスクトップ・モバイル）

![ランディングページの比較](docs/compare/landing.jpg)

<details>
<summary><b>コード構造 · ルール説明 · Mermaid · データチャート · モデルと effort の比較</b></summary>

![コード構造図の比較](docs/compare/repo-diagram.jpg)

![ルール説明ページの比較](docs/compare/explainer.jpg)

![Mermaid の比較](docs/compare/mermaid-redraw.jpg)

![データチャートの比較](docs/compare/data-chart.jpg)

![図：モデルと effort の比較](docs/compare/diagram-models.jpg)

![ワイヤーフレーム：モデルと effort の比較](docs/compare/wireframe-models.jpg)

![プロトタイプ：モデルと effort の比較](docs/compare/prototype-models.jpg)

![ランディングページ：モデルと effort の比較](docs/compare/landing-models.jpg)

![コード構造図：モデルと effort の比較](docs/compare/repo-diagram-models.jpg)

![ルール説明ページ：モデルと effort の比較](docs/compare/explainer-models.jpg)

![Mermaid：モデルと effort の比較](docs/compare/mermaid-redraw-models.jpg)

![データチャート：モデルと effort の比較](docs/compare/data-chart-models.jpg)

</details>

## 結果のまとめ

Web ページのプロンプト 8 個を 110 回実行した結果です（Claude 94 回、GPT 16 回）。図の 9 条件は 2–3 回ずつ、ワイヤーフレームを除く残り 6 プロンプトのモデルだけの Opus `high` は 2 回ずつ、ほかは 1 回ずつの実行なので、優劣ではなく傾向として見てください。表とプロンプトごとの所見は [RESULTS.md](RESULTS.md) にあります。

- **自動評価**（Opus 5.5 `high`）で 110 回すべてを採点しました。スキルがモデルだけの Opus `high` を上回ったのはワイヤーフレーム · データチャート · リポジトリ図で、ダイアグラム · Mermaid では下回りました。ランディングはスキルによって分かれました。同じ条件を繰り返しても点数は最大 27 点変わるため、1 回の実行同士の数点差は優劣とは言えません。
- ほぼすべての実行が要件をすべて満たし、数値を検算したデータチャートと説明ページもすべて正確でした。スキルが変えたのは内容よりも**見せ方**（レイアウト、スタイル、フロー再生やデザイン案の切り替えといった仕掛け）です。
- `auto` はプロンプトに合うスキルを自分で選びました（図 → diagram-design、Mermaid → import-mermaid、説明ページ → archify、ランディング → taste-skill、その他 → effective-html）。リポジトリ構造図ではどのスキルも呼びませんでした。
- スキルなしの Sonnet `high` と Opus `low` は、Opus `high` のスキル実行より安く速いうえに、要件もほぼすべて満たしました。同じバージョンで繰り返した図では、diagram-design の費用は Sonnet の 2.9 倍、Opus `low` の 1.9 倍でした。
- 残りの 6 プロンプトも、スキルなしの Sonnet · Haiku `high` と Opus `low` · `medium` で 1 回ずつ実行しました。24 回すべてが求められた動作と数値を守り、プロンプトごとの平均は Opus `low` の 1.5 分 · $0.41 から `medium` の 4.4 分 · $1.03 まででした（Haiku は $0.08）。同じバージョンの Opus `high` は平均 8.0 分 · $1.89 で `medium` の 1.8 倍かかりましたが、平均点の差は 3 点以内でした。差が出たのは、図の整え方やクリックできる仕掛けといった仕上げでした。
- ワイヤーフレームでは、Opus の effort を `low` から `max` に上げると段階ごとに時間と費用がおよそ 2 倍ずつ増えましたが、満たした要件と案の構成はほとんど同じでした。繰り返した図では `low` と `medium` がほぼ同じで（平均 $0.93 と $1.02）、`high` で費用が 2 倍になりました（$1.99）。
- ウェブサイト向けスキルの taste-skill は、ランディングページ 1 枚に 57〜97 分・$8〜13 かかりました。ほかの変形は 15 分・$3 前後でした。
- 図を繰り返し実行すると、時間と費用は初回と大きく違いました。Opus `high` のモデルだけの実行と diagram-design は時間が半分以下、費用が 53〜66% に減りましたが、費用は `low` で 19〜25%、archify で 87% 増えました。その間に Claude Code のバージョンも変わったため、時間と費用は同じバージョンの実行どうしで比べてください。

## 実行環境

バリアント同士で違うのは、**読み込むプラグインと、プロンプトの前に付けるスキル呼び出し**の 2 つだけです。それ以外の条件はすべて同じです。

| バリアント | 読み込むプラグイン | プロンプト |
|---|---|---|
| `baseline` | なし | 原文のまま |
| `auto` | 5 つすべて | 原文のまま。スキルを使うかどうかはモデルが決めます |
| `auto-slides` | スライド用スキル 3 つを加えた 8 つすべて | スライドのプロンプト用。原文のまま |
| `threejs-skills` | そのプラグイン 1 つ | 原文のまま。最初に呼ぶ入口のスキルがないため、モデルが選んで使います |
| その他のスキルバリアント | そのスキルを含むプラグイン 1 つ | 先頭に `/プラグイン:スキル` を付けます |

上の表は基本の方式です。FSS 方式（`--modes fss`）はプロンプトのあとに下位スキルごとのメッセージを 1 つずつ送り、ステッププロンプト方式（`--modes steps`）はスキルなしで同じ文面だけを送ります。どちらも詳しい依頼（`-full` のプロンプト）だけで使い、ギャラリーでもその下に並びます。

- **スキルがインストールされていても baseline には入りません。** 実行ごとに、リポジトリの外の空の一時フォルダーで、新しい会話として `claude -p` を起動します。会話は利用上限で止まった実行を続けるためだけに使い、実行が終わると削除します。
  - `--setting-sources project` により、ユーザーフォルダー（`~/.claude`）の設定は読みません。
  - 作業フォルダーがリポジトリの外にあるため、このリポジトリの `.claude/settings.json` も読まれません。
  - プラグインは、バリアントが指定したものだけを `--plugin-dir` で加えます。
- Claude Code の同梱スキルもオフにし、MCP サーバーはつなぎません。baseline のモデルにはスキル一覧が渡らないので、自分からスキルを呼ぶことはできません。
- システムプロンプト、共通の指示、許可するツール、時間と費用の上限は全バリアントで同じです。上限はプリセットごとに変えられ、effort `max` の実行には設けません。外部の生成サービス（Tripo · Gemini · ElevenLabs）の API キーは実行に渡しません。baseline は API でモデルだけを呼んだものではなく、スキルのない Claude Code です。
- 実行開始時に Claude Code が報告したスキルとプラグインの一覧を `meta.json` に残し、本当に入っていないかを確かめます。

フラグごとの説明、Codex CLI の隔離方法、確認コマンドと限界は [HOW-IT-WORKS.md](HOW-IT-WORKS.md)（韓国語）にあります。

## インストールして自分で実行する

### 1. 必要なもの

- Node.js 20 以上、git
- [Claude Code](https://code.claude.com/docs/en/setup) CLI。Pro 以上のプランか Console アカウントが必要です。インストールしたら `claude` を一度実行し、ブラウザーでログインします。

  ```bash
  curl -fsSL https://claude.ai/install.sh | bash   # macOS・Linux・WSL
  irm https://claude.ai/install.ps1 | iex          # Windows PowerShell
  ```

  `claude` が PATH にない場合は `CLAUDE_BIN` にパスを指定します（VS Code 拡張に同梱されたバイナリーは自動で見つけます）。
- [Codex CLI](https://github.com/openai/codex) 0.176.0 以降。GPT モデルを実行するときだけ必要です。インストールしたら `codex` を実行し、「Sign in with ChatGPT」でログインします。別の実行ファイルは `CODEX_BIN` で指定できます。

  ```bash
  npm install -g @openai/codex
  ```

- スクリーンショット用の Chrome または Edge。どちらもなければ `npx playwright install chromium` を実行します。

### 2. インストール

```bash
git clone https://github.com/quasar2yh/design-skill-combo.git
cd design-skill-combo
npm ci                 # スクリーンショット用の Playwright をインストール
npm run setup          # 13 のスキルを固定コミットで取得し、このリポジトリ内だけにインストール
npm run doctor         # 必要なもの・ログイン・スキルのインストールをまとめて確認
```

足りないものがあれば、`npm run doctor` が直し方を示します。ベンチマークも開始前に Claude Code のログインを確認します。

#### スキルのインストール範囲

`npm run setup` はユーザーフォルダー（`~/.claude`、`~/.codex`）ではなく、このリポジトリ内だけにインストールします。スキルのバージョンは [bench.config.json](bench.config.json) の `skills` にコミットで固定しています。

| 場所 | 用途 | git |
|---|---|---|
| `.cache/plugins/` | ベンチマーク実行。各バリアントは必要なプラグインだけを `--plugin-dir` で読み込みます | 除外 |
| `.claude/settings.json` | このリポジトリで開いた Claude Code セッションで、8 つのプラグインをプロジェクト範囲で有効にします | 含む |
| `.claude/settings.local.json` | 上のプラグインフォルダーのこのマシンでのパス | 除外 |
| `.agents/skills/design-skill-combo/` | このリポジトリで開いた Codex セッションのスキル | 除外 |

- **更新**：`bench.config.json` のコミットを変えて、`npm run setup` をもう一度実行します。
- **削除**：`npm run setup -- --remove` は上の表のうち git に含まれないファイルと登録を削除し、リポジトリをクローン直後の状態に戻します。
- **ベンチマーク用だけ**：`npm run setup -- --bench-only` は `.cache/plugins/` だけを作り、Claude Code と Codex のセッションには登録しません。
- このリポジトリの Claude Code セッションには、8 つのプラグイン（スキル 32 個）の説明が常に約 2,500 トークン付きます。
- ゲームとアニメーションシーン用の 5 つのスキル集（スキル 140 個）は、説明が長すぎるためセッションには登録せず、`.cache/plugins/` だけに置きます（`bench.config.json` の `benchOnly`）。
- ベンチマーク実行は毎回空のフォルダーで動くため、ユーザーフォルダーのスキルもこのリポジトリのプロジェクト設定も読みません。同じ名前のスキルがユーザーフォルダーにもあれば、`npm run doctor` が知らせます。

### 3. 実行

```bash
# 何が実行されるかを事前に確認
npm run bench -- --preset standard --dry-run

# 基本マトリクス 22 回（スキル・モデル・effort の比較。Opus 中心なので時間と使用量がかなりかかります）
npm run bench -- --preset standard

# 必要な組み合わせだけ
npm run bench -- --prompt diagram --variants baseline,archify,diagram-design --models opus,sonnet --efforts high

# 自分のプロンプトで（prompts/<id>.md として保存してから実行）
npm run bench -- --id coffee-landing --text "架空のコーヒー定期便サービスのランディングページを HTML で作って" --variants baseline,auto,taste-skill

# 同じ条件を 3 回繰り返してばらつきを見る
npm run bench -- --prompt wireframe --variants baseline --repeat 3
```

途中で止まっても、同じコマンドをもう一度実行すれば成功済みの実行をスキップして続きから進みます。利用上限で止まった実行は止まったところから続け、それ以外の理由で止まった実行は最初からやり直します。

スキルパックの下位スキルを順に使わせるには `--modes fss` を付けます。メッセージが多いため、時間と費用が余分にかかります。

```bash
npm run bench -- --prompt game-runner-full --variants threejs-graphics --modes fss --timeout 240 --budget 60
```

GPT の試験実行では、GPT-6.1 Terra、GPT-6.1 Sol、GPT-6.2 Sol、GPT-6.2 Astra、GPT-6.3 Astra で `diagram`、`wireframe`、`data-chart` のベースラインと指定スキルを `high` effort で比較します。試験は 30 回、既存の 8 プロンプトとスキル構成を含む全体の比較は 190 回です。

`gpt-pilot-xhigh` は、同じ 3 プロンプトで GPT-6.2 Sol と GPT-6.3 Astra のベースラインと指定スキルを extra high effort で比較します。

```bash
npm run bench -- --preset gpt-pilot --dry-run
npm run bench -- --preset gpt-pilot --concurrency 1
npm run bench -- --preset gpt-pilot-xhigh --concurrency 1
npm run bench -- --preset skills,prototype,features --models gpt --concurrency 1
```

### 4. 結果を見る

```bash
npm run shots          # 結果 HTML のスクリーンショット + 要件チェック
npm run judge          # 評価基準で自動評価（評価がない、または古い実行だけ。Claude Code で実行）
npm run public         # ゲームとアニメーションシーンは、ページが使うファイルとソースコードだけを残し、残りを work/full/ へ移動
npm run site           # ギャラリーのデータ（docs/results/index.json）と RESULTS.md の表を更新
npm run update         # shots → judge → public → site を順に実行
npm run compare        # README 用の比較画像（docs/compare/*.jpg）を更新
npm run serve          # http://localhost:4173 でギャラリーを表示
```

### オプション

| オプション | 既定値 | 説明 |
|---|---|---|
| `--preset` | – | `bench.config.json` の `presets` の名前。カンマ区切りで複数可（`standard`、`prototype`、`features`、`features-models`、`game-pilot`、`scene-pilot`、`games`、`scenes`、`scenes-genres`、`games-max`、`scenes-max`、`fss-pilot`、プロンプト名ごとのプリセット） |
| `--prompt` | すべてのプロンプト | `prompts/` のファイル名（拡張子なし） |
| `--variants` | `baseline` | `bench.config.json` の `variants` のキー |
| `--models` | プリセットの値、または `opus` | `bench.config.json` のモデル ID または `gpt` グループ。指定するとプリセットのモデルを上書きします。 |
| `--efforts` | `high` | `low`、`medium`、`high`、`xhigh`、`max` |
| `--modes` | `basic` | `basic`、`fss`（下位スキルを順に使う）、`steps`（スキルなしで同じ文面だけ）。`basic` 以外の方式は `-full` のプロンプトだけ、`fss` は `prompts/fss/` にファイルがあるバリアントだけ |
| `--steps-of` | – | `--modes steps` が文面を取り出すスキルパック（例：`threejs-graphics`） |
| `--repeat` | 1 | 同じ条件の繰り返し回数 |
| `--concurrency` | 3 | 同時実行数 |
| `--timeout` | プリセットの値、または 40。effort `max` はなし | 1 回あたりの制限時間（分） |
| `--budget` | プリセットの値、または 25。effort `max` はなし | Claude Code 1 回あたりの費用上限（USD、`--max-budget-usd`） |
| `--force` | – | 成功済みの結果も再実行 |
| `--restart` | – | 利用上限で止まった実行を続けず、最初からやり直す |

### スキルを追加する

`bench.config.json` の `skills` にリポジトリとコミットを、`variants` にバリアントを追加して `npm run setup` を実行します。

```jsonc
"skills": {
  "my-skill": { "repo": "https://github.com/me/my-skill", "commit": "<sha>", "pluginDir": ".", "pluginName": "my-skill", "license": "MIT" }
},
"variants": {
  "my-skill": { "label": "my-skill", "plugins": ["my-skill"], "invoke": "my-skill:my-skill" }
}
```

リポジトリに `.claude-plugin/plugin.json` がなく `SKILL.md` のフォルダーだけの場合は、`pluginDir` の代わりに `"wrap": { "name": "my-skill", "version": "1.0.0", "skills": ["path/to/skill-folder"] }` を使うとマニフェストを生成します（archify はこの方式です）。フォルダーが多いときは `"skills/*"` のように書けます。`"benchOnly": true` を加えると、ベンチマーク実行だけで使い、セッションには登録しません。

### 要件チェックを追加する

[`checks/<プロンプト>.json`](checks/) に、項目ごとにレンダリング後の文字から探す正規表現を書きます。`all` のパターンがすべて一致すれば合格です。

```json
{ "requirements": [
  { "id": "clients", "label": "クライアント 3 種", "all": ["고객\\s*앱", "사장님", "라이더\\s*앱"] }
] }
```

入力ファイルが必要なプロンプトは、[`fixtures/<プロンプト>/`](fixtures/) に置くと実行フォルダーにコピーされます。

## 標準で入っているスキル

| スキル | リポジトリ @ コミット | 特徴 |
|---|---|---|
| effective-html | [plannotator/effective-html @ `5ce160a`](https://github.com/plannotator/effective-html/tree/5ce160a3e76dc1c0f9301f8a1903704ec607636a) | 単一 HTML の成果物向けスキル群（`html` ルーター + ワイヤーフレーム・プロトタイプ・図の専用スキル） |
| archify | [tt-a1i/archify @ `3dccf81`](https://github.com/tt-a1i/archify/tree/3dccf81688933b5a019b2487c806ccf2c54e840b) | JSON の中間表現 → 検証済みのインタラクティブな図の HTML |
| diagram-design | [cathrynlavery/diagram-design @ `8a6398c`](https://github.com/cathrynlavery/diagram-design/tree/8a6398c954b61fd98e0a7cfbd4f384ec10e1b7d6) | エディトリアル調の HTML/SVG 図、Mermaid などの取り込み |
| visual-explainer | [nicobailon/visual-explainer @ `916b212`](https://github.com/nicobailon/visual-explainer/tree/916b21212eac7ed002d00ef5dd12695099775521) | 図が主役の説明ページ（フロー図・ステッパー・比較） |
| taste-skill | [Leonxlnx/taste-skill @ `952435f`](https://github.com/Leonxlnx/taste-skill/tree/952435f63acece7d2fcb4b4d3c1786c1c43603e0) | 「AI っぽくない」ウェブサイトのフロントエンド、ブラウザー検査ゲート付き |
| frontend-slides | [zarazhangrui/frontend-slides @ `9906a34`](https://github.com/zarazhangrui/frontend-slides/tree/9906a34d640d2111f724544cbc50f7f130569ae1) | HTML スライド。見本を見てスタイルを選択、PPTX の変換 |
| huashu-design | [alchaincyf/huashu-design @ `6ac2c1c`](https://github.com/alchaincyf/huashu-design/tree/6ac2c1cd578d84efe7064cafaaf8b99e152785d8) | HTML で作るプロトタイプ・スライド・アニメーション |
| html-ppt | [lewislulu/html-ppt-skill @ `fd16290`](https://github.com/lewislulu/html-ppt-skill/tree/fd1629067909ff55b36b905476de4e5f26062a1f) | テンプレートを使う HTML スライド（多数のテーマ・レイアウト・アニメーション） |
| threejs-skills | [CloudAI-X/threejs-skills @ `9dd1234`](https://github.com/CloudAI-X/threejs-skills/tree/9dd1234d3a3bbc23be6d0d46bce63c2962b940c6) | three.js の機能別ガイド集（スキル 18 個） |
| threejs-graphics | [scottstts/Threejs-Awesome-Graphics-Agent-Skills @ `9384ecd`](https://github.com/scottstts/Threejs-Awesome-Graphics-Agent-Skills/tree/9384ecd3073733427b21748eb07d10b288142392) | three.js のグラフィックス技法集とルーター（スキル 28 個） |
| threejs-game-skills | [majidmanzarpour/threejs-game-skills @ `def2d5b`](https://github.com/majidmanzarpour/threejs-game-skills/tree/def2d5b2525bde4cfc1a4f4be33049f7a09c60c9) | three.js のゲーム制作集とディレクター（スキル 10 個） |
| awesome-gamedev | [gamedev-skills/awesome-gamedev-agent-skills @ `2edd54a`](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be) | ゲーム開発全般のスキル集（スキル 83 個） |
| threejs-cinematic | [michaelheina/threejs-cinematic-skill-for-agents @ `97cabb3`](https://github.com/michaelheina/threejs-cinematic-skill-for-agents/tree/97cabb3a2703d4793ac7ae94aba950fd8318267a) | three.js のシネマティックなシーン演出 |

## 結果フォルダーの構成

```
docs/
  index.html                         ギャラリーのスタートページ：媒体を選ぶ（GitHub Pages）
  web/, slides/, games/, scenes/     媒体ごとのギャラリー（Web ページ・スライド・ゲーム・アニメーションシーン）
  compare/<prompt>.jpg               README 用の比較画像（npm run compare）
  share/<run-id>.html                トーナメント優勝作の共有ページ（npm run site）
  results/index.json                 全実行のまとめ（npm run site）
  results/<prompt>/<run-id>/
    meta.json                        指標、読み込み/呼び出したスキル、ファイル一覧
    eval.json                        自動評価の点数と根拠（npm run judge）
    command.txt                      実行した CLI コマンド
    response.md                      モデルの最後の応答
    transcript.jsonl                 全ストリーム（ローカルパス、ユーザー名、Claude アカウントのメールアドレスは匿名化）
    output/…                         モデルが作ったファイルそのまま（ゲームとシーンは、ページが使うファイルとソースコードだけ）
    shots/<n>.jpg, <n>.full.jpg      スクリーンショット（ファーストビュー、ページ全体。ゲームとシーンは代表画面と時刻ごとの画面）
```

以前の実験を続けて実行するには [RESUME.md](RESUME.md)（韓国語）を参照してください。いいねと優勝作を多くの人から集めるには [votes/SETUP.md](votes/SETUP.md)（韓国語）の手順に従ってください。

## ライセンス

ツールのコードは MIT です。比較対象のスキルは各作者のもので、それぞれのライセンスに従います（実行時にダウンロードし、このリポジトリには含めていません）。`docs/results/` の成果物は、上記のスキルと Claude が架空のプロンプトから生成したものです。その中の three.js などのライブラリーと外部アセットは、それぞれのライセンスに従います。
