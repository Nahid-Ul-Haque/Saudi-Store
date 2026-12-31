import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import "../globals.css";

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "ar" }];
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale = locale === "ar" ? "ar" : "en";
  const dir = resolvedLocale === "ar" ? "rtl" : "ltr";
  const messages = await getMessages();

  return (
    <html  lang={resolvedLocale} dir={dir}>
      <body suppressHydrationWarning
       className="min-h-screen text-start">
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
