import {
  users,
  hingeData,
  subscriptions,
  type User,
  type UpsertUser,
  type HingeData,
  type InsertHingeData,
  type Subscription,
  type InsertSubscription,
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Additional user operations
  getUserByEmail(email: string): Promise<User | undefined>;
  updateUserPremiumStatus(id: string, isPremium: boolean): Promise<User>;
  updateUserStripeInfo(id: string, customerId: string, subscriptionId?: string): Promise<User>;
  
  // Hinge data operations
  getHingeData(userId: string): Promise<HingeData | undefined>;
  saveHingeData(data: InsertHingeData & { userId: string }): Promise<HingeData>;
  
  // Subscription operations
  getSubscription(userId: string): Promise<Subscription | undefined>;
  createSubscription(subscription: InsertSubscription & { userId: string }): Promise<Subscription>;
  updateSubscriptionStatus(stripeSubscriptionId: string, status: string): Promise<Subscription | undefined>;
}

// Temporary in-memory storage to fix authentication
export class MemoryStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private hingeDataStore: Map<string, HingeData> = new Map();
  private subscriptionsStore: Map<string, Subscription> = new Map();

  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const user: User = {
      id: userData.id,
      email: userData.email || null,
      firstName: userData.firstName || null,
      lastName: userData.lastName || null,
      profileImageUrl: userData.profileImageUrl || null,
      isPremium: false,
      stripeCustomerId: null,
      stripeSubscriptionId: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(userData.id, user);
    return user;
  }

  // Additional user operations
  async getUserByEmail(email: string): Promise<User | undefined> {
    for (const user of this.users.values()) {
      if (user.email === email) return user;
    }
    return undefined;
  }

  async updateUserPremiumStatus(id: string, isPremium: boolean): Promise<User> {
    const user = this.users.get(id);
    if (!user) throw new Error('User not found');
    user.isPremium = isPremium;
    user.updatedAt = new Date();
    this.users.set(id, user);
    return user;
  }

  async updateUserStripeInfo(id: string, customerId: string, subscriptionId?: string): Promise<User> {
    const user = this.users.get(id);
    if (!user) throw new Error('User not found');
    user.stripeCustomerId = customerId;
    user.stripeSubscriptionId = subscriptionId || null;
    user.updatedAt = new Date();
    this.users.set(id, user);
    return user;
  }

  // Hinge data operations
  async getHingeData(userId: string): Promise<HingeData | undefined> {
    return this.hingeDataStore.get(userId);
  }

  async saveHingeData(data: InsertHingeData & { userId: string }): Promise<HingeData> {
    const hingeData: HingeData = {
      id: Date.now(),
      userId: data.userId,
      rawData: data.rawData,
      processedAt: new Date(),
      createdAt: new Date(),
    };
    this.hingeDataStore.set(data.userId, hingeData);
    return hingeData;
  }

  // Subscription operations
  async getSubscription(userId: string): Promise<Subscription | undefined> {
    return this.subscriptionsStore.get(userId);
  }

  async createSubscription(subscription: InsertSubscription & { userId: string }): Promise<Subscription> {
    const sub: Subscription = {
      id: Date.now(),
      userId: subscription.userId,
      stripeSubscriptionId: subscription.stripeSubscriptionId,
      stripePriceId: subscription.stripePriceId,
      status: subscription.status,
      currentPeriodEnd: subscription.currentPeriodEnd,
      createdAt: new Date(),
    };
    this.subscriptionsStore.set(subscription.userId, sub);
    return sub;
  }

  async updateSubscriptionStatus(stripeSubscriptionId: string, status: string): Promise<Subscription | undefined> {
    for (const subscription of this.subscriptionsStore.values()) {
      if (subscription.stripeSubscriptionId === stripeSubscriptionId) {
        subscription.status = status;
        this.subscriptionsStore.set(subscription.userId, subscription);
        return subscription;
      }
    }
    return undefined;
  }
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Additional user operations
  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async updateUserPremiumStatus(id: string, isPremium: boolean): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ isPremium, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async updateUserStripeInfo(id: string, customerId: string, subscriptionId?: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        stripeCustomerId: customerId, 
        stripeSubscriptionId: subscriptionId,
        updatedAt: new Date()
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Hinge data operations
  async getHingeData(userId: string): Promise<HingeData | undefined> {
    const [data] = await db.select().from(hingeData).where(eq(hingeData.userId, userId));
    return data;
  }

  async saveHingeData(data: InsertHingeData & { userId: string }): Promise<HingeData> {
    const [savedData] = await db
      .insert(hingeData)
      .values(data)
      .returning();
    return savedData;
  }

  // Subscription operations
  async getSubscription(userId: string): Promise<Subscription | undefined> {
    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId));
    return subscription;
  }

  async createSubscription(subscription: InsertSubscription & { userId: string }): Promise<Subscription> {
    const [newSubscription] = await db
      .insert(subscriptions)
      .values(subscription)
      .returning();
    return newSubscription;
  }

  async updateSubscriptionStatus(stripeSubscriptionId: string, status: string): Promise<Subscription | undefined> {
    const [subscription] = await db
      .update(subscriptions)
      .set({ status })
      .where(eq(subscriptions.stripeSubscriptionId, stripeSubscriptionId))
      .returning();
    return subscription;
  }
}

// Use memory storage temporarily to fix authentication issues
export const storage = new MemoryStorage();