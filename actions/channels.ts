'use server';

import { channelService } from '@/lib/services/channel-service';
import { revalidatePath } from 'next/cache';
import { CurrencyCode } from '@/types';

export async function getChannels() {
  return channelService.getAllChannels();
}

export async function createChannel(formData: FormData) {
  const name = formData.get('name') as string;
  const platform_type = formData.get('platform_type') as 'MARKETPLACE' | 'SOCIAL' | 'DIRECT';
  const default_currency = formData.get('default_currency') as CurrencyCode || 'IDR';
  const marketplace_fee_percent = parseFloat(formData.get('marketplace_fee_percent') as string) || 0;
  const flat_fee = parseFloat(formData.get('flat_fee') as string) || 0;
  const ads_fee_percent = parseFloat(formData.get('ads_fee_percent') as string) || 0;
  const withdrawal_fee = parseFloat(formData.get('withdrawal_fee') as string) || 0;
  const withdrawal_fee_percent = parseFloat(formData.get('withdrawal_fee_percent') as string) || 0;
  const tax_percent = parseFloat(formData.get('tax_percent') as string) || 0;

  await channelService.createChannel({
      name,
      platform_type,
      default_currency,
      marketplace_fee_percent,
      flat_fee,
      ads_fee_percent,
      withdrawal_fee,
      withdrawal_fee_percent,
      tax_percent,
      is_active: true
  });
  revalidatePath('/dashboard/channels');
  return { success: true };
}

export async function updateChannel(id: string, formData: FormData) {
   // Placeholder logic
   if (id && formData) await Promise.resolve();
   return { success: true };
}

export async function deleteChannel(id: string) {
    await channelService.deleteChannel(id);
    revalidatePath('/dashboard/channels');
    return { success: true };
}
