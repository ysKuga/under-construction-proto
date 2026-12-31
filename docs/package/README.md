# docs/package/

package.json に導入したライブラリについての記述を格納する。

## 構成

ライブラリの名前が `@react-spring/web` などの場合 `@react-spring/` としてディレクトリを作成する。

- `package/`
  - `animation` \
    アニメーション関連を格納
  - `3d` \
    3D 描画関連を格納
  - `testing` \
    テスト・モックサーバー関連を格納
  - `lint` \
    静的解析関連を格納
  - `format` \
    コードフォーマット関連を格納
  - `pwa` \
    PWA(Service Worker・manifest)関連を格納
  - `reactive` \
    リアクティブ・非同期ストリーム関連を格納
  - `styling` \
    スタイリング(CSS-in-JS 等)関連を格納
  - `control-flow` \
    条件分岐・パターンマッチング関連を格納
  - `routing` \
    ルーティング・パス生成関連を格納
