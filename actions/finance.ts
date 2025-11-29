'use server';

import { financeService } from '@/lib/services/finance-service';
import { ExpenseCategory } from '@/types';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';

export async function getExpenses() {
    return financeService.getAllExpenses();
}

export async function createExpense(formData: FormData) {
    const title = formData.get('title') as string;
    const category = formData.get('category') as ExpenseCategory;
    const amount = parseFloat(formData.get('amount') as string);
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
        amount,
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
    const amount = parseFloat(formData.get('amount') as string);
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
        amount,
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
