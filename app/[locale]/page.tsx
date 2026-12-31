import { getTranslations } from "next-intl/server";

export default async function LocaleHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Store" });

  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="text-3xl font-bold">{t("title")}</h1>
      <p className="mt-2 text-base">
        {locale === "ar" ? "العملة:" : "Currency:"} {t("currency")}
      </p>
    </main>
  );
}
