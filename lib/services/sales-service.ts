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
      product_id?: string; // Optional if manual
      sold_price: number;
      customer_name?: string;
      manual_product_name?: string; // If manual
      manual_cost?: number; // If manual
      quantity: number;
      user_id: string;
    }
  ): Promise<Order> {
    const channel = await channelService.getChannelById(input.channel_id);
    if (!channel) throw new Error('Channel not found');

    let product: Product | undefined;
    let cost = input.manual_cost || 0;
    let productSnapshot = {};

    if (input.product_id) {
        product = await inventoryService.getProductById(input.product_id);
        if (!product) throw new Error('Product not found');
        if (product.status === 'SOLD') throw new Error('Product already sold');

        cost = product.modal_price;
        productSnapshot = { ...product }; // Snapshot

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

    // Calculation Logic
    const gross = input.sold_price * input.quantity;

    const marketplaceFee = (gross * channel.marketplace_fee_percent) / 100;
    const adsFee = (gross * channel.ads_fee_percent) / 100;
    const tax = (gross * channel.tax_percent) / 100;
    // Flat fee applies once per transaction usually, or per unit? Assuming per transaction here unless specified.
    // "Flat fee" in channels usually per item sold or per transaction. Assuming per transaction for now.
    const flatFee = channel.flat_fee;
    const withdrawalFee = channel.withdrawal_fee;

    const totalFees = marketplaceFee + adsFee + tax + flatFee + withdrawalFee;
    const netRevenue = gross - totalFees;
    const profit = netRevenue - (cost * input.quantity);
    const marginPercent = cost > 0 ? (profit / (cost * input.quantity)) * 100 : 100;

    const newOrder: Order = {
        id: `ord-${uuidv4()}`,
        channel_id: input.channel_id,
        product_id: input.product_id,
        customer_name: input.customer_name,
        quantity: input.quantity,
        sold_price: input.sold_price,
        net_revenue: parseFloat(netRevenue.toFixed(2)),
        profit: parseFloat(profit.toFixed(2)),
        margin_percent: parseFloat(marginPercent.toFixed(2)),
        fees_breakdown: {
            marketplace_fee: parseFloat(marketplaceFee.toFixed(2)),
            flat_fee: parseFloat(flatFee.toFixed(2)),
            ads_fee: parseFloat(adsFee.toFixed(2)),
            withdrawal_fee: parseFloat(withdrawalFee.toFixed(2)),
            tax: parseFloat(tax.toFixed(2))
        },
        product_snapshot: productSnapshot,
        created_at: new Date().toISOString(),
        created_by: input.user_id
    };

    dbManager.update(data => {
        data.orders.push(newOrder);
        // Log
        data.auditLogs.push({
            id: `log-${uuidv4()}`,
            user_id: input.user_id,
            action_type: 'SALE',
            target_entity: `Order:${newOrder.id}`,
            timestamp: new Date().toISOString()
        });
    });

    return newOrder;
  }
}

export const salesService = SalesService.getInstance();
