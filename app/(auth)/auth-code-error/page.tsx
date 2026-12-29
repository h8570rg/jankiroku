import { cn, Typography } from "@heroui/react";
import { buttonVariants } from "@heroui/styles";
import NextLink from "next/link";

/**
 * @see https://supabase.com/docs/guides/auth/server-side/oauth-with-pkce-flow-for-ssr
 */
export default function AuthCodeErrorPage() {
  return (
    <div className="flex flex-col items-center">
      <Typography type="h1">ログインに失敗しました</Typography>
      <NextLink className={cn(buttonVariants(), "mt-4")} href="/login">
        ログイン画面へ戻る
      </NextLink>
    </div>
  );
}
