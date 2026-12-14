"use server";

import { randomBytes } from "crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  cartItems,
  coupons,
  orderItems,
  orders,
  products,
  rewardClaims,
  ticketMessages,
  tickets,
  users,
} from "@/db/schema";
import {
  createSession,
  destroySession,
  hashPassword,
  requireAdmin,
  requireUser,
  verifyPassword,
} from "./auth";
import { REWARDS, DAILY_POINTS } from "./rewards";
import { findCoupon } from "./coupons";

function str(fd: FormData, key: string) {
  return String(fd.get(key) ?? "").trim();
}

function safeNext(next: string) {
  return next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

function enc(msg: string) {
  return encodeURIComponent(msg);
}

/* ------------------------------ AUTH ------------------------------ */

export async function register(fd: FormData) {
  const username = str(fd, "username");
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const next = safeNext(str(fd, "next"));
  const back = (m: string) => redirect(`/register?error=${enc(m)}&next=${enc(next)}`);

  if (!/^[A-Za-z0-9_]{3,16}$/.test(username)) back("Username must be 3-16 letters, numbers or underscores.");
  if (!/^\S+@\S+\.\S+$/.test(email)) back("Enter a valid email address.");
  if (password.length < 6) back("Password must be at least 6 characters.");

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(sql`lower(${users.username}) = ${username.toLowerCase()} or ${users.email} = ${email}`)
    .limit(1);
  if (existing.length) back("Username or email already in use.");

  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(users);
  const [user] = await db
    .insert(users)
    .values({
      username,
      email,
      passwordHash: hashPassword(password),
      role: count === 0 ? "admin" : "user",
      points: 50, // welcome bonus
    })
    .returning({ id: users.id });
  await createSession(user.id);
  redirect(next);
}

export async function login(fd: FormData) {
  const id = str(fd, "identifier").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const next = safeNext(str(fd, "next"));
  const [user] = await db
    .select()
    .from(users)
    .where(sql`lower(${users.username}) = ${id} or ${users.email} = ${id}`)
    .limit(1);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    redirect(`/login?error=${enc("Invalid username or password.")}&next=${enc(next)}`);
  }
  await createSession(user.id);
  redirect(next);
}

export async function logout() {
  await destroySession();
  redirect("/");
}

/* ------------------------------ CART ------------------------------ */

export async function addToCart(fd: FormData) {
  const productId = Number(fd.get("productId"));
  const back = safeNext(str(fd, "back") || "/shop");
  const user = await requireUser(back);
  const [owned] = await db
    .select({ id: orderItems.id })
    .from(orderItems)
    .innerJoin(orders, eq(orders.id, orderItems.orderId))
    .where(and(eq(orders.userId, user.id), eq(orderItems.productId, productId)))
    .limit(1);
  if (owned) redirect(`/orders?notice=${enc("You already own this product.")}`);
  await db.insert(cartItems).values({ userId: user.id, productId }).onConflictDoNothing();
  revalidatePath("/", "layout");
  redirect("/cart");
}

export async function removeFromCart(fd: FormData) {
  const user = await requireUser("/cart");
  const productId = Number(fd.get("productId"));
  await db
    .delete(cartItems)
    .where(and(eq(cartItems.userId, user.id), eq(cartItems.productId, productId)));
  revalidatePath("/", "layout");
  redirect("/cart");
}

export async function checkout(fd: FormData) {
  const user = await requireUser("/cart");
  const couponCode = str(fd, "coupon").toUpperCase();

  const items = await db
    .select({ p: products })
    .from(cartItems)
    .innerJoin(products, eq(products.id, cartItems.productId))
    .where(and(eq(cartItems.userId, user.id), eq(products.active, true)));
  if (!items.length) redirect("/cart");

  const coupon = couponCode ? await findCoupon(couponCode, user.id) : null;
  if (couponCode && !coupon) {
    redirect(`/cart?error=${enc("That coupon is invalid or already used.")}`);
  }

  const subtotal = items.reduce((s, i) => s + i.p.priceCents, 0);
  const discount = coupon ? Math.floor((subtotal * coupon.percentOff) / 100) : 0;
  const total = subtotal - discount;
  const pointsEarned = Math.floor(total / 10); // 10 points per $1

  const orderId = await db.transaction(async (tx) => {
    const [order] = await tx
      .insert(orders)
      .values({
        userId: user.id,
        totalCents: total,
        discountCents: discount,
        couponCode: coupon?.code ?? null,
        pointsEarned,
      })
      .returning({ id: orders.id });
    await tx.insert(orderItems).values(
      items.map((i) => ({
        orderId: order.id,
        productId: i.p.id,
        priceCents: i.p.priceCents,
        licenseKey: makeKey(),
      })),
    );
    await tx
      .update(products)
      .set({ sales: sql`${products.sales} + 1` })
      .where(inArray(products.id, items.map((i) => i.p.id)));
    if (coupon) await tx.update(coupons).set({ used: true }).where(eq(coupons.code, coupon.code));
    await tx.update(users).set({ points: sql`${users.points} + ${pointsEarned}` }).where(eq(users.id, user.id));
    await tx.delete(cartItems).where(eq(cartItems.userId, user.id));
    return order.id;
  });

  revalidatePath("/", "layout");
  redirect(`/orders?success=${orderId}`);
}

function makeKey() {
  const h = randomBytes(6).toString("hex").toUpperCase();
  return `BDS-${h.slice(0, 4)}-${h.slice(4, 8)}-${h.slice(8, 12)}`;
}

/* ----------------------------- REWARDS ---------------------------- */

export async function claimDaily() {
  const user = await requireUser("/rewards");
  const now = new Date();
  const [fresh] = await db.select().from(users).where(eq(users.id, user.id));
  if (fresh.lastDailyClaim && now.getTime() - fresh.lastDailyClaim.getTime() < 86400_000) {
    redirect(`/rewards?error=${enc("You already claimed your daily reward. Come back later!")}`);
  }
  await db
    .update(users)
    .set({ points: sql`${users.points} + ${DAILY_POINTS}`, lastDailyClaim: now })
    .where(eq(users.id, user.id));
  await db.insert(rewardClaims).values({ userId: user.id, rewardKey: "daily" });
  revalidatePath("/", "layout");
  redirect(`/rewards?notice=${enc(`+${DAILY_POINTS} points claimed!`)}`);
}

export async function redeemReward(fd: FormData) {
  const user = await requireUser("/rewards");
  const reward = REWARDS.find((r) => r.key === str(fd, "key"));
  if (!reward) redirect("/rewards");
  const code = `BDS${reward.percent}-${randomBytes(3).toString("hex").toUpperCase()}`;
  const ok = await db.transaction(async (tx) => {
    const updated = await tx
      .update(users)
      .set({ points: sql`${users.points} - ${reward.cost}` })
      .where(and(eq(users.id, user.id), sql`${users.points} >= ${reward.cost}`))
      .returning({ id: users.id });
    if (!updated.length) return false;
    await tx.insert(coupons).values({ code, percentOff: reward.percent, userId: user.id });
    await tx.insert(rewardClaims).values({ userId: user.id, rewardKey: reward.key, couponCode: code });
    return true;
  });
  revalidatePath("/", "layout");
  if (!ok) redirect(`/rewards?error=${enc("Not enough points.")}`);
  redirect(`/rewards?notice=${enc(`Coupon created: ${code}`)}`);
}

/* ----------------------------- TICKETS ---------------------------- */

export async function createTicket(fd: FormData) {
  const user = await requireUser("/tickets");
  const subject = str(fd, "subject").slice(0, 160);
  const body = str(fd, "body").slice(0, 4000);
  const category = str(fd, "category") || "general";
  if (!subject || !body) redirect(`/tickets?error=${enc("Subject and message are required.")}`);
  const [t] = await db.insert(tickets).values({ userId: user.id, subject, category }).returning({ id: tickets.id });
  await db.insert(ticketMessages).values({ ticketId: t.id, userId: user.id, body, isStaff: user.role === "admin" });
  redirect(`/tickets/${t.id}`);
}

export async function replyTicket(fd: FormData) {
  const user = await requireUser("/tickets");
  const id = Number(fd.get("ticketId"));
  const body = str(fd, "body").slice(0, 4000);
  const [t] = await db.select().from(tickets).where(eq(tickets.id, id));
  if (!t || (t.userId !== user.id && user.role !== "admin")) redirect("/tickets");
  if (body) {
    const staff = user.role === "admin";
    await db.insert(ticketMessages).values({ ticketId: id, userId: user.id, body, isStaff: staff });
    await db
      .update(tickets)
      .set({ updatedAt: new Date(), status: staff ? "answered" : "open" })
      .where(eq(tickets.id, id));
  }
  revalidatePath(`/tickets/${id}`);
  redirect(`/tickets/${id}`);
}

export async function setTicketStatus(fd: FormData) {
  const user = await requireUser("/tickets");
  const id = Number(fd.get("ticketId"));
  const status = str(fd, "status") === "closed" ? "closed" : "open";
  const [t] = await db.select().from(tickets).where(eq(tickets.id, id));
  if (!t || (t.userId !== user.id && user.role !== "admin")) redirect("/tickets");
  await db.update(tickets).set({ status, updatedAt: new Date() }).where(eq(tickets.id, id));
  redirect(`/tickets/${id}`);
}

/* ------------------------------ ADMIN ----------------------------- */

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 100);
}

export async function saveProduct(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id") || 0);
  const name = str(fd, "name");
  const price = Math.round(parseFloat(str(fd, "price")) * 100);
  if (!name || !Number.isFinite(price) || price < 0) redirect(`/admin?error=${enc("Name and valid price required.")}`);
  const values = {
    name,
    category: str(fd, "category") || "plugins",
    tagline: str(fd, "tagline") || name,
    description: str(fd, "description") || name,
    priceCents: price,
    image: str(fd, "image") || "/images/p-plugins.jpg",
    downloadUrl: str(fd, "downloadUrl") || null,
    version: str(fd, "version") || "1.0.0",
    bestSeller: fd.get("bestSeller") === "on",
  };
  if (id) {
    await db.update(products).set(values).where(eq(products.id, id));
  } else {
    const base = slugify(name) || "product";
    const slug = `${base}-${randomBytes(2).toString("hex")}`;
    await db.insert(products).values({ ...values, slug });
  }
  revalidatePath("/", "layout");
  redirect(`/admin?notice=${enc("Product saved.")}`);
}

export async function toggleProduct(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  await db.update(products).set({ active: sql`not ${products.active}` }).where(eq(products.id, id));
  revalidatePath("/", "layout");
  redirect("/admin");
}
