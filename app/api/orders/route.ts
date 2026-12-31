import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type CheckoutItemInput = {
  productId: string;
  quantity: number;
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { items?: CheckoutItemInput[] };
    const items = Array.isArray(body?.items) ? body.items : [];

    if (items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    const normalized = new Map<string, number>();
    for (const item of items) {
      if (
        typeof item?.productId !== "string" ||
        !item.productId ||
        typeof item?.quantity !== "number" ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        return NextResponse.json(
          { error: "Invalid cart item" },
          { status: 400 }
        );
      }
      normalized.set(
        item.productId,
        (normalized.get(item.productId) ?? 0) + item.quantity
      );
    }

    const productIds = Array.from(normalized.keys());
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    if (products.length !== productIds.length) {
      return NextResponse.json(
        { error: "One or more products not found" },
        { status: 404 }
      );
    }

    let totalHalalas = 0;
    const orderItemsData = products.map((product) => {
      const quantity = normalized.get(product.id) ?? 0;
      if (product.stock < quantity) {
        throw new Error(`INSUFFICIENT_STOCK:${product.slug}`);
      }
      totalHalalas += product.priceHalalas * quantity;
      return {
        productId: product.id,
        quantity,
        unitHalalas: product.priceHalalas,
      };
    });

    const order = await prisma.$transaction(async (tx) => {
      for (const line of orderItemsData) {
        const updated = await tx.product.updateMany({
          where: {
            id: line.productId,
            stock: { gte: line.quantity },
          },
          data: {
            stock: { decrement: line.quantity },
          },
        });
        if (updated.count === 0) {
          throw new Error(`INSUFFICIENT_STOCK:${line.productId}`);
        }
      }

      return tx.order.create({
        data: {
          status: "PENDING",
          totalHalalas,
          currency: "SAR",
          items: {
            create: orderItemsData,
          },
        },
        include: { items: true },
      });
    });

    return NextResponse.json(
      {
        orderId: order.id,
        status: order.status,
        totalHalalas: order.totalHalalas,
        currency: order.currency,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("INSUFFICIENT_STOCK:")) {
      return NextResponse.json(
        { error: "Insufficient stock for one or more items" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}
