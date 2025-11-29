import fs from 'fs';
import path from 'path';
import { MOCK_PRODUCTS, MOCK_USERS, MOCK_CHANNELS, MOCK_ORDERS, MOCK_AUDIT_LOGS } from './mock-data';
import { User, Product, Order, Channel, AuditLog } from '@/types';

const DB_FILE_PATH = path.join(process.cwd(), 'mock_db.json');

export interface MockSchema {
  users: User[];
  products: Product[];
  channels: Channel[];
  orders: Order[];
  auditLogs: AuditLog[];
}

const INITIAL_DATA: MockSchema = {
  users: MOCK_USERS,
  products: MOCK_PRODUCTS,
  channels: MOCK_CHANNELS,
  orders: MOCK_ORDERS,
  auditLogs: MOCK_AUDIT_LOGS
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
        // Simple validation or migration could go here
        try {
             JSON.parse(fs.readFileSync(DB_FILE_PATH, 'utf-8'));
        } catch (e) {
            console.error("Corrupt DB file, resetting...");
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
