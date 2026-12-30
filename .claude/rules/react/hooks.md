# React 実装規約

## ロジック分離

コンポーネント内でのロジック実装、できるだけ回避する。

- カスタムフックとして切り出す
- 配置先: `.hooks` サフィックスファイル、または `_hooks/` ディレクトリ
- 戻り値の名前: `use` 除いた部分 基本的に使用する。ライブラリ等で公式の使用法がある場合はそちらに合わせる
- hook 自体の命名: 戻り値を単一の変数でそのまま受ける想定なら、`use` を除いた部分が変数名としてそのまま自然になるよう名付ける。戻り値が値(名詞)でなく関数の場合、hook 名にも動詞を含める(例: `useCellTitle` ではなく `useGetCellTitle` → `const getCellTitle = useGetCellTitle()`)

```ts
// 悪い例: 戻り値が関数なのに hook 名は名詞
const getCellTitle = useCellTitle()

// 良い例: hook 名に動詞を含め、use を除いた名前がそのまま変数名になる
const getCellTitle = useGetCellTitle()
```

### 構成分割 (index.tsx / index.hooks.ts / index.types.ts / index.constants.ts)

ロジック規模大きいコンポーネント、下記構成へ分割する。

```
component-name/
  index.tsx        # JSX のみ。ロジックは index.hooks.ts の use<ComponentName> 呼出すだけ
  index.hooks.ts    # ベース hook use<ComponentName>。_hooks/ 配下の部品 hook 組合せるだけ
  index.types.ts    # <ComponentName>Props, Use<ComponentName>Return 定義
  index.constants.ts # 定数(必要な場合のみ)
  _hooks/
    use-xxx.ts       # 関心事ごとの部品 hook。1 hook = 1 ファイル、kebab-case
```

- ベース hook 名: コンポーネント名に `use` 付与(`ActionBar` → `useActionBar`)
- 部品 hook の引数: コンポーネント props そのまま渡す(個別プロパティへ分解しない)
- 部品 hook の戻り値型: 個別定義せず、`index.types.ts` の `Use<ComponentName>Return` から `Pick` で抽出する。型の出所を一元化する
- 定数ファイル名: 本構成では `index.constants.ts`(`constants.ts` にしない)
  - `_stores`・`_contexts` の種類別ファイル(`constants.ts`)は [aggregation-index.md](../aggregation-index.md) に従う
- 置き場の判断
  - state の保持(`useState`)と、その派生値の計算 → 部品 hook(`_hooks/`)
    - 例外: 関心（state とその派生値の組）が 1 つなら、ベース hook で持ってよい
      - 部品 hook が 1 つだけになり、ベース hook が中継するだけになるため
    - 例外: store の購読と派生値の計算のみの小さい hook → ベース hook のファイル内（下記「ベース hook のファイル内での分割」）
  - 部品 hook 同士の配線(ある部品 hook の戻り値を別の部品 hook へ渡す) → ベース hook、またはそのファイル内の hook
    - 部品 hook 内で同列の部品 hook を import しない([sibling-import.md](../sibling-import.md))
  - 定数 → `index.constants.ts`。部品 hook・ベース hook・`index.tsx` のどこからも参照できる

#### ベース hook のファイル内での分割

ベース hook、組合せのみにする。小さい hook は `index.hooks.ts` 内で export せず定義する。

- 置き場
  - `index.hooks.ts` 内: store の購読と派生値の計算、部品 hook の配線のみの hook、派生値を求める小さい純粋関数
    - 純粋関数: hook を呼ばないもの。`use` を付けず、値をそのまま返す(例: `getObjectiveMarkerCell`)
  - `_hooks/`: `useCallback`・`useEffect` を直接持つ hook、単体テストが要る hook
- 引数・戻り値、オブジェクト形式にする
  - 値 1 つでもオブジェクトで返し、分割代入で受ける(「`use` 除いた部分を変数名にする」の対象外)
  - 理由: 手作業での切り出し時、変数を定義し直す手間をなくすため
  - `_hooks/` の部品 hook は対象外。既存の形のままでよい
- 他の hook の戻り値を引数で受ける場合、引数の型へ戻り値の型を使う
  - 一部の値のみ使う場合、`Pick<UseXxxReturn, '...'>` で絞る
- 同じ store の購読が `index.hooks.ts` 内の複数の hook へ散る場合、1 つの hook へまとめ、他の hook は値を引数で受ける
  - 例: `useWaypointFlow`(`useWaypointFlowStore` の目標・中継点・選択モードをまとめて返す)
  - 対象外
    - `_hooks/` の部品 hook の購読
    - 購読が 1 か所のみの store。使う hook 内に残す
    - 関心が違う値(例: `useDisplaySettingsStore` の `displayMode` は、動きの設定値でないため `useMotionSettings` へ入れない)
- `useEffect`・event の購読を行うのみ(戻り値なし)の配線の hook、`useEffect〜` と名付ける(例: `useEffectPlayerMove`)
- 戻り値なしの hook の呼び出し、値を返す hook と分けて並べ、先頭へ `// useEffect・event の購読のみ（戻り値なし）` とコメントする
  - `useEffect〜` と名付けた hook の内部では不要。hook 名で分かるため
- 派生値の比較・条件、ベース hook に書かず分割先へ封じ込める
- オブジェクトごと `useCallback` 等の deps へ入れない。毎回新しい参照になるため、分割代入した値を入れる

```ts
type UseWaypointFlowReturn = ReturnType<typeof useWaypointFlow>

/** 中継点と中継点選択の状態を返す */
const useWaypointFlow = (): Pick<
  UseStageReturn,
  'waypoints' | 'waypointSelecting'
> => {
  const waypoints = useWaypointFlowStore((state) => state.waypoints)
  /** 中継点選択モード中か */
  const waypointSelecting = useWaypointFlowStore(
    (state) => state.flowState === 'selecting',
  )

  return { waypoints, waypointSelecting }
}

/** `HexStage` を操作可能にするかを返す */
const useInteractive = ({
  waypointSelecting,
}: Pick<UseWaypointFlowReturn, 'waypointSelecting'>): Pick<
  UseStageReturn,
  'interactive'
> => {
  /* ... */
}

// ベース hook
const { waypoints, waypointSelecting } = useWaypointFlow()
const { interactive } = useInteractive({ waypointSelecting })
```

#### 理由

expedition の standalone-bot の分割(PR #402)で、規約の確認の指摘を受け置き場を 3 回直した。

- `constants.ts` で作成 → 同じ構成の前例(`index.constants.ts`)へ改名
- 中継の配線を部品 hook へ置いた → 同列の部品 hook の import になり、ベース hook へ移した
- ベース hook で `useState` を直接持った → 部品 hook へ切り出した

企図のタイムラインの確認用の表示（PR #436）で、関心が 1 つの小さい component のベース hook が `useState` を持った。

- rules-reviewer が「要検討」とし、判断が分かれた
- 関心が 1 つの場合の例外を足した

expedition の `useStage` の分割（PR #507）で、`useFollowPathStore`・`useWaypointFlowStore` の購読が複数の hook へ散り、まとめ直しの指示が 2 回続いた。

## useEffect

- ラインコメントで処理内容 簡潔に記述する
- カスタムフック化を優先する。フック名は `useEffect〜` とする
  - 対象: 中身が `useEffect` だけの hook
    - ベース hook のファイル内の配線の hook は、上記「ベース hook のファイル内での分割」に従う
  - 既存の hook の名前を前例にする前に、中身が `useEffect` だけか確かめる
    - 例: 旧 choice-panel の `useCloseOnEscape` は `useKeyLayer` も呼んでいた
    - effect だけだった、デバッグ要素の旧 hook は `useEffectCloseOnEscape`
  - 理由: PR #429 で、前例に合わせて `useCloseOnEscape` と名付け、rules-reviewer の指摘で改名した

## create~Context 系ユーティリティの再 export

`createStoreContext`/`createPropsContext`/`createRequiredContext` 等の戻り値、`export const useX = useY` で直接代入 再 export しない。関数でラップして export する。

- 理由: 直接代入だとエディタの定義ジャンプが utility 内部の実装へ飛び、各 store/context 側の宣言箇所に辿り着けない
- selector 購読系、`Parameters<typeof useStoreSelector<T>>` で引数型を由来元から自動導出し、型定義の重複を避ける

```ts
// 悪い例
export const usePositionStore = useStoreSelector

// 良い例
export const usePositionStore = <T,>(
  ...args: Parameters<typeof useStoreSelector<T>>
): T => useStoreSelector(...args)
```
