# docs/concept/implementation/action-timeline

actor の企図を時間軸上へ並べ、ゲームマスター（GM）が時間順に裁定して結果を確定させる構想について。\
未実装（issue #435）。

## 背景

- 出来事の発生地点と、反応する時機の判断が分散している
  - 例: expedition の EN 切れ（PR #434）
    - 救助パネル: EN store の残量 0 を直接購読し、即表示する
    - 演出: listener の 300ms・停止待ち（`useEnergyOutAfterStop`）・フェーズ判定の 3 か所を経て発火する
    - 互いを参照せず、パネルが演出より先に出る
- 戦闘等、複数 actor の行動が相互作用する場面では、行動を取りまとめて裁定する役（GM）が要る

## 構想

### 構成要素

- タイムライン: 進行中の企図（未来）の配列
- 記録: 確定した出来事（過去）の配列。追記のみ
- GM: 時刻を次の段階の終わりまで進め、規則を当てる
  - 規則の結果: 企図の中止・差替え・追加・遅延
- 時計: time-control の game-clock に従う
  - `timeScale` による加速・減速・ポーズ（`src/prototypes/time-control/time-control-03`）

### 企図

[action-phase](../../ideas/action-phase.md) の 5 段階（Intent → PreAction → Execution → Outcome → Resolution）を持つ。

- 各段階の所要時間は、企図の定義に持つ
- 段階は所要時間の経過で終わる
  - 演出の完了通知では終わらせない
- `interruptibleUntil` までの段階は、他の企図からの割込みを受ける

### 演出

- 演出は連続するアクション（企図）として定義し、演出用の時間を所要時間として確保する
- 表示側は段階の開始に合わせて再生するのみ。時間の管理を持たない

### 役割

- GM: 裁定のみ。行動を決めない
- actor（プレイヤー・AI）: 企図を出す・差し替える
  - GM は actor へ決める機会を通知する（相手の企図が見えた時・被弾した時 等）
- 演出・UI: タイムライン・記録のみ購読する
  - 事実（EN store 等）を直接見ない

### データの形（たたき台）

```ts
type Intent = {
  id: string
  actorId: Actor['id']
  action: ActionKind // 'attack' | 'defend' | 'move' | 'energy-out' ...
  phase: ActionPhase
  /** 今の段階が終わる時刻 */
  phaseEndsAt: number
  interruptibleUntil: ActionPhase
}

type LogEntry = {
  at: number
  intentId: string
  kind: 'phase' | 'cancelled' | 'replaced' | 'outcome'
  /** 中止・差替えの原因になった企図 */
  cause?: string
}

/** 時刻 until まで進め、新しい状態と確定した出来事を返す */
type Advance = (
  state: TimelineState,
  until: number,
  rules: Rule[],
) => { state: TimelineState; emitted: LogEntry[] }

/** 段階の遷移時に呼ばれ、他の企図への命令を返す */
type Rule = (transition: LogEntry, state: TimelineState) => Command[]
```

## 例: 戦闘

A（攻撃 20pt）・B（攻撃 30pt）が敵対している。

| 時刻 | 出来事                                              | GM の処理                                                   |
| ---- | --------------------------------------------------- | ----------------------------------------------------------- |
| 0    | A・B とも攻撃を企図                                 | タイムラインへ 2 件入る                                     |
| 0〜  | B が A の予備動作を知る                             | B へ決める機会を通知。B（AI）は不利を悟り防御へ差し替えうる |
| 20   | A が実行を終え、命中（十分な打撃）                  | 規則「割込み可能な段階の相手の企図を中止」を当てる          |
| 20   | B の攻撃（残り 10pt）は `interruptibleUntil` の内側 | B の企図を中止。記録へ中止と原因（A の企図）を残す          |

- 相打ち・つばぜり合い等、同時刻・拮抗時の結果は、複数の変数で変動させる
  - 技量の差による圧倒
  - 方針（戦術）
  - 詳細は戦闘の実装時に詰める

## 例: EN 切れ

- actor ごとに企図を順に並べる
- EN 0 で、その actor の列の末尾へ `energy-out` を足す
  - 移動中なら `move` の終了後に始まる（停止待ちが不要になる）
- `energy-out` の段階
  - 予備: 停止の間（タメ、現 300ms）
  - 実行: 予防姿勢
  - 事後: 救助の選択肢の提示
- 切替式の `energyOut` の偶奇の管理は不要になる（GM が状態を持つ）

## 実装方針

- 置き場: `src/features/action-timeline/`（ページ横断）
- 中核は React に依存しない純粋関数（`Advance`）
  - 同じ入力で同じ結果になる
  - 例の戦闘をそのままテストにする
- store の更新は段階の遷移時のみ。時刻の進行は ref で持つ（[docs/performance](../../../performance/README.md)）
- 既存の event はタイムラインの入出力として残す
  - 入力: event → 企図の追加
  - 出力: 段階の遷移 → event の発行・store の更新
- 規則は機能ごとに登録する
  - 共有の部品へ props を足さない（[feature-addition-scope](../../../../.claude/rules/feature-addition-scope.md)）

## 未決

- 同時刻の出来事の順・拮抗時の結果の決め方（戦闘の実装時）
- 移動を企図へ移す手順
  - 現状の移動は `HexStage-move-stop`（演出の完了）で終わる
- 決める機会の通知の範囲（何を見えたとするか）
- expedition への game-clock の導入範囲
  - 現状 expedition は未導入（EN スポットの補給は rxjs の `interval` で暫定）
- `timeScale` の変更を演出の再生速度へ反映する方法
