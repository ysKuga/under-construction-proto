# 実装計画（デバッグ要素のピン留め）

- [ ] ピン留めの checkbox・アイコン切替を debug-panel へ足す
- [ ] `useEffectCloseOnEscape` で、ピン留め中は下の層へ回し、閉じた時に checkbox を外す
- [ ] テストを `use-effect-close-on-escape.test.tsx` へ足す
  - ピン留め中は下の層へ回す
  - 閉じたらピン留めが外れる
- [ ] story-verifier で確認する（1280px・375px）
