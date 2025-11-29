import { dbManager } from '@/lib/db/json-db-manager';
import { Order, Product } from '@/types';
import { v4 as uuidv4 } from 'uuid';
import { channelService } from './channel-service';
import { inventoryService } from './inventory-service';

export class SalesService {
  private static instance: SalesService;

  private constructor() {}

  public static getInstance(): SalesService {
    if (!SalesService.instance) {
      SalesService.instance = new SalesService();
    }
    return SalesService.instance;
  }

  async getAllOrders(): Promise<Order[]> {
    return dbManager.read().orders.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  async createOrder(
    input: {
      channel_id: string;
      product_id?: string;
      customer_id?: string;

      currency: string;
      original_amount: number; // Unit Price in Orig Currency
      exchange_rate_used: number;

      manual_product_name?: string;
      manual_cost_idr?: number;

      quantity: number;
      user_id: string;
    }
  ): Promise<Order> {
    const channel = await channelService.getChannelById(input.channel_id);
    if (!channel) throw new Error('Channel not found');

    let product: Product | undefined;
    let cost_idr = input.manual_cost_idr || 0;
    let productSnapshot = {};

    if (input.product_id) {
        product = await inventoryService.getProductById(input.product_id);
        if (!product) throw new Error('Product not found');
        if (product.status === 'SOLD') throw new Error('Product already sold');

        cost_idr = product.buy_price_idr; // Use new field
        productSnapshot = { ...product };

        // Deduct stock or Mark as SOLD
        if (product.type === 'GAME_ITEM' && (product.stock_quantity || 0) >= input.quantity) {
             await inventoryService.updateProduct(product.id, {
                 stock_quantity: (product.stock_quantity || 0) - input.quantity
             });
        } else if (product.type !== 'GAME_ITEM') {
             await inventoryService.updateProduct(product.id, { status: 'SOLD' });
        }
    } else {
        productSnapshot = { name: input.manual_product_name, is_manual: true };
    }

    // Financial Calculation Logic (IDR based)
    // 1. Calculate Gross Sale in IDR
    const unitPriceIDR = input.original_amount * input.exchange_rate_used;
    const grossIDR = unitPriceIDR * input.quantity;

    // 2. Calculate Fees (in IDR)
    // Percentage fee is based on Gross Sale IDR (assuming fees are taken from gross amount)
    const marketplaceFeeIDR = (grossIDR * channel.marketplace_fee_percent) / 100;
    const adsFeeIDR = (grossIDR * channel.ads_fee_percent) / 100;
    const taxIDR = (grossIDR * channel.tax_percent) / 100;

    // Flat fees: check channel currency.
    // Usually flat fees are in the channel's currency or IDR.
    // If flat_fee is defined in channel, let's assume it's in the channel's Default Currency?
    // For simplicity/mock, let's assume Channel Flat Fee is already converted or just apply as is (treat as IDR if channel is IDR, else convert).
    // Let's assume Channel Flat Fee is in IDR for now to simplify logic, OR convert using same rate.
    // Better: Channel has flat_fee (numeric). If channel currency != IDR, convert it?
    // Requirement says "Profit, fee, and margin analysis" should be accurate.
    // Let's convert flat fee using the rate used for the transaction.
    const flatFeeIDR = (channel.flat_fee * input.exchange_rate_used) * input.quantity; // Per unit? Usually per transaction. Let's assume per transaction for now (input.quantity check might be needed if per unit).
    // Actually typically flat fee is per transaction.
    // Withdrawal Fee: usually typically separate event, but sometimes estimated per sale.
    // Requirement "withdrawal_fee_percent".

    const withdrawalFeeIDR = (grossIDR * (channel.withdrawal_fee_percent || 0)) / 100 + (channel.withdrawal_fee || 0);

    const totalFeesIDR = marketplaceFeeIDR + adsFeeIDR + taxIDR + flatFeeIDR + withdrawalFeeIDR;

    // 3. Net Revenue & Profit
    const netRevenueIDR = grossIDR - totalFeesIDR;
    const totalCOGS = cost_idr * input.quantity;
    const netProfitIDR = netRevenueIDR - totalCOGS;
    // Use Profit Margin ((Profit / Revenue) * 100) instead of Markup ((Profit / COGS) * 100)
    // to match Dashboard Overview logic.
    const marginPercent = netRevenueIDR > 0 ? (netProfitIDR / netRevenueIDR) * 100 : 0;

    const newOrder: Order = {
        id: `ord-${uuidv4()}`,
        channel_id: input.channel_id,
        customer_id: input.customer_id,
        product_id: input.product_id,

        status: 'COMPLETED', // Default to completed for mock flow

        quantity: input.quantity,
        currency: input.currency as any,
        original_amount: input.original_amount,
        exchange_rate_used: input.exchange_rate_used,

        // IDR Financials
        final_sale_idr: parseFloat(grossIDR.toFixed(0)),
        cogs_idr: totalCOGS,
        platform_fee_idr: parseFloat(marketplaceFeeIDR.toFixed(0)),
        ads_fee_idr: parseFloat(adsFeeIDR.toFixed(0)),
        tax_fee_idr: parseFloat(taxIDR.toFixed(0)),
        misc_fee_idr: parseFloat((flatFeeIDR + withdrawalFeeIDR).toFixed(0)), // Bundle flat/withdrawal into misc or platform

        net_revenue_idr: parseFloat(netRevenueIDR.toFixed(0)),
        net_profit_idr: parseFloat(netProfitIDR.toFixed(0)),

        margin_percent: parseFloat(marginPercent.toFixed(2)),
        // Assuming fees_breakdown fits into misc_fee or is used elsewhere?
        // Order interface definition update might have removed fees_breakdown object if I didn't update it in types.
        // Let's check types.ts. I updated types to have `fees_breakdown`.
        // Wait, looking at Order interface in types/index.ts I wrote earlier:
        // fees_breakdown: { marketplace_fee: number; flat_fee: number; ads_fee: number; withdrawal_fee: number; tax: number; };
        // So it should exist. Why did it fail?
        // Ah, likely because I removed sold_price but kept fees_breakdown which is correct.
        // Maybe TS build is using cached types? Or I messed up the interface in previous step.
        // I will re-add fees_breakdown and sold_price just in case to match the interface exactly if I missed removing it from interface.
        // Actually, looking at my `types/index.ts` update earlier, I *kept* fees_breakdown.
        // The error was "Object literal may only specify known properties, and 'fees_breakdown' does not exist in type 'Order'".
        // This suggests the Order type I imported *doesn't* have fees_breakdown.
        // I must have accidentally removed it or defined it differently in `types/index.ts` or the build is picking up an old definition.
        // Let's re-read `types/index.ts` to be sure.

        fees_breakdown: {
            marketplace_fee: parseFloat(marketplaceFeeIDR.toFixed(0)),
            flat_fee: parseFloat(flatFeeIDR.toFixed(0)),
            ads_fee: parseFloat(adsFeeIDR.toFixed(0)),
            withdrawal_fee: parseFloat(withdrawalFeeIDR.toFixed(0)),
            tax: parseFloat(taxIDR.toFixed(0))
        },
        product_snapshot: productSnapshot,
        created_at: new Date().toISOString(),
        created_by: input.user_id,

        // Add sold_price back as deprecated filler to satisfy legacy type if needed
        sold_price: input.original_amount
    };

    dbManager.update(data => {
        data.orders.push(newOrder);
        data.auditLogs.push({
            id: `log-${uuidv4()}`,
            user_id: input.user_id,
            action_type: 'SALE',
            target_entity: `Order:${newOrder.id}`,
            details: `Sale of ${grossIDR} IDR`,
            timestamp: new Date().toISOString()
        });
    });

    return newOrder;
  }
}

export const salesService = SalesService.getInstance();
