import { Typography } from "@heroui/react";
import { buttonVariants } from "@heroui/styles";
import type { Metadata } from "next";
import NextLink from "next/link";
import Logo from "@/components/logo";
import { Navbar, NavbarBrand } from "@/components/navbar";

export const metadata: Metadata = {
  title: "ページが見つかりません",
};

export default function NotFound() {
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
          ページが見つかりません
        </Typography>
        <Typography type="body-sm" color="muted" align="center">
          URLが間違っているか、
          <br />
          ページが移動した可能性があります。
        </Typography>
        <NextLink className={buttonVariants()} href="/matches">
          トップへ
        </NextLink>
      </main>
    </div>
  );
}
