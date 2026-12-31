import { CheckoutClient } from "@/components/CheckoutClient";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function LocaleCheckoutPage({ params }: Props) {
  const { locale } = await params;
  const resolvedLocale = locale === "ar" ? "ar" : "en";
  const isArabic = resolvedLocale === "ar";

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="mb-6 text-2xl font-semibold">
        {isArabic ? "إتمام الطلب" : "Checkout"}
      </h1>
      <CheckoutClient locale={resolvedLocale} />
    </main>
  );
}
