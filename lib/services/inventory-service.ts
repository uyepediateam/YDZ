import { dbManager } from '@/lib/db/json-db-manager';
import { Product, ProductType } from '@/types';
import { v4 as uuidv4 } from 'uuid';

export class InventoryService {
  private static instance: InventoryService;

  private constructor() {}

  public static getInstance(): InventoryService {
    if (!InventoryService.instance) {
      InventoryService.instance = new InventoryService();
    }
    return InventoryService.instance;
  }

  async getAllProducts(): Promise<Product[]> {
    return dbManager.read().products;
  }

  async getProductsByType(type: ProductType): Promise<Product[]> {
    return dbManager.read().products.filter(p => p.type === type);
  }

  async getProductById(id: string): Promise<Product | undefined> {
    return dbManager.read().products.find(p => p.id === id);
  }

  async createProduct(productData: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<Product> {
    const newProduct: Product = {
      ...productData,
      id: `prod-${uuidv4()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      status: 'READY'
    };

    dbManager.update(data => {
      data.products.push(newProduct);
      // Log Action
      data.auditLogs.push({
        id: `log-${uuidv4()}`,
        user_id: 'SYSTEM', // Context would need to be passed
        action_type: 'CREATE',
        target_entity: `Product:${newProduct.id}`,
        timestamp: new Date().toISOString()
      });
    });

    return newProduct;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | null> {
    let updatedProduct: Product | null = null;

    dbManager.update(data => {
      const index = data.products.findIndex(p => p.id === id);
      if (index !== -1) {
        data.products[index] = {
          ...data.products[index],
          ...updates,
          updated_at: new Date().toISOString()
        };
        updatedProduct = data.products[index];

        // Log Action
        data.auditLogs.push({
            id: `log-${uuidv4()}`,
            user_id: 'SYSTEM',
            action_type: 'UPDATE',
            target_entity: `Product:${id}`,
            timestamp: new Date().toISOString()
          });
      }
    });

    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<boolean> {
    let deleted = false;
    dbManager.update(data => {
      const initialLength = data.products.length;
      data.products = data.products.filter(p => p.id !== id);
      if (data.products.length < initialLength) {
          deleted = true;
          // Log Action
          data.auditLogs.push({
            id: `log-${uuidv4()}`,
            user_id: 'SYSTEM',
            action_type: 'DELETE',
            target_entity: `Product:${id}`,
            timestamp: new Date().toISOString()
          });
      }
    });
    return deleted;
  }
}

export const inventoryService = InventoryService.getInstance();
