import { users, hingeData, subscriptions, type User, type InsertUser, type HingeData, type InsertHingeData, type Subscription, type InsertSubscription } from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserPremiumStatus(id: number, isPremium: boolean): Promise<User>;
  updateUserStripeInfo(id: number, customerId: string, subscriptionId?: string): Promise<User>;
  
  getHingeData(userId: number): Promise<HingeData | undefined>;
  saveHingeData(data: InsertHingeData & { userId: number }): Promise<HingeData>;
  
  getSubscription(userId: number): Promise<Subscription | undefined>;
  createSubscription(subscription: InsertSubscription & { userId: number }): Promise<Subscription>;
  updateSubscriptionStatus(stripeSubscriptionId: string, status: string): Promise<Subscription | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private hingeData: Map<number, HingeData>;
  private subscriptions: Map<number, Subscription[]>;
  currentUserId: number;
  currentHingeDataId: number;
  currentSubscriptionId: number;

  constructor() {
    this.users = new Map();
    this.hingeData = new Map();
    this.subscriptions = new Map();
    this.currentUserId = 1;
    this.currentHingeDataId = 1;
    this.currentSubscriptionId = 1;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { 
      ...insertUser, 
      id, 
      isPremium: false,
      stripeCustomerId: null,
      stripeSubscriptionId: null,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async updateUserPremiumStatus(id: number, isPremium: boolean): Promise<User> {
    const user = this.users.get(id);
    if (!user) throw new Error('User not found');
    
    const updatedUser = { ...user, isPremium };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async updateUserStripeInfo(id: number, customerId: string, subscriptionId?: string): Promise<User> {
    const user = this.users.get(id);
    if (!user) throw new Error('User not found');
    
    const updatedUser = { 
      ...user, 
      stripeCustomerId: customerId,
      stripeSubscriptionId: subscriptionId || user.stripeSubscriptionId
    };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getHingeData(userId: number): Promise<HingeData | undefined> {
    return this.hingeData.get(userId);
  }

  async saveHingeData(data: InsertHingeData & { userId: number }): Promise<HingeData> {
    const id = this.currentHingeDataId++;
    const hingeDataEntry: HingeData = {
      id,
      userId: data.userId,
      rawData: data.rawData,
      processedAt: new Date()
    };
    this.hingeData.set(data.userId, hingeDataEntry);
    return hingeDataEntry;
  }

  async getSubscription(userId: number): Promise<Subscription | undefined> {
    const userSubscriptions = this.subscriptions.get(userId) || [];
    return userSubscriptions.find(sub => sub.status === 'active');
  }

  async createSubscription(subscription: InsertSubscription & { userId: number }): Promise<Subscription> {
    const id = this.currentSubscriptionId++;
    const sub: Subscription = {
      id,
      userId: subscription.userId,
      stripeSubscriptionId: subscription.stripeSubscriptionId,
      status: subscription.status,
      currentPeriodEnd: subscription.currentPeriodEnd,
      createdAt: new Date()
    };
    
    const userSubs = this.subscriptions.get(subscription.userId) || [];
    userSubs.push(sub);
    this.subscriptions.set(subscription.userId, userSubs);
    return sub;
  }

  async updateSubscriptionStatus(stripeSubscriptionId: string, status: string): Promise<Subscription | undefined> {
    for (const [userId, subs] of this.subscriptions.entries()) {
      const sub = subs.find(s => s.stripeSubscriptionId === stripeSubscriptionId);
      if (sub) {
        sub.status = status;
        return sub;
      }
    }
    return undefined;
  }
}

export const storage = new MemStorage();
