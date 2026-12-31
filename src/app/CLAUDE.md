# src/app/CLAUDE.md

## 実装の配置

`src/app/` 配下、ルーティング配線のみとする。実装(JSX/hooks/stories)は `src/components/pages/` へ置く。

- `page.tsx`: 対応する `components/pages/<route>/` から import して re-export するだけにする。
  - 例外: リクエストごとに決める値(`expedition` の seed 等)は `page.tsx` で決め、props で渡す。クライアントの描画中に決めると、サーバーの HTML と食い違うため。
- `layout.tsx`: `components/layouts/_base`(`<html>`/`<body>`)で `components/pages/layout`(`AppProvider` + `<main>`)をラップする。`metadata` は `components/pages/layout` から re-export する。

```tsx
import Home from '@/components/pages/home'

export default Home
```

パスと実装の対応一覧は [components/pages/README.md](../components/pages/README.md) 参照。
