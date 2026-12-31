"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/CartProvider";

type CheckoutClientProps = {
  locale: "en" | "ar";
};

type CreatedOrder = {
  orderId: string;
  status: string;
  totalHalalas: number;
  currency: string;
};

export function CheckoutClient({ locale }: CheckoutClientProps) {
  const isArabic = locale === "ar";
  const { items, subtotalHalalas, updateQty, removeItem, clearCart } =
    useCart();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<CreatedOrder | null>(null);

  const handlePlaceOrder = async () => {
    if (items.length === 0 || submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.id,
            quantity: item.quantity,
          })),
        }),
      });

      const data = (await res.json()) as CreatedOrder & { error?: string };

      if (!res.ok) {
        setError(
          data.error ??
            (isArabic ? "تعذر إنشاء الطلب." : "Failed to create order.")
        );
        return;
      }

      setOrder(data);
      clearCart();
    } catch {
      setError(
        isArabic
          ? "حدث خطأ في الشبكة أثناء إنشاء الطلب."
          : "Network error while creating order."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (order) {
    return (
      <div className="rounded-lg border border-neutral-200 p-6">
        <h2 className="text-xl font-semibold">
          {isArabic ? "تم إنشاء الطلب بنجاح" : "Order Created"}
        </h2>
        <p className="mt-2 text-sm text-neutral-700">
          {isArabic ? "رقم الطلب:" : "Order ID:"}{" "}
          <span className="font-mono">{order.orderId}</span>
        </p>
        <p className="mt-1 text-sm text-neutral-700">
          {isArabic ? "الحالة:" : "Status:"} {order.status}
        </p>
        <p className="mt-1 text-sm text-neutral-700">
          {isArabic ? "الإجمالي:" : "Total:"}{" "}
          {(order.totalHalalas / 100).toFixed(2)} {order.currency}
        </p>
        <Link
          href={`/${locale}`}
          className="mt-5 inline-block rounded-md border border-neutral-800 px-4 py-2 text-sm font-medium"
        >
          {isArabic ? "العودة إلى المتجر" : "Back to Store"}
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-neutral-200 p-6">
        <p className="text-neutral-600">
          {isArabic ? "سلة التسوق فارغة." : "Your cart is empty."}
        </p>
        <Link
          href={`/${locale}`}
          className="mt-4 inline-block rounded-md border border-neutral-800 px-4 py-2 text-sm font-medium"
        >
          {isArabic ? "تصفح المنتجات" : "Browse Products"}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-4 p-4"
          >
            <div>
              <p className="font-medium">
                {isArabic ? item.nameAr : item.nameEn}
              </p>
              <p className="text-sm text-neutral-600">
                {((item.priceHalalas * item.quantity) / 100).toFixed(2)}{" "}
                {isArabic ? "ر.س" : "SAR"}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => updateQty(item.id, item.quantity - 1)}
                className="rounded border px-2 py-1 text-sm"
              >
                -
              </button>
              <span className="min-w-6 text-center text-sm">
                {item.quantity}
              </span>
              <button
                type="button"
                onClick={() => updateQty(item.id, item.quantity + 1)}
                className="rounded border px-2 py-1 text-sm"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => removeItem(item.id)}
                className="ms-2 rounded border border-red-300 px-2 py-1 text-xs text-red-700"
              >
                {isArabic ? "حذف" : "Remove"}
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between rounded-lg border border-neutral-200 p-4">
        <span className="font-medium">
          {isArabic ? "المجموع الفرعي" : "Subtotal"}
        </span>
        <span className="text-lg font-semibold">
          {(subtotalHalalas / 100).toFixed(2)} {isArabic ? "ر.س" : "SAR"}
        </span>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <button
        type="button"
        disabled={submitting}
        onClick={handlePlaceOrder}
        className="w-full rounded-md bg-neutral-900 px-4 py-3 text-sm font-medium text-white disabled:opacity-50"
      >
        {submitting
          ? isArabic
            ? "جاري إنشاء الطلب..."
            : "Creating order..."
          : isArabic
          ? "تأكيد الطلب"
          : "Place Order"}
      </button>
    </div>
  );
}
