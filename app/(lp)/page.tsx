import { Card, Typography } from "@heroui/react";
import { buttonVariants } from "@heroui/styles";
import type { Metadata } from "next";
import Image from "next/image";
import NextLink from "next/link";
import Logo from "@/components/logo";
import { Navbar, NavbarBrand, NavbarContent, NavbarItem } from "@/components/navbar";
import { SERVICE_NAME, SUPPORT_EMAIL } from "@/lib/config";
import { getURL } from "@/lib/utils/url";
import match from "./_assets/match.png";
import { Faq } from "./_components/Faq";

const features = [
  {
    title: "成績を自動計算",
    description: "対局ごとの成績を持ち点数から自動で計算し、簡単に記録できます。",
  },
  {
    title: "対戦相手との同期",
    description: "一人が記録すれば、対戦相手のアプリ上でも記録が自動的に更新されます。",
  },
  {
    title: "フレンド機能",
    description: "よく対局する相手をフレンド登録し、簡単に成績表を作成できます。",
  },
  {
    title: "詳細なルール設定",
    description: "ウマやオカ、チップなど、詳細なルール設定が可能です。",
  },
];

const steps = [
  {
    number: 1,
    title: "ウェブサイトにアクセス",
    description: "ブラウザからアクセスするだけで、アプリのインストールは不要です。",
  },
  {
    number: 2,
    title: "アカウントを作成",
    description: "Googleアカウント、もしくはメールアドレスで簡単に登録できます。",
  },
  {
    number: 3,
    title: "対局を記録",
    description: "対局終了後、結果を入力するだけで自動的に成績が更新されます。",
  },
  {
    number: 4,
    title: "分析と改善",
    description: "蓄積されたデータを基に、自分の強みと弱みを分析し、技術向上に役立てます。",
  },
];

const faqs = [
  {
    key: "free",
    question: `${SERVICE_NAME}は無料で使えますか？`,
    answer: "無料でご利用いただけます。",
  },
  {
    key: "backup",
    question: "データのバックアップは可能ですか？",
    answer:
      "はい、クラウドにデータを自動的にバックアップしますので、端末を変更しても安心してご利用いただけます。",
  },
];

const siteUrl = getURL();
const description =
  "麻雀の成績を自動計算・記録・分析できる無料Webアプリ。対局ごとの成績をウマ・オカ・チップ対応で管理。フレンドと成績表を共有できます。";

export const metadata: Metadata = {
  title: { absolute: "麻雀成績表・記録アプリ | 雀鬼録" },
  description,
  keywords: ["麻雀", "成績表", "成績管理", "麻雀アプリ", "成績記録", "雀荘", "対局記録", "雀鬼録"],
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    title: "麻雀成績表・記録アプリ | 雀鬼録",
    description,
    url: siteUrl,
    siteName: "雀鬼録",
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "麻雀成績表・記録アプリ | 雀鬼録",
    description:
      "麻雀の成績を自動計算・記録・分析できる無料Webアプリ。対局ごとの成績をウマ・オカ・チップ対応で管理。",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const organizationId = `${siteUrl}#organization`;
const websiteId = `${siteUrl}#website`;

/**
 * 構造化データ。FAQ のリッチリザルトは 2026 年 5 月に廃止されたため、FAQPage は出力しない
 * @see https://developers.google.com/search/updates
 */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    // 検索結果に出るサイト名。alternateName は優先したい順に並べる
    // https://developers.google.com/search/docs/appearance/site-names
    {
      "@type": "WebSite",
      "@id": websiteId,
      name: SERVICE_NAME,
      alternateName: ["じゃんきろく", "jankiroku"],
      url: siteUrl,
      description,
      inLanguage: "ja",
      publisher: { "@id": organizationId },
    },
    // 検索結果に出るロゴ
    // https://developers.google.com/search/docs/appearance/structured-data/organization
    {
      "@type": "Organization",
      "@id": organizationId,
      name: SERVICE_NAME,
      url: siteUrl,
      logo: `${siteUrl}icon-512.png`,
      email: SUPPORT_EMAIL,
    },
    {
      "@type": "WebApplication",
      "@id": `${siteUrl}#webapp`,
      name: SERVICE_NAME,
      url: siteUrl,
      description,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "All",
      inLanguage: "ja",
      featureList: features.map((feature) => feature.title),
      screenshot: new URL(match.src, siteUrl).href,
      offers: {
        "@type": "Offer",
        price: 0,
        priceCurrency: "JPY",
      },
      isPartOf: { "@id": websiteId },
      publisher: { "@id": organizationId },
    },
  ],
};

export default function LandingPage() {
  return (
    <div>
      <script
        type="application/ld+json"
        // oxlint-disable-next-line react/no-danger -- JSON-LD structured data
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replaceAll("<", String.raw`\u003c`),
        }}
      />
      <Navbar shouldHideOnScroll>
        <NavbarBrand>
          <Logo className="text-lg" />
        </NavbarBrand>
        <NavbarContent as="div" justify="end">
          <NavbarItem>
            <NextLink className={buttonVariants({ size: "sm", variant: "tertiary" })} href="/login">
              ログイン
            </NextLink>
          </NavbarItem>
        </NavbarContent>
      </Navbar>

      {/* ヒーローセクション */}
      <section className="bg-linear-to-b from-background to-accent/10">
        <div className="z-20 container mx-auto px-4 pt-20">
          <Typography
            align="center"
            className="mb-4 text-sm leading-5 font-semibold tracking-[-0.9px] text-muted"
          >
            麻雀の成績表・記録アプリ「{SERVICE_NAME}」
          </Typography>
          <Typography
            type="h1"
            align="center"
            className="mb-6 text-4xl leading-tight md:text-5xl md:leading-tight"
          >
            麻雀の成績を、
            <br />
            簡単に記録・分析
          </Typography>
          <Typography align="center" className="mb-10 text-base break-keep">
            対局結果を入力するだけで、
            <wbr />
            成績を自動で計算します
          </Typography>
          <div className="flex justify-center gap-4">
            <NextLink className={buttonVariants({ size: "lg", variant: "primary" })} href="/login">
              今すぐ始める
            </NextLink>
            <a
              className={buttonVariants({
                size: "lg",
                variant: "outline",
              })}
              href="#features"
            >
              詳しく見る
            </a>
          </div>
          <div className="mx-auto mt-12 h-120 w-4/5 max-w-125">
            <Image
              src={match}
              alt="アプリのインターフェース"
              sizes="80vw"
              className="size-full object-cover object-top"
              preload
            />
          </div>
        </div>
      </section>

      <div className="container mx-auto space-y-24 px-5 py-16">
        {/* 機能紹介 */}
        <section id="features" className="">
          <Typography type="h2" align="center" className="mb-12 text-lg">
            主な機能
          </Typography>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <Card key={feature.title}>
                <Card.Header>
                  <Card.Title>{feature.title}</Card.Title>
                  <Card.Description>{feature.description}</Card.Description>
                </Card.Header>
              </Card>
            ))}
          </div>
        </section>

        {/* 使用方法 */}
        <section className="">
          <div className="container mx-auto">
            <Typography type="h2" align="center" className="mb-12 text-lg">
              使い方
            </Typography>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
              {steps.map((step) => (
                <div key={step.number} className="text-center">
                  <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-accent text-lg text-accent-foreground">
                    {step.number}
                  </div>
                  <Typography type="h3" className="mb-2 text-base">
                    {step.title}
                  </Typography>
                  <Typography>{step.description}</Typography>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="">
          <div className="container mx-auto">
            <Typography type="h2" align="center" className="mb-12 text-lg">
              よくある質問
            </Typography>
            <Faq faqs={faqs} />
          </div>
        </section>
      </div>

      {/* フッター */}
      <footer className="space-y-4 bg-accent py-8 text-center text-accent-foreground">
        <div className="flex justify-center gap-6 text-sm">
          <a className="underline underline-offset-2" href={`mailto:${SUPPORT_EMAIL}`}>
            お問い合わせ
          </a>
          <NextLink className="underline underline-offset-2" href="/privacy">
            プライバシーポリシー
          </NextLink>
        </div>
        <Typography align="center">&copy; 2024 Jankiroku. All rights reserved.</Typography>
      </footer>
    </div>
  );
}
