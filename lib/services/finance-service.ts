import { dbManager } from '@/lib/db/json-db-manager';
import { Expense, Withdrawal } from '@/types';
import { v4 as uuidv4 } from 'uuid';

export class FinanceService {
  private static instance: FinanceService;

  private constructor() {}

  public static getInstance(): FinanceService {
    if (!FinanceService.instance) {
      FinanceService.instance = new FinanceService();
    }
    return FinanceService.instance;
  }

  // --- Expenses ---

  async getAllExpenses(): Promise<Expense[]> {
    return dbManager.read().expenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async createExpense(data: Omit<Expense, 'id' | 'created_at'>): Promise<Expense> {
    const newExpense: Expense = {
      ...data,
      id: `exp-${uuidv4()}`,
      created_at: new Date().toISOString()
    };

    dbManager.update(db => {
      db.expenses.push(newExpense);
      db.auditLogs.push({
          id: `log-${uuidv4()}`,
          user_id: data.created_by,
          action_type: 'EXPENSE',
          target_entity: `Expense:${newExpense.title}`,
          details: `${data.currency} ${data.amount_original} -> IDR ${data.amount_idr}`,
          timestamp: new Date().toISOString()
      });
    });

    return newExpense;
  }

  async deleteExpense(id: string, userId: string): Promise<void> {
    dbManager.update(db => {
      db.expenses = db.expenses.filter(e => e.id !== id);
       db.auditLogs.push({
          id: `log-${uuidv4()}`,
          user_id: userId,
          action_type: 'DELETE',
          target_entity: `Expense:${id}`,
          timestamp: new Date().toISOString()
      });
    });
  }

  // --- Withdrawals ---

  async getAllWithdrawals(): Promise<Withdrawal[]> {
      return dbManager.read().withdrawals.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async createWithdrawal(data: Omit<Withdrawal, 'id' | 'created_at'>): Promise<Withdrawal> {
      const newWithdrawal: Withdrawal = {
          ...data,
          id: `wd-${uuidv4()}`,
          created_at: new Date().toISOString()
      };

      dbManager.update(db => {
          db.withdrawals.push(newWithdrawal);
           db.auditLogs.push({
            id: `log-${uuidv4()}`,
            user_id: data.created_by,
            action_type: 'WITHDRAWAL',
            target_entity: `Channel:${data.channel_id}`,
            details: `Withdrew ${data.amount_original} ${data.currency} -> IDR ${data.amount_idr}`,
            timestamp: new Date().toISOString()
        });
      });

      return newWithdrawal;
  }

  // --- Analytics ---

  async getFinancialStats() {
      const db = dbManager.read();

      // Calculate Revenue & Profit in IDR
      // Use new fields: final_sale_idr, net_profit_idr, etc.

      const totalRevenue = db.orders.reduce((sum, o) => sum + o.final_sale_idr, 0);
      const totalNetRevenue = db.orders.reduce((sum, o) => sum + o.net_revenue_idr, 0);
      const totalProfit = db.orders.reduce((sum, o) => sum + o.net_profit_idr, 0);

      // Expenses in IDR
      const totalExpenses = db.expenses.reduce((sum, e) => sum + e.amount_idr, 0);

      // Net Profit after Expenses (Operating Profit)
      const netProfitAfterOpex = totalProfit - totalExpenses;

      // Channel Balances
      // Logic: For each channel, sum(Net Revenue of Orders) - sum(Withdrawals)
      const channelBalances: Record<string, { name: string, balance: number, pending: number }> = {};

      // Initialize
      db.channels.forEach(ch => {
          channelBalances[ch.id] = { name: ch.name, balance: 0, pending: 0 };
      });

      // Add Sales Revenue
      db.orders.forEach(o => {
          if (channelBalances[o.channel_id]) {
              channelBalances[o.channel_id].balance += o.net_revenue_idr;
          }
      });

      // Subtract Withdrawals (using amount_idr if we track IDR balance, or we need to track currency balance?
      // Requirement says "reporting finances primarily in IDR".
      // If a channel is USD, its balance is USD.
      // Complexity: "Pending in Channels".
      // Let's simplify: Channel Balance report in IDR equivalent.
      db.withdrawals.forEach(w => {
           if (channelBalances[w.channel_id]) {
               // We assume withdrawal reduces the IDR value held (conceptually)
               // Or we track original currency balance.
               // For "Financial Dashboard", we report in IDR.
               channelBalances[w.channel_id].balance -= w.amount_idr;
           }
      });

      const totalCashOnHand = db.withdrawals.reduce((sum, w) => sum + w.amount_idr, 0) - totalExpenses;
      const totalPendingInChannels = Object.values(channelBalances).reduce((sum, c) => sum + c.balance, 0);

      return {
          totalRevenue,
          totalNetRevenue,
          totalProfit, // Gross Profit (before OPEX)
          totalExpenses,
          netProfitAfterOpex,
          totalCashOnHand,
          totalPendingInChannels,
          channelBalances
      };
  }

  async getCashFlowData() {
     // Return data suitable for a chart (e.g. by month)
     // Implementation simplified for mock: Group by Day
     const db = dbManager.read();
     const map = new Map<string, { income: number, expense: number }>();

     // Process Orders (Income = Net Revenue IDR)
     db.orders.forEach(o => {
         const date = o.created_at.split('T')[0];
         if (!map.has(date)) map.set(date, { income: 0, expense: 0 });

         const entry = map.get(date)!;
         entry.income += o.net_revenue_idr;
     });

     // Process Expenses (IDR)
     db.expenses.forEach(e => {
         const date = e.date.split('T')[0];
         if (!map.has(date)) map.set(date, { income: 0, expense: 0 });
         const entry = map.get(date)!;
         entry.expense += e.amount_idr;
     });

     return Array.from(map.entries()).map(([date, val]) => ({
         date,
         ...val
     })).sort((a, b) => a.date.localeCompare(b.date));
  }
}

export const financeService = FinanceService.getInstance();
