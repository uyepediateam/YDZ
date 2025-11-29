'use server';

import { salesService } from '@/lib/services/sales-service';

export async function getOrderById(id: string) {
    const orders = await salesService.getAllOrders();
    return orders.find(o => o.id === id);
}
