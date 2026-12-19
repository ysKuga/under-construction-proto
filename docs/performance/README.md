# パフォーマンス

本プロジェクトはアプリのパフォーマンスを重視する。品質の優先順位は確実性 > パフォーマンス ([docs/concept/ideas](../concept/ideas/README.md) 参照)。

パフォーマンスに関する記述が [docs/concept](../concept/README.md) 配下へ分散していたため、判断基準と個別事例をここへ集約する。

## `useState` を使うかの判断

`useState` は state が変わるたびに component を再レンダリングさせる。値の性質を見極めずに `useState` へ置くと、見た目に関与しない変化でも再レンダリングコストを払う。

### 基準

- **見た目 (JSX の出力・レイアウト) に直接効く値** → `useState` で持つ。
- **`useFrame` 内でのみ読み書きし、Three.js オブジェクトへ反映するだけの値** → `useRef` で持つ ([.claude/rules/react/r3f-state.md](../../.claude/rules/react/r3f-state.md))。
- **他 component から購読される内部状態** → zustand vanilla store + selector 購読で、実際に参照する component のみ再レンダリング対象にする ([component-input-layers](../concept/implementation/component-input-layers/README.md))。
- **外部への通知だけで自身の表示に関与しない値** → event 発行 ([event-driven-ui](../concept/implementation/event-driven-ui/README.md)) や ref で足りる。
- **開閉・トグル等の UI の表示状態** (モーダル・ポップオーバーの開閉、ピン留め等) → DOM 側で持ち、`useState` に置かないことを **検討** する。
  - 必要であれば `useState` 等も使う
  - 開閉: Popover API (`popoverTarget`・`:popover-open`)
  - トグル: hidden checkbox の `:checked` ([useCssToggle](../../src/hooks/use-css-toggle.tsx))

### グレーゾーン: 値の一部の変化だけが UI に効く

「累積値がしきい値を超えたら表示を切り替える」のように、値そのものは頻繁に変わるが UI へ効くのは境界をまたぐ瞬間だけ、というケース。値全体を `useState` へ置くと全変化で再レンダリングされる。

- 派生した boolean (しきい値超え判定) のみを state 化し、累積は ref で持つ。
- 累積の更新時に、境界を通過した時だけ `setState` する。

### 高頻度に変化する値の表示

hover・pointer 位置等、短い間隔で変化する値の表示。\
表示の性質で切り分ける ([high-frequency-display/](high-frequency-display/README.md))。

- **単純な表示 (JSX の構造が変わらない)** → ref で DOM を直接書き換える。再レンダリングなし。
- **ゲーム内情報の表示 (JSX の構造が変わる)** → state で持ち、スロットル・デバウンス・`useTransition` 等で更新頻度を抑える。

## ゲームロジック本体の方針

actor 移動・進入判定・EN 等、ゲームの仕組み本体を成す値は `useState` を既定で避け、`ref` または store 直接購読で持つ。`useState` は「JSX の出力に直接使う値」のみ例外的に許容する。

- 理由: ゲームロジックは頻繁に値が変化する。`useState` で持つと React の再レンダリングサイクルに乗ってしまい、値と無関係な子 component まで巻き込んで再レンダリングされやすい (下記事例の `Stage07` 配下ツリー全体再レンダリング問題が典型)。
- 上記「`useState` を使うかの判断」の基準の中でも、ゲームロジック本体は「見た目に直接効く値」の判定をより厳格に (「このコンポーネント自身の JSX が直接その値を出力するか」まで絞って) 適用する。
- 現状は努力目標。既存実装が全面準拠しているわけではなく、新規実装・改修時に優先的に適用する位置づけ ([.claude/rules/react/game-state.md](../../.claude/rules/react/game-state.md))。

## 個別事例

- [home-box-bot-interaction/](home-box-bot-interaction/README.md) — トップページ box-bot の操作 state が UI を再レンダリングさせる
- find-path proto-03 (issue-181-en backlog, PR #212) — `EnergyDebugPanel` 操作で `FindPathProto03Content` が EN store を購読し再レンダリング、`Stage07` 配下の全レイヤーへ波及していた問題。`MoveTargetLayer` を `useEnergyStore` の直接購読へ切替え、周辺レイヤーを `React.memo` 化して解消
