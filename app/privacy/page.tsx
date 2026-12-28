import { Typography } from "@heroui/react";
import type { Metadata } from "next";
import NextLink from "next/link";
import Logo from "@/components/logo";
import { Navbar, NavbarBrand } from "@/components/navbar";
import { SERVICE_NAME, SUPPORT_EMAIL } from "@/lib/config";
import { BackButton } from "./_components/back-button";

export const metadata: Metadata = {
  title: "プライバシーポリシー",
  description: `${SERVICE_NAME}のプライバシーポリシーです。`,
};

/**
 * ログインしていなくても開ける公開ページ（proxy.ts で認証の対象から外している）。
 * Google の OAuth 同意画面にも、この URL を登録する。
 */
export default function PrivacyPage() {
  return (
    <>
      <Navbar contentClassName="mx-auto max-w-2xl px-4">
        <NavbarBrand>
          <NextLink href="/">
            <Logo className="text-lg" />
          </NextLink>
        </NavbarBrand>
      </Navbar>
      <main className="mx-auto w-full max-w-2xl px-4 pb-16">
        <div className="mb-4 flex items-center gap-1">
          <BackButton />
          <Typography type="h1" className="heading-1">
            プライバシーポリシー
          </Typography>
        </div>
        <div className="space-y-8 text-sm leading-relaxed">
          <p>
            {SERVICE_NAME} 運営者（以下「運営者」）は、麻雀成績管理サービス「{SERVICE_NAME}
            」（以下「本サービス」）における利用者の情報の取り扱いについて、次のとおり定めます。
          </p>

          <Section title="1. 取得する情報">
            <List
              items={[
                "メールアドレス",
                "Googleでログインした場合に、Googleから受け取る情報（氏名、メールアドレス、プロフィール画像のURL、Googleアカウントの識別子）",
                "利用者が登録する情報（名前、ユーザーID、プロフィール画像）",
                "利用者が記録する情報（成績表、ルール、対局の成績、ゲストプレイヤーの名前、フレンドの情報）",
                "アクセスに関する情報（IPアドレス、ブラウザや端末の種類、閲覧したページ、表示速度など）",
              ]}
            />
          </Section>

          <Section title="2. 利用目的">
            <List
              items={[
                "ログインと本人確認のため",
                "成績の記録、計算、表示、対戦相手との共有など、本サービスの機能を提供するため",
                "不正利用の防止と安全性の確保のため",
                "利用状況の把握、不具合の調査、本サービスの改善のため",
                "お問い合わせへの対応と、重要なお知らせのため",
              ]}
            />
          </Section>

          <Section title="3. Googleから受け取る情報の取り扱い">
            <List
              items={[
                "利用：本サービスへのログインとアカウントの管理にのみ利用します。広告には利用しません。",
                "保存：本サービスのデータベース（Supabase）に、アカウントを削除するまで保存します。",
                "共有：保存を委託しているSupabaseを除き、第三者に共有したり、販売したりしません。",
                "削除：「8. 開示・訂正・削除などの請求」の方法でアカウントの削除を依頼すると、あわせて削除します。",
              ]}
            />
          </Section>

          <Section title="4. 他の利用者に表示される情報">
            <List
              items={[
                "名前、ユーザーID、プロフィール画像は、検索やフレンドの一覧、成績表で他の利用者に表示されます。",
                "成績表の内容は、その成績表の参加者に共有されます。",
                "プロフィール画像は、画像のURLを知っていれば誰でも閲覧できます。",
                "メールアドレスは、他の利用者には表示されません。",
              ]}
            />
          </Section>

          <Section title="5. 外部サービスの利用と第三者への提供">
            <p>
              本サービスの運営のため、次の外部サービスを利用しています。いずれも米国の事業者が提供しており、情報は日本国外のサーバーで処理されることがあります。
            </p>
            <List
              items={[
                "Supabase：ログイン、データと画像の保存のため、「1. 取得する情報」のうちアカウントと記録に関する情報を保存します。",
                "Resend：ログインコードのメールを送るため、メールアドレスとメールの内容が送信されます。",
                "Vercel：本サービスの配信と、利用状況・表示速度の計測のため、IPアドレス、閲覧したページのURL、参照元、ブラウザや端末の種類、表示速度などが送信されます。",
                "Cloudflare（Turnstile）：ログイン時の不正なアクセスを防ぐため、IPアドレス、ブラウザや端末に関する情報などが送信されます。",
                "Google：Googleアカウントでログインする場合に、認証のための情報をやり取りします。",
              ]}
            />
            <p>
              上記のほか、法令に基づく場合を除き、本人の同意なく個人情報を第三者に提供しません。
            </p>
          </Section>

          <Section title="6. Cookieの利用">
            <p>
              ログイン状態の維持とログイン手続きのためにCookieを利用します。Cookieを無効にすると、ログインが必要な機能を利用できません。
            </p>
          </Section>

          <Section title="7. 情報の保存期間と安全管理">
            <p>
              アカウントと記録に関する情報は、アカウントを削除するまで保存します。情報の漏えいや紛失などを防ぐため、次の対策を行っています。
            </p>
            <List
              items={[
                "通信を暗号化しています。",
                "データベースにアクセス制限を設け、利用者ごとに閲覧・変更できる情報を限定しています。",
                "ログインには、メールで送る使い捨てのコードまたはGoogleアカウントを使い、パスワードを預かりません。",
                "本サービスの管理に必要な者だけが、情報を取り扱います。",
              ]}
            />
            <p>対策の詳細は、お問い合わせに応じて、安全管理に支障のない範囲で回答します。</p>
          </Section>

          <Section title="8. 開示・訂正・削除などの請求">
            <p>名前とプロフィール画像は、プロフィール編集画面で変更できます。</p>
            <p>
              利用目的の通知、情報の開示、訂正、追加、削除、利用停止、第三者への提供の停止、アカウントの削除を希望する場合は、登録しているメールアドレスから、下記のお問い合わせ先に希望する内容をご連絡ください。本人であることを確認したうえで、法令に従って遅滞なく対応します。手数料はかかりません。
            </p>
            <p>
              アカウントを削除しても、他の参加者の記録を保つため、共有された成績表の名前と成績は残ることがあります。名前の削除も希望する場合は、あわせてご連絡ください。
            </p>
          </Section>

          <Section title="9. 本ポリシーの変更">
            <p>
              本ポリシーは、必要に応じて変更することがあります。変更後の内容は、このページに掲載した時点から適用されます。Googleから受け取る情報の利用方法を変更する場合は、事前にお知らせし、同意をいただきます。
            </p>
          </Section>

          <Section title="10. 運営者とお問い合わせ先">
            <p>
              個人情報の取り扱いに関するご質問、苦情、請求は、次の窓口で受け付けます。運営者の氏名と住所は、請求があれば遅滞なく回答します。
            </p>
            <p>{SERVICE_NAME} 運営者</p>
            <p>
              <a className="underline underline-offset-2" href={`mailto:${SUPPORT_EMAIL}`}>
                {SUPPORT_EMAIL}
              </a>
            </p>
          </Section>

          <p className="text-muted">制定日：2026年12月29日</p>
        </div>
      </main>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <Typography type="h2" className="text-base">
        {title}
      </Typography>
      {children}
    </section>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
