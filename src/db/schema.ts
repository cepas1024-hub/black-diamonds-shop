import {
  boolean,
  integer,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: varchar("username", { length: 32 }).notNull().unique(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: varchar("role", { length: 16 }).notNull().default("user"),
  points: integer("points").notNull().default(0),
  lastDailyClaim: timestamp("last_daily_claim"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  token: varchar("token", { length: 64 }).primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at").notNull(),
});

export const presence = pgTable("presence", {
  clientId: varchar("client_id", { length: 64 }).primaryKey(),
  lastSeen: timestamp("last_seen").notNull().defaultNow(),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  name: varchar("name", { length: 160 }).notNull(),
  category: varchar("category", { length: 32 }).notNull(),
  tagline: varchar("tagline", { length: 200 }).notNull(),
  description: text("description").notNull(),
  priceCents: integer("price_cents").notNull(),
  image: varchar("image", { length: 255 }).notNull(),
  downloadUrl: text("download_url"),
  version: varchar("version", { length: 32 }).notNull().default("1.0.0"),
  bestSeller: boolean("best_seller").notNull().default(false),
  featured: boolean("featured").notNull().default(true),
  active: boolean("active").notNull().default(true),
  sales: integer("sales").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const cartItems = pgTable(
  "cart_items",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    addedAt: timestamp("added_at").notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.productId] })],
);

export const coupons = pgTable("coupons", {
  code: varchar("code", { length: 32 }).primaryKey(),
  percentOff: integer("percent_off").notNull(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }),
  used: boolean("used").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  totalCents: integer("total_cents").notNull(),
  discountCents: integer("discount_cents").notNull().default(0),
  couponCode: varchar("coupon_code", { length: 32 }),
  status: varchar("status", { length: 16 }).notNull().default("completed"),
  pointsEarned: integer("points_earned").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: integer("product_id")
    .notNull()
    .references(() => products.id),
  priceCents: integer("price_cents").notNull(),
  licenseKey: varchar("license_key", { length: 64 }).notNull(),
});

export const tickets = pgTable("tickets", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  subject: varchar("subject", { length: 160 }).notNull(),
  category: varchar("category", { length: 32 }).notNull().default("general"),
  status: varchar("status", { length: 16 }).notNull().default("open"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const ticketMessages = pgTable("ticket_messages", {
  id: serial("id").primaryKey(),
  ticketId: integer("ticket_id")
    .notNull()
    .references(() => tickets.id, { onDelete: "cascade" }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  body: text("body").notNull(),
  isStaff: boolean("is_staff").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const rewardClaims = pgTable("reward_claims", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  rewardKey: varchar("reward_key", { length: 32 }).notNull(),
  couponCode: varchar("coupon_code", { length: 32 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
