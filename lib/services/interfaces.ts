import { User, Product, Order, Channel, AuditLog } from '@/types';

export interface IAuthService {
  login(email: string, password: string): Promise<User | null>;
  getUser(userId: string): Promise<User | null>;
  verifyPassword(userId: string, password: string): Promise<boolean>;
}

export interface IInventoryService {
  getProducts(filters?: any): Promise<Product[]>;
  getProduct(id: string): Promise<Product | null>;
  createProduct(product: Partial<Product>): Promise<Product>;
  updateProduct(id: string, updates: Partial<Product>): Promise<Product>;
  deleteProduct(id: string): Promise<boolean>;
}

export interface IOrderService {
  createOrder(order: Partial<Order>): Promise<Order>;
  getOrders(filters?: any): Promise<Order[]>;
}

export interface IChannelService {
  getChannels(): Promise<Channel[]>;
  updateChannel(id: string, updates: Partial<Channel>): Promise<Channel>;
}

export interface IAuditService {
  logAction(log: Partial<AuditLog>): Promise<void>;
  getLogs(): Promise<AuditLog[]>;
}
