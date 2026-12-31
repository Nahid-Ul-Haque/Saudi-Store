"use client";

import { useState } from "react";
import { useCart, type CartItem } from "@/components/CartProvider";

type AddToCartProduct = Omit<CartItem, "quantity">;

type AddToCartButtonProps = {
  product: AddToCartProduct;
  locale: "en" | "ar";
};

export function AddToCartButton({ product, locale }: AddToCartButtonProps) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const isArabic = locale === "ar";

  const handleAdd = () => {
    addItem(product);
    setAdded(true);
    window.setTimeout(() => {
      setAdded(false);
    }, 1200);
  };

  return (
    <button
      type="button"
      onClick={handleAdd}
      className="w-full rounded-md border border-neutral-800 px-3 py-2 text-sm font-medium transition hover:bg-neutral-900 hover:text-white"
    >
      {added
        ? isArabic
          ? "تمت الإضافة"
          : "Added"
        : isArabic
        ? "أضف إلى السلة"
        : "Add to Cart"}
    </button>
  );
}
