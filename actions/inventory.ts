'use server';

import { inventoryService } from '@/lib/services/inventory-service';
import { ProductType, Product, ProductStatus, CurrencyCode } from '@/types';
import { revalidatePath } from 'next/cache';
import { encryptField, decryptField } from '@/lib/crypto';
import { cookies } from 'next/headers';

export async function getProducts(type?: ProductType) {
  if (type) {
    return inventoryService.getProductsByType(type);
  }
  return inventoryService.getAllProducts();
}

export async function createProduct(formData: FormData) {
  const type = formData.get('type') as ProductType;
  const game_title = formData.get('game_title') as string;
  const supplier = formData.get('supplier') as string;

  const buy_price_idr = parseFloat(formData.get('buy_price_idr') as string) || 0;
  const sale_price_original = parseFloat(formData.get('sale_price_original') as string) || 0;
  const currency = formData.get('currency') as CurrencyCode || 'IDR';

  // Use type assertion to bypass strict Partial<Product> check for deprecated/extra fields
  // Cast as any to satisfy the Service input requirement which is strict Omit<Product, ...>
  // while we are building it dynamically here.
  const rawData: any = {
      type,
      game_title,
      supplier,
      buy_price_idr,
      sale_price_original,
      currency,
      modal_price: buy_price_idr,
      sell_price_recommendation: sale_price_original,
      category: (formData.get('category') as string) || 'Uncategorized',
      status: 'READY'
  };

  if (type === 'GAME_ACCOUNT') {
      rawData.account_id = formData.get('account_id') as string;
      const pass = formData.get('account_password') as string;
      if (pass) rawData.account_password_enc = encryptField(pass);

      rawData.email = formData.get('email') as string;
      const emailPass = formData.get('email_password') as string;
      if (emailPass) rawData.email_password_enc = encryptField(emailPass);

      const notes = formData.get('notes') as string;
      if (notes) rawData.notes_enc = encryptField(notes);
  } else if (type === 'GAME_ITEM') {
      rawData.item_name = formData.get('item_name') as string;
      rawData.sku = formData.get('sku') as string;
      rawData.stock_quantity = parseInt(formData.get('stock_quantity') as string);
  } else if (type === 'DIGITAL_SERVICE') {
      rawData.service_name = formData.get('service_name') as string;
  }

  await inventoryService.createProduct(rawData);
  revalidatePath('/dashboard/inventory');
  return { success: true };
}

export async function updateProduct(id: string, formData: FormData) {
    const data: Partial<Product> = {};
    const stock = formData.get('stock_quantity');
    if (stock) data.stock_quantity = parseInt(stock as string);

    const status = formData.get('status');
    if (status) data.status = status as ProductStatus;

    await inventoryService.updateProduct(id, data);
    revalidatePath('/dashboard/inventory');
    return { success: true };
}

export async function deleteProduct(id: string) {
    await inventoryService.deleteProduct(id);
    revalidatePath('/dashboard/inventory');
    return { success: true };
}

export async function revealSecret(id: string, field: 'account_password' | 'email_password' | 'notes') {
    const cookieStore = await cookies();
    const session = cookieStore.get('ydcd_session');
    if (!session) return { error: 'Unauthorized' };

    const user = JSON.parse(session.value).user;
    if (user.role !== 'ADMIN') return { error: 'Forbidden' };

    const product = await inventoryService.getProductById(id);
    if (!product) return { error: 'Not found' };

    let encrypted = '';
    if (field === 'account_password') encrypted = product.account_password_enc || '';
    if (field === 'email_password') encrypted = product.email_password_enc || '';
    if (field === 'notes') encrypted = product.notes_enc || '';

    return { secret: decryptField(encrypted) };
}
