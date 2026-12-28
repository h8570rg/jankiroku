import Image from "next/image";
import MahJong1Image from "@/assets/images/mahjong1.jpeg";
import Logo from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="fixed inset-0 overflow-hidden">
        {/* 上に重ねる背景でほとんど見えないため、画面幅に関係なく小さい画像を使う */}
        <Image src={MahJong1Image} sizes="128px" className="size-full object-cover" alt="mahjong" />
        <div className="absolute inset-0 backdrop-blur-xs" />
        <div className="absolute inset-0 bg-background opacity-[0.98]" />
      </div>
      <div className="relative flex min-h-dvh items-center justify-center">
        <main className="mx-auto w-full max-w-2xl px-4">
          <Logo className="mx-auto mb-8 w-fit text-[40px]" />
          {children}
        </main>
      </div>
    </>
  );
}
