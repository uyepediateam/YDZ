'use server';

import { currencyService } from '@/lib/services/currency-service';
import { CurrencyCode } from '@/types';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';

export async function getCurrencyRates() {
    return currencyService.getRates();
}

export async function updateCurrencyRate(code: string, rate: number) {
    const cookieStore = await cookies();
    const session = cookieStore.get('ydcd_session');
    let userId = 'system';
    if (session) {
        userId = JSON.parse(session.value).user.id;
    }

    await currencyService.updateRate(code as CurrencyCode, rate, userId);
    revalidatePath('/dashboard/settings/currency');
    return { success: true };
}
