import { Typography } from "@heroui/react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getNullableUserProfile, getUser } from "@/lib/data/user";
import { RegisterForm } from "./_components/register-form";
import { SignOutButton } from "./_components/sign-out-button";

export const metadata: Metadata = {
  title: "ユーザー情報登録",
};

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md">
      <Typography type="h1" className="mx-auto mb-4 w-fit text-lg">
        ユーザー情報登録
      </Typography>
      <Typography type="body-sm" color="muted" className="mb-6">
        ユーザーIDと名前を決めてください。
        <br />
        ユーザーIDはユーザー検索に、名前は成績表に使用されます。
      </Typography>
      <Suspense>
        <RegisterFormLoader />
      </Suspense>
      <div className="mt-10 flex justify-center">
        <SignOutButton />
      </div>
    </div>
  );
}

/**
 * 登録済みのユーザーを /matches へ送り、未登録ならフォームを出す。
 * フォームはアバターのパスの検証に自分の uid を使うため、取得を待ってから出す。
 */
async function RegisterFormLoader() {
  const [userProfile, user] = await Promise.all([getNullableUserProfile(), getUser()]);
  if (userProfile) {
    redirect("/matches");
  }
  return <RegisterForm userId={user.id} />;
}
