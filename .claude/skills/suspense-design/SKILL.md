---
name: suspense-design
description: loading.tsx と Suspense の使い分け、Suspense をまとめるか分けるかの基準。ページやデータ取得を追加・変更するとき、loading.tsx・Suspense・スケルトンを書く・直す・レビューするときに使う。
---

# Suspense の設計

「データが別か」ではなく「**別々に出てきてほしいか**」で決める。

1. データがいらない部分（見出し、戻るボタンなど）は Suspense の外に出す。
2. 外に出せるものがなければ `loading.tsx`、あればデータを使う部分だけを `<Suspense>` で囲む。
3. 囲む部分は1つにまとめ、取得は `Promise.all` で並べる。分けるのは、先に出ると役に立ち、後の部分が 300ms 以上遅いときだけ。

コンポーネントは責務ごとに分けてよい。Suspense の境目をそれに合わせなくてよい。

- 骨組みは、切り替わるときに位置がずれないよう、本物と高さを合わせる。
- 何も出さないときは、省略せず `fallback={null}` と書く。

## 分けすぎると遅くなる理由

React は表示を切り替えると、次の切り替えまで約 300ms 空ける。少しの差で届くものを分けると、後のほうが余計に待つ。

例: 成績表一覧でボタンと一覧を分けていたとき、ボタンが約 310ms で出たため、約 350ms に届いた一覧は約 615ms まで出なかった。

3 の「300ms 以上」は、この決まりから決めたこのアプリの目安で、公式の基準ではない。

## 参考

- `node_modules/next/dist/docs/app/guides/streaming.md`
- `node_modules/next/dist/docs/app/guides/optimizing-the-static-shell.md`
- https://react.dev/reference/react/Suspense
