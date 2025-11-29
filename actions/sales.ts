'use server';

import { salesService } from '@/lib/services/sales-service';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';

export async function getOrders() {
    return salesService.getAllOrders();
}

export async function recordSale(formData: FormData) {
    const channel_id = formData.get('channel_id') as string;
    const sold_price = parseFloat(formData.get('sold_price') as string);
    const quantity = parseInt(formData.get('quantity') as string) || 1;
    const sale_type = formData.get('sale_type') as string;

    const cookieStore = await cookies();
    const session = cookieStore.get('ydcd_session');
    // Default to admin if no session (mock mode fallback)
    let user_id = 'user-admin-1';
    if (session) {
        user_id = JSON.parse(session.value).user.id;
    }

    const input: {
        channel_id: string;
        sold_price: number;
        quantity: number;
        user_id: string;
        product_id?: string;
        customer_name?: string;
        manual_product_name?: string;
        manual_cost?: number;
    } = {
        channel_id,
        sold_price,
        quantity,
        user_id
    };

    if (sale_type === 'inventory') {
        input.product_id = formData.get('product_id') as string;
    } else {
        input.customer_name = formData.get('customer_name') as string;
        input.manual_product_name = formData.get('manual_product_name') as string;
        input.manual_cost = parseFloat(formData.get('manual_cost') as string) || 0;
    }

    try {
        await salesService.createOrder(input);
        revalidatePath('/dashboard/sales/history');
        revalidatePath('/dashboard/inventory'); // Stock updates
        return { success: true };
    } catch (e: unknown) {
        let msg = "Unknown error";
        if (e instanceof Error) msg = e.message;
        return { error: msg };
    }
}
