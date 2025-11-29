// Placeholder for Supabase implementation
import { IAuthService } from './interfaces';
import { User } from '@/types';

export class SupabaseAuthService implements IAuthService {
  async login(email: string, password: string): Promise<User | null> { throw new Error('Not Implemented'); }
  async getUser(userId: string): Promise<User | null> { throw new Error('Not Implemented'); }
  async verifyPassword(userId: string, password: string): Promise<boolean> { throw new Error('Not Implemented'); }
}
