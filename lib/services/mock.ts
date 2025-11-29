import { IAuthService, IInventoryService, IOrderService, IChannelService, IAuditService } from './interfaces';
import { User, Product, Order, Channel, AuditLog } from '@/types';

// Mock Implementation will be populated later
// This ensures we have the structure ready
export class MockAuthService implements IAuthService {
  async login(email: string, password: string): Promise<User | null> { throw new Error('Not Implemented'); }
  async getUser(userId: string): Promise<User | null> { throw new Error('Not Implemented'); }
  async verifyPassword(userId: string, password: string): Promise<boolean> { throw new Error('Not Implemented'); }
}
// Other mock classes will follow in later steps
