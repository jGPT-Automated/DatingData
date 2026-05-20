import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertHingeDataSchema } from "@shared/schema";
import { setupAuth, isAuthenticated, getUserId } from "./replitAuth";
import { chatWithGemini } from "./gemini";

// Stripe is optional — app works without it (guest + free tier)
let stripe: any = null;
if (process.env.STRIPE_SECRET_KEY) {
  const Stripe = (await import("stripe")).default;
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2023-10-16" });
}

export async function registerRoutes(app: Express): Promise<Server> {
  await setupAuth(app);

  // ── Auth: current user ────────────────────────────────────────────────────
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // ── User + subscription status ────────────────────────────────────────────
  app.get("/api/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const user = await storage.getUser(userId);
      const subscription = await storage.getSubscription(userId);
      res.json({
        ...user,
        subscription: subscription || null,
        isPremium: user?.isPremium || subscription?.status === "active",
      });
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching user: " + error.message });
    }
  });

  // ── Hinge data upload ─────────────────────────────────────────────────────
  app.post("/api/upload-hinge-data", isAuthenticated, async (req: any, res) => {
    try {
      const { rawData } = req.body;
      const userId = getUserId(req);
      if (!rawData) return res.status(400).json({ message: "Raw data is required" });

      const hingeData = await storage.saveHingeData({
        userId,
        rawData: JSON.stringify(rawData),
      });
      res.json({ success: true, dataId: hingeData.id });
    } catch (error: any) {
      res.status(500).json({ message: "Error uploading data: " + error.message });
    }
  });

  // ── Hinge data fetch ──────────────────────────────────────────────────────
  app.get("/api/hinge-data", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const hingeData = await storage.getHingeData(userId);
      if (!hingeData) return res.status(404).json({ message: "No Hinge data found" });
      res.json({ id: hingeData.id, rawData: JSON.parse(hingeData.rawData), processedAt: hingeData.processedAt });
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching data: " + error.message });
    }
  });

  // ── AI Chat — public (no auth required; hinge data stays client-side) ─────
  app.post("/api/ai-chat", async (req: any, res) => {
    try {
      const { message, userStats } = req.body;
      if (!message) return res.status(400).json({ error: "Message is required" });
      const response = await chatWithGemini(message, userStats || null);
      res.json({ response });
    } catch (error: any) {
      console.error("AI chat error:", error?.message || error);
      res.status(500).json({ error: error.message || "AI coach unavailable. Please try again." });
    }
  });

  // ── Stripe: subscription ──────────────────────────────────────────────────
  app.post("/api/get-or-create-subscription", isAuthenticated, async (req: any, res) => {
    if (!stripe) return res.status(501).json({ message: "Payments not configured" });

    try {
      const userId = getUserId(req);
      const user = await storage.getUser(userId);

      if (user?.stripeSubscriptionId) {
        const sub = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
        return res.json({
          subscriptionId: sub.id,
          clientSecret: sub.latest_invoice?.payment_intent?.client_secret,
        });
      }

      if (!user?.email) throw new Error("No user email on file");

      const customer = await stripe.customers.create({
        email: user.email,
        name:
          user.firstName && user.lastName
            ? `${user.firstName} ${user.lastName}`
            : user.email,
      });

      await storage.updateUserStripeInfo(userId, customer.id);

      const subscription = await stripe.subscriptions.create({
        customer: customer.id,
        items: [{ price: process.env.STRIPE_PRICE_ID || "price_placeholder" }],
        payment_behavior: "default_incomplete",
        expand: ["latest_invoice.payment_intent"],
      });

      await storage.updateUserStripeInfo(userId, customer.id, subscription.id);
      await storage.createSubscription({
        userId,
        stripeSubscriptionId: subscription.id,
        status: subscription.status,
        currentPeriodEnd: subscription.current_period_end
          ? new Date(subscription.current_period_end * 1000)
          : null,
      });

      res.json({
        subscriptionId: subscription.id,
        clientSecret: subscription.latest_invoice?.payment_intent?.client_secret,
      });
    } catch (error: any) {
      res.status(400).json({ error: { message: error.message } });
    }
  });

  // ── Stripe webhook ────────────────────────────────────────────────────────
  app.post("/api/webhooks/stripe", async (req, res) => {
    try {
      const event = req.body;
      if (
        event.type === "customer.subscription.updated" ||
        event.type === "customer.subscription.deleted"
      ) {
        const sub = event.data.object;
        await storage.updateSubscriptionStatus(sub.id, sub.status);
      }
      res.json({ received: true });
    } catch (error: any) {
      res.status(400).json({ message: "Webhook error: " + error.message });
    }
  });

  // ── Waitlist ──────────────────────────────────────────────────────────────
  const waitlistEmails = new Set<string>();

  app.post("/api/waitlist", async (req, res) => {
    try {
      const { email } = req.body;
      if (!email || typeof email !== "string") {
        return res.status(400).json({ message: "A valid email address is required." });
      }
      const normalized = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
        return res.status(400).json({ message: "Please enter a valid email address." });
      }
      if (waitlistEmails.has(normalized)) {
        return res.json({ success: true, message: "You're already on the list!" });
      }
      waitlistEmails.add(normalized);
      console.log(`[waitlist] New signup: ${normalized} (total: ${waitlistEmails.size})`);
      res.json({ success: true, message: "You're on the list! We'll be in touch soon." });
    } catch {
      res.status(500).json({ message: "Something went wrong. Please try again." });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
