import { pgTable, text, serial, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  isPremium: boolean("is_premium").default(false),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const hingeData = pgTable("hinge_data", {
  id: serial("id").primaryKey(),
  userId: serial("user_id").references(() => users.id),
  rawData: text("raw_data").notNull(), // JSON string of uploaded Hinge data
  processedAt: timestamp("processed_at").defaultNow(),
});

export const subscriptions = pgTable("subscriptions", {
  id: serial("id").primaryKey(),
  userId: serial("user_id").references(() => users.id),
  stripeSubscriptionId: text("stripe_subscription_id").notNull().unique(),
  status: text("status").notNull(), // active, canceled, past_due, etc.
  currentPeriodEnd: timestamp("current_period_end"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  password: true,
});

export const insertHingeDataSchema = createInsertSchema(hingeData).pick({
  rawData: true,
});

export const insertSubscriptionSchema = createInsertSchema(subscriptions).pick({
  stripeSubscriptionId: true,
  status: true,
  currentPeriodEnd: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type HingeData = typeof hingeData.$inferSelect;
export type InsertHingeData = z.infer<typeof insertHingeDataSchema>;
export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;
