import { dbManager } from '@/lib/db/json-db-manager';
import { User } from '@/types';

export class UserService {
  private static instance: UserService;

  private constructor() {}

  public static getInstance(): UserService {
    if (!UserService.instance) {
      UserService.instance = new UserService();
    }
    return UserService.instance;
  }

  async getAllUsers(): Promise<User[]> {
    return dbManager.read().users;
  }

  async getUserById(id: string): Promise<User | undefined> {
    return dbManager.read().users.find(u => u.id === id);
  }
}

export const userService = UserService.getInstance();
