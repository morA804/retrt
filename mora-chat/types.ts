export enum UserRole {
  USER = 'user',
  ADMIN = 'admin'
}

export enum PlanType {
  FREE = 'free',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  YEARLY = 'yearly'
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  credits: number;
  plan: PlanType;
  planStatus: 'active' | 'pending' | 'rejected';
  pendingPlan?: PlanType; // New field to track the plan they applied for
  country: string;
  referralCode: string;
  gender: 'male' | 'female';
  avatar: string; 
  createdAt: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  liked?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
}

export interface PlanDetails {
  id: PlanType;
  name: string;
  priceUSD: number;
  priceEGP: number;
  credits: number;
  sites: number;
  chatCost: number;
  features: string[];
  style: string;
}

export interface PaymentRequest {
  id: string;
  userId: string;
  username: string;
  plan: PlanType;
  amount: number;
  currency: string;
  status: 'pending' | 'approved' | 'rejected';
  date: string;
}