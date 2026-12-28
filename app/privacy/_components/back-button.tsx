"use client";

import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/button";

/**
 * トップページ・ログイン後のメニューのどちらからも開かれるため、元の画面へ戻す。
 * URL を直接開いたときは戻る先がないので、トップページへ送る。
 */
export function BackButton() {
  const router = useRouter();

  return (
    <Button
      isIconOnly
      variant="ghost"
      aria-label="戻る"
      onPress={() => {
        if (window.history.length > 1) {
          router.back();
        } else {
          router.push("/");
        }
      }}
    >
      <ChevronLeft />
    </Button>
  );
}
