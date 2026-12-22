export type UserRole = 'super_admin' | 'tenant_owner' | 'employee';

export interface Tenant {
  id: string;
  name: string;
  businessType: string;
  ownerName: string;
  ownerEmail: string;
  language: string;
  currency: string;
  deliveryCharge: number;
  deliveryAreas: string;
  officeHours: string;
  policies: string;
  faqs: string;
  createdAt: string;
}

export interface User {
  id: string;
  tenantId: string | null; // null for super_admin
  email: string;
  name: string;
  role: UserRole;
  status: 'active' | 'suspended';
}

export interface Product {
  id: string;
  tenantId: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  description: string;
  imageUrl: string;
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  tenantId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  status: OrderStatus;
  items: OrderItem[];
  notes: string;
  totalAmount: number;
  createdAt: string;
  emailSent: boolean;
  trackingNumber?: string;
}

export interface Customer {
  id: string;
  tenantId: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  totalSpent: number;
  ordersCount: number;
  createdAt: string;
}

export interface Message {
  id: string;
  sender: 'customer' | 'bot' | 'agent';
  text: string;
  createdAt: string;
  isJson?: boolean;
}

export interface Conversation {
  id: string;
  tenantId: string;
  customerName: string;
  customerPhone: string;
  lastMessage: string;
  lastMessageAt: string;
  unread: boolean;
  messages: Message[];
}

export interface BotConfig {
  tenantId: string;
  enabled: boolean;
  mode: 'auto' | 'hybrid' | 'manual';
  tone: string;
  brandPersonality: string;
}

export interface SMTPConfig {
  tenantId: string;
  host: string;
  port: number;
  secure: boolean;
  user: string;
  senderName: string;
  status: 'verified' | 'unverified';
}

export interface FacebookConfig {
  tenantId: string;
  pageName: string;
  pageId: string;
  accessToken: string;
  webhookVerified: boolean;
}

export interface APIUsageLog {
  id: string;
  tenantId: string | null;
  type: 'gemini' | 'smtp' | 'facebook_webhook';
  timestamp: string;
  status: 'success' | 'failed';
  details: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  timestamp: string;
  details: string;
}
