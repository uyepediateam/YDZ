import { dbManager } from '@/lib/db/json-db-manager';
import { Customer } from '@/types';
import { v4 as uuidv4 } from 'uuid';

export class CustomerService {
  private static instance: CustomerService;

  private constructor() {}

  public static getInstance(): CustomerService {
    if (!CustomerService.instance) {
      CustomerService.instance = new CustomerService();
    }
    return CustomerService.instance;
  }

  async getAllCustomers(): Promise<Customer[]> {
    return dbManager.read().customers.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  async getCustomerById(id: string): Promise<Customer | undefined> {
    return dbManager.read().customers.find(c => c.id === id);
  }

  async createCustomer(data: Omit<Customer, 'id' | 'created_at'>): Promise<Customer> {
    const newCustomer: Customer = {
      ...data,
      id: `cust-${uuidv4()}`,
      created_at: new Date().toISOString()
    };

    dbManager.update(db => {
      db.customers.push(newCustomer);
    });

    return newCustomer;
  }

  async updateCustomer(id: string, updates: Partial<Customer>): Promise<Customer | null> {
      let updated: Customer | null = null;
      dbManager.update(db => {
          const idx = db.customers.findIndex(c => c.id === id);
          if (idx !== -1) {
              db.customers[idx] = { ...db.customers[idx], ...updates };
              updated = db.customers[idx];
          }
      });
      return updated;
  }
}

export const customerService = CustomerService.getInstance();
