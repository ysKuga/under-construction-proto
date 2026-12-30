# 決定事項（actors store を expedition の store へ移す）

- 2026-12-30（ステージの参照の範囲）: ステージ本体は、ページの状態のうち actor の情報のみ参照してよいことにした
  - `src/components/pages/CLAUDE.md` の「ページの状態を知らず」を改めた
  - 理由: actor の情報は描く対象そのもので、ゲームの処理と同じ store を読むため
