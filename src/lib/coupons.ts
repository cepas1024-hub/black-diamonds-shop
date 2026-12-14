import { eq } from "drizzle-orm";
import { db } from "@/db";
import { coupons } from "@/db/schema";

export async function findCoupon(code: string, userId: number) {
  if (!code) return null;
  const [c] = await db
    .select()
    .from(coupons)
    .where(eq(coupons.code, code.toUpperCase()))
    .limit(1);
  if (!c || c.used) return null;
  if (c.userId !== null && c.userId !== userId) return null;
  return c;
}
