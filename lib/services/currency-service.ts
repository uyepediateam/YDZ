import { dbManager } from '@/lib/db/json-db-manager';
import { CurrencyCode, CurrencyRate } from '@/types';
import { v4 as uuidv4 } from 'uuid';

export class CurrencyService {
  private static instance: CurrencyService;

  private constructor() {}

  public static getInstance(): CurrencyService {
    if (!CurrencyService.instance) {
      CurrencyService.instance = new CurrencyService();
    }
    return CurrencyService.instance;
  }

  async getRates(): Promise<CurrencyRate[]> {
    return dbManager.read().currencyRates;
  }

  async getRate(code: CurrencyCode): Promise<number> {
    const rates = dbManager.read().currencyRates;
    const rate = rates.find(r => r.code === code);
    return rate ? rate.rate_to_idr : 0;
  }

  async updateRate(code: CurrencyCode, newRate: number, userId: string): Promise<CurrencyRate> {
    let updated: CurrencyRate | null = null;

    dbManager.update(db => {
      const index = db.currencyRates.findIndex(r => r.code === code);
      if (index !== -1) {
        db.currencyRates[index] = {
          ...db.currencyRates[index],
          rate_to_idr: newRate,
          updated_by: userId,
          updated_at: new Date().toISOString()
        };
        updated = db.currencyRates[index];

        // Audit
        db.auditLogs.push({
            id: `log-${uuidv4()}`,
            user_id: userId,
            action_type: 'SETTINGS',
            target_entity: `Currency:${code}`,
            details: `Updated rate to ${newRate}`,
            timestamp: new Date().toISOString()
        });
      } else {
          // Create if not exists (though usually we stick to a fixed list, let's allow creating)
          const newEntry: CurrencyRate = {
              code,
              rate_to_idr: newRate,
              updated_by: userId,
              updated_at: new Date().toISOString()
          };
          db.currencyRates.push(newEntry);
          updated = newEntry;
      }
    });

    if (!updated) throw new Error('Failed to update rate');
    return updated;
  }

  convert(amount: number, from: CurrencyCode, manualRate?: number): number {
      if (from === 'IDR') return amount;
      if (manualRate) return amount * manualRate;

      const rates = dbManager.read().currencyRates;
      const rate = rates.find(r => r.code === from);
      if (!rate) return 0; // Or throw error

      return amount * rate.rate_to_idr;
  }
}

export const currencyService = CurrencyService.getInstance();
