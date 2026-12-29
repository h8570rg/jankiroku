"use client";

import { Typography } from "@heroui/react";
import NextLink from "next/link";
import { Button } from "@/components/button";
import Logo from "@/components/logo";
import { Navbar, NavbarBrand } from "@/components/navbar";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar contentClassName="mx-auto max-w-2xl px-4">
        <NavbarBrand>
          <NextLink href="/matches">
            <Logo className="text-lg" />
          </NextLink>
        </NavbarBrand>
      </Navbar>
      <main className="mx-auto flex w-full max-w-2xl grow flex-col items-center justify-center gap-4 px-4">
        <Typography type="h1" align="center" className="text-lg">
          エラーが発生しました
        </Typography>
        <Typography type="body-sm" color="muted" align="center">
          時間をおいて、もう一度お試しください。
        </Typography>
        <Button onPress={() => retry()}>再読み込み</Button>
      </main>
    </div>
  );
}
