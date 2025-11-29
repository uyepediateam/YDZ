import fs from 'fs';
import path from 'path';
import { MOCK_PRODUCTS, MOCK_USERS, MOCK_CHANNELS, MOCK_ORDERS, MOCK_AUDIT_LOGS, MOCK_EXPENSES, MOCK_WITHDRAWALS, MOCK_CURRENCY_RATES, MOCK_CUSTOMERS } from './mock-data';
import { User, Product, Order, Channel, AuditLog, Expense, Withdrawal, CurrencyRate, Customer } from '@/types';

const DB_FILE_PATH = path.join(process.cwd(), 'mock_db.json');

export interface MockSchema {
  users: User[];
  products: Product[];
  channels: Channel[];
  orders: Order[];
  auditLogs: AuditLog[];
  expenses: Expense[];
  withdrawals: Withdrawal[];
  currencyRates: CurrencyRate[];
  customers: Customer[];
}

const INITIAL_DATA: MockSchema = {
  users: MOCK_USERS,
  products: MOCK_PRODUCTS,
  channels: MOCK_CHANNELS,
  orders: MOCK_ORDERS,
  auditLogs: MOCK_AUDIT_LOGS,
  expenses: MOCK_EXPENSES,
  withdrawals: MOCK_WITHDRAWALS,
  currencyRates: MOCK_CURRENCY_RATES,
  customers: MOCK_CUSTOMERS
};

export class JsonDbManager {
  private static instance: JsonDbManager;

  private constructor() {
    this.ensureDbExists();
  }

  public static getInstance(): JsonDbManager {
    if (!JsonDbManager.instance) {
      JsonDbManager.instance = new JsonDbManager();
    }
    return JsonDbManager.instance;
  }

  private ensureDbExists() {
    if (!fs.existsSync(DB_FILE_PATH)) {
      this.write(INITIAL_DATA);
    } else {
        try {
             const data = JSON.parse(fs.readFileSync(DB_FILE_PATH, 'utf-8'));
             // Migrate
             if (!data.currencyRates) data.currencyRates = INITIAL_DATA.currencyRates;
             if (!data.customers) data.customers = INITIAL_DATA.customers;

             // Simple field migration loop for Products could go here if needed,
             // but strictly type changes might just need manual fix or reset.
             // For now we assume if file exists it might be old schema, so we patch new arrays.

             this.write(data);
        } catch (e) {
            console.error("Corrupt DB file, resetting...", e);
            this.write(INITIAL_DATA);
        }
    }
  }

  public read(): MockSchema {
    this.ensureDbExists();
    const data = fs.readFileSync(DB_FILE_PATH, 'utf-8');
    return JSON.parse(data);
  }

  public write(data: MockSchema): void {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
  }

  public update(updater: (data: MockSchema) => void): MockSchema {
    const data = this.read();
    updater(data);
    this.write(data);
    return data;
  }
}

export const dbManager = JsonDbManager.getInstance();
