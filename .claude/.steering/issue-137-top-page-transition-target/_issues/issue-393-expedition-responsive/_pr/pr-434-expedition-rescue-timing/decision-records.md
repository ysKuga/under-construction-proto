# 決定事項（EN 切れの救助パネルの表示時機）

- 2026-12-19（着手）: 推定原因を確かめてから直し方を決める
  - (../../decision-records.md 2026-11-09 救助パネルの表示時機)
- 2026-12-19（現状の確認）: 両症状とも再現（Debug story、1280px）
  - 演出より先に表示: 推定どおり
    - パネルは EN 0 と同じフレームで開く。予防姿勢は停止中 約 250〜330ms、移動中 約 400〜700ms 遅れる
    - 原因: `useRescueChoice` は残量 0 で即登録。演出は `useOutOfEnergyEventListener` の 300ms と `useEnergyOutAfterStop` の停止待ちを経る
  - デバッグで EN を 0 にしても出ない: マウス操作のみ再現。パネルは一度開き、スライダーの pointerup で閉じる
    - `fill`・キー操作では閉じない
    - 原因: 選択肢パネル（`popover="auto"`）の light dismiss。pointerdown 時点でパネルが閉じていたため、pointerup で外側扱いになる
    - デバッグ要素の `popover="manual"` 化（PR #424〜#431）では解消していなかった
- 2026-12-20（直し方）: 企図のタイムラインと GM で直す（案 b）。救助パネルだけを先に揃える小さな修正はしない
  - 理由: 発生地点・時機の判断の分散を解消し、戦闘等の actor の相互作用へ広げるため
  - 時計: time-control の game-clock（`timeScale` の加速・減速）
  - 段階は所要時間で終える。演出は連続するアクションとして時間を確保する
  - 同時刻・拮抗時の結果は戦闘の実装時に詰める
  - GM の導入は独立 issue #435 で進める
  - (docs/concept/implementation/action-timeline)
