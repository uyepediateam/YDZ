'use server';

import { financeService } from '@/lib/services/finance-service';
import { ExpenseCategory, CurrencyCode } from '@/types';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { currencyService } from '@/lib/services/currency-service';

export async function getExpenses() {
    return financeService.getAllExpenses();
}

export async function createExpense(formData: FormData) {
    const title = formData.get('title') as string;
    const category = formData.get('category') as ExpenseCategory;
    const currency = formData.get('currency') as CurrencyCode;
    const amount_original = parseFloat(formData.get('amount_original') as string);
    const rate_used = parseFloat(formData.get('rate_used') as string) || 1;

    // Auto calculate IDR amount
    const amount_idr = amount_original * rate_used;

    const date = formData.get('date') as string;
    const notes = formData.get('notes') as string;

    const cookieStore = await cookies();
    const session = cookieStore.get('ydcd_session');
    let userId = 'user-admin-1';
    if (session) {
        userId = JSON.parse(session.value).user.id;
    }

    await financeService.createExpense({
        title,
        category,
        currency,
        amount_original,
        rate_used,
        amount_idr,
        date: date || new Date().toISOString(),
        notes,
        created_by: userId
    });

    revalidatePath('/dashboard/finance');
    revalidatePath('/dashboard/finance/expenses');
    return { success: true };
}

export async function deleteExpense(id: string) {
    const cookieStore = await cookies();
    const session = cookieStore.get('ydcd_session');
    let userId = 'user-admin-1';
    if (session) {
        userId = JSON.parse(session.value).user.id;
    }

    await financeService.deleteExpense(id, userId);
    revalidatePath('/dashboard/finance');
    revalidatePath('/dashboard/finance/expenses');
    return { success: true };
}

export async function getWithdrawals() {
    return financeService.getAllWithdrawals();
}

export async function createWithdrawal(formData: FormData) {
    const channel_id = formData.get('channel_id') as string;
    const amount_original = parseFloat(formData.get('amount_original') as string);
    const currency = formData.get('currency') as CurrencyCode;
    const rate_used = parseFloat(formData.get('rate_used') as string) || 1;
    const amount_idr = amount_original * rate_used;

    const date = formData.get('date') as string;
    const notes = formData.get('notes') as string;

    const cookieStore = await cookies();
    const session = cookieStore.get('ydcd_session');
    let userId = 'user-admin-1';
    if (session) {
        userId = JSON.parse(session.value).user.id;
    }

    await financeService.createWithdrawal({
        channel_id,
        amount_original,
        currency,
        rate_used,
        amount_idr,
        date: date || new Date().toISOString(),
        notes,
        created_by: userId
    });

    revalidatePath('/dashboard/finance');
    revalidatePath('/dashboard/finance/withdrawals');
    return { success: true };
}

export async function getFinanceStats() {
    return financeService.getFinancialStats();
}

export async function getCashFlowChartData() {
    return financeService.getCashFlowData();
}
