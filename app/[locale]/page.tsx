import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { AddToCartButton } from "@/components/AddToCartButton";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function LocaleHomePage({ params }: Props) {
  const { locale } = await params;
  const isArabic = locale === "ar";
  const t = await getTranslations("Store");

  const products = await prisma.product.findMany({
    orderBy: { createdAt: "asc" },
  });

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-8 flex items-baseline justify-between gap-4">
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <span className="text-sm text-neutral-600">{t("currency")}</span>
      </div>

      {products.length === 0 ? (
        <p className="text-neutral-600">
          {isArabic ? "لا توجد منتجات حالياً." : "No products available yet."}
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const priceSar = (product.priceHalalas / 100).toFixed(2);
            return (
              <li
                key={product.id}
                className="flex flex-col justify-between rounded-lg border border-neutral-200 p-4"
              >
                <div>
                  <h2 className="font-medium">
                    {isArabic ? product.nameAr : product.nameEn}
                  </h2>
                  <p className="mt-2 text-sm text-neutral-700">
                    {priceSar} {t("currency")}
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">
                    {isArabic
                      ? `المخزون: ${product.stock}`
                      : `Stock: ${product.stock}`}
                  </p>
                </div>

                <div className="mt-4">
                  <AddToCartButton
                    locale={isArabic ? "ar" : "en"}
                    product={{
                      id: product.id,
                      slug: product.slug,
                      nameEn: product.nameEn,
                      nameAr: product.nameAr,
                      priceHalalas: product.priceHalalas,
                    }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}