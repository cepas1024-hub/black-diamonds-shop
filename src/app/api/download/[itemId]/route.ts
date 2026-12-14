import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders, products } from "@/db/schema";
import { getUser } from "@/lib/auth";

export async function GET(_req: Request, ctx: { params: Promise<{ itemId: string }> }) {
  const { itemId } = await ctx.params;
  const user = await getUser();
  if (!user) return NextResponse.redirect(new URL("/login", _req.url));

  const [row] = await db
    .select({ item: orderItems, product: products, order: orders })
    .from(orderItems)
    .innerJoin(orders, eq(orders.id, orderItems.orderId))
    .innerJoin(products, eq(products.id, orderItems.productId))
    .where(and(eq(orderItems.id, Number(itemId)), eq(orders.userId, user.id)))
    .limit(1);
  if (!row) return new NextResponse("Not found", { status: 404 });

  if (row.product.downloadUrl) {
    return NextResponse.redirect(row.product.downloadUrl);
  }

  const text = [
    `BLACK DIAMONDS SHOP — ${row.product.name} v${row.product.version}`,
    "=".repeat(60),
    `Licensed to : ${user.username} <${user.email}>`,
    `License key : ${row.item.licenseKey}`,
    `Order       : #${row.order.id}`,
    "",
    "Your purchase is confirmed and your license is active.",
    "The download file for this product is delivered by our team on Discord —",
    "open a ticket on the site or join our Discord with your license key",
    "and we will send you the files right away.",
    "",
    "Thank you for shopping at Black Diamonds Shop!",
  ].join("\n");
  return new NextResponse(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="${row.product.slug}-license.txt"`,
    },
  });
}
