import type { NextConfig } from "next";
import { AVATAR_BUCKET } from "./lib/config";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // avatars バケットの公開画像だけを縮小の対象にする
    remotePatterns: [
      new URL(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${AVATAR_BUCKET}/**`,
      ),
    ],
    // 縮小した画像を保存しておく期間（31 日）。アップロードのたびにパスが変わるので、長くしても古い画像は出ない
    minimumCacheTTL: 60 * 60 * 24 * 31,
    // 既定ではローカル IP の画像を取得できない。ローカル Supabase につなぐときだけ許可する
    dangerouslyAllowLocalIP: process.env.NEXT_PUBLIC_SUPABASE_URL.startsWith("http://127.0.0.1:"),
  },
  turbopack: {
    rules: {
      "*.svg": {
        loaders: ["@svgr/webpack"],
        as: "*.js",
      },
    },
  },
  async redirects() {
    return [
      // 新規登録はログイン画面の OTP フローに統合済み。
      // permanent（308）はブラウザに残り続け /sign-up を再利用できなくなるため一時リダイレクトにする
      { source: "/sign-up", destination: "/login", permanent: false },
    ];
  },
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
};

export default nextConfig;
