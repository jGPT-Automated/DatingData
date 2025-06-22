import type { Express } from "express";
import { createServer, type Server } from "http";
import Stripe from "stripe";
import { storage } from "./storage";
import { insertHingeDataSchema } from "@shared/schema";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { analyzeUserData } from "./gemini";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16",
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Get current user and subscription status
  app.get("/api/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const subscription = await storage.getSubscription(userId);
      
      res.json({
        ...user,
        subscription: subscription || null,
        isPremium: user?.isPremium || (subscription?.status === 'active')
      });
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching user: " + error.message });
    }
  });

  // Upload and process Hinge data
  app.post("/api/upload-hinge-data", isAuthenticated, async (req: any, res) => {
    try {
      const { rawData } = req.body;
      const userId = req.user.claims.sub;
      
      if (!rawData) {
        return res.status(400).json({ message: "Raw data is required" });
      }

      // Validate JSON format
      try {
        JSON.parse(JSON.stringify(rawData));
      } catch (e) {
        return res.status(400).json({ message: "Invalid JSON format" });
      }

      const hingeData = await storage.saveHingeData({
        userId: userId,
        rawData: JSON.stringify(rawData)
      });

      res.json({ success: true, dataId: hingeData.id });
    } catch (error: any) {
      res.status(500).json({ message: "Error uploading data: " + error.message });
    }
  });

  // Get processed Hinge data
  app.get("/api/hinge-data", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const hingeData = await storage.getHingeData(userId);
      
      if (!hingeData) {
        return res.status(404).json({ message: "No Hinge data found" });
      }

      res.json({
        id: hingeData.id,
        rawData: JSON.parse(hingeData.rawData),
        processedAt: hingeData.processedAt
      });
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching data: " + error.message });
    }
  });

  // Create or get subscription
  app.post('/api/get-or-create-subscription', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (user?.stripeSubscriptionId) {
        const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);

        res.json({
          subscriptionId: subscription.id,
          clientSecret: subscription.latest_invoice?.payment_intent?.client_secret,
        });
        return;
      }
      
      if (!user?.email) {
        throw new Error('No user email on file');
      }

      const customer = await stripe.customers.create({
        email: user.email,
        name: user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.email,
      });

      await storage.updateUserStripeInfo(userId, customer.id);

      const subscription = await stripe.subscriptions.create({
        customer: customer.id,
        items: [{
          price: process.env.STRIPE_PRICE_ID || 'price_1234567890', // fallback for demo
        }],
        payment_behavior: 'default_incomplete',
        expand: ['latest_invoice.payment_intent'],
      });

      await storage.updateUserStripeInfo(userId, customer.id, subscription.id);
      await storage.createSubscription({
        userId: userId,
        stripeSubscriptionId: subscription.id,
        status: subscription.status,
        currentPeriodEnd: subscription.current_period_end ? new Date(subscription.current_period_end * 1000) : null
      });
  
      res.json({
        subscriptionId: subscription.id,
        clientSecret: subscription.latest_invoice?.payment_intent?.client_secret,
      });
    } catch (error: any) {
      return res.status(400).json({ error: { message: error.message } });
    }
  });

  // AI Chat endpoint
  app.post('/api/ai-chat', isAuthenticated, async (req: any, res) => {
    try {
      const { message } = req.body;
      const userId = req.user.claims.sub;
      
      if (!message) {
        return res.status(400).json({ message: "Message is required" });
      }

      // Get user's processed data for context
      const hingeData = await storage.getHingeData(userId);
      if (!hingeData) {
        return res.status(404).json({ message: "Please upload your Hinge data first" });
      }

      // This would normally process the data, but for now we'll pass basic stats
      const userData = {
        totalMatches: 100, // These would come from processed data
        totalConversations: 50,
        successRate: 75,
        avgMessages: 8.5,
        youLikedFirst: 30,
        theyLikedFirst: 20
      };

      const aiResponse = await analyzeUserData(userData, message);
      res.json({ response: aiResponse });
    } catch (error: any) {
      res.status(500).json({ message: "AI analysis failed: " + error.message });
    }
  });

  // Stripe webhook handler
  app.post('/api/webhooks/stripe', async (req, res) => {
    try {
      const event = req.body;
      
      switch (event.type) {
        case 'customer.subscription.updated':
        case 'customer.subscription.deleted':
          const subscription = event.data.object;
          await storage.updateSubscriptionStatus(subscription.id, subscription.status);
          break;
        default:
          console.log(`Unhandled event type ${event.type}`);
      }

      res.json({ received: true });
    } catch (error: any) {
      res.status(400).json({ message: "Webhook error: " + error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}