"use client";

import { useCart } from "@/components/CartProvider";

type CartHeaderProps = {
  locale: "en" | "ar";
};

export function CartHeader({ locale }: CartHeaderProps) {
  const { totalCount, subtotalHalalas, clearCart } = useCart();
  const isArabic = locale === "ar";
  const subtotalSar = (subtotalHalalas / 100).toFixed(2);

  return (
    <header className="border-b border-neutral-200 px-6 py-4">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
        <span className="font-semibold">
          {isArabic ? "المتجر السعودي" : "Saudi Store"}
        </span>

        <div className="flex items-center gap-3 text-sm">
          <span>
            {isArabic
              ? `السلة: ${totalCount} (${subtotalSar} ر.س)`
              : `Cart: ${totalCount} (${subtotalSar} SAR)`}
          </span>

          {totalCount > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100"
            >
              {isArabic ? "إفراغ" : "Clear"}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
