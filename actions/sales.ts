'use server';

import { salesService } from '@/lib/services/sales-service';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { CurrencyCode } from '@/types';

export async function getOrders() {
    return salesService.getAllOrders();
}

export async function recordSale(formData: FormData) {
    const channel_id = formData.get('channel_id') as string;

    // Currency & Amounts
    const currency = formData.get('currency') as CurrencyCode;
    const original_amount = parseFloat(formData.get('original_amount') as string) || 0; // Unit Price in Orig Currency
    const exchange_rate_used = parseFloat(formData.get('exchange_rate_used') as string) || 1;
    const quantity = parseInt(formData.get('quantity') as string) || 1;

    const sale_type = formData.get('sale_type') as string;
    const customer_id = formData.get('customer_id') as string;

    const cookieStore = await cookies();
    const session = cookieStore.get('ydcd_session');
    let user_id = 'user-admin-1';
    if (session) {
        user_id = JSON.parse(session.value).user.id;
    }

    const input: {
        channel_id: string;
        quantity: number;
        currency: string;
        original_amount: number;
        exchange_rate_used: number;
        user_id: string;
        customer_id?: string;
        product_id?: string;
        manual_product_name?: string;
        manual_cost_idr?: number;
    } = {
        channel_id,
        customer_id,
        quantity,
        currency,
        original_amount,
        exchange_rate_used,
        user_id
    };

    if (sale_type === 'inventory') {
        input.product_id = formData.get('product_id') as string;
    } else {
        input.manual_product_name = formData.get('manual_product_name') as string;
        input.manual_cost_idr = parseFloat(formData.get('manual_cost_idr') as string) || 0;
    }

    try {
        await salesService.createOrder(input);
        revalidatePath('/dashboard/sales/history');
        revalidatePath('/dashboard/inventory'); // Stock updates
        return { success: true };
    } catch (e: unknown) {
        let msg = 'Unknown error';
        if (e instanceof Error) msg = e.message;
        return { error: msg };
    }
}
