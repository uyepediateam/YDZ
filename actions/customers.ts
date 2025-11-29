'use server';

import { customerService } from '@/lib/services/customer-service';
import { revalidatePath } from 'next/cache';

export async function getCustomers() {
    return customerService.getAllCustomers();
}

export async function createCustomer(formData: FormData) {
    const name = formData.get('name') as string;
    const marketplace_username = formData.get('marketplace_username') as string;
    const platform_source = formData.get('platform_source') as string;
    const whatsapp = formData.get('whatsapp') as string;
    const notes = formData.get('notes') as string;

    await customerService.createCustomer({
        name,
        marketplace_username,
        platform_source,
        whatsapp,
        notes
    });

    revalidatePath('/dashboard/customers');
    return { success: true };
}
