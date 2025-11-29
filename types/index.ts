export type UserRole = 'ADMIN' | 'STAFF';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  created_at: string;
}

export interface Channel {
  id: string;
  name: string;
  platform_type: 'MARKETPLACE' | 'SOCIAL' | 'DIRECT';
  marketplace_fee_percent: number;
  flat_fee: number;
  ads_fee_percent: number;
  withdrawal_fee: number;
  tax_percent: number;
  is_active: boolean;
}

export type ProductType = 'GAME_ACCOUNT' | 'GAME_ITEM' | 'DIGITAL_SERVICE';
export type ProductStatus = 'READY' | 'SOLD' | 'HOLD';

export interface Product {
  id: string;
  type: ProductType;
  game_title: string;
  category: string;
  subcategory?: string;

  // Account Specific
  account_id?: string;
  account_password_enc?: string;
  email?: string;
  email_password_enc?: string;

  // Item Specific
  item_name?: string;
  sku?: string;
  stock_quantity?: number;

  // Service Specific
  service_name?: string;
  delivery_method?: 'INSTANT' | 'MANUAL';

  // Pricing
  modal_price: number;
  sell_price_recommendation: number;

  supplier: string;
  notes_enc?: string;
  product_variables?: Record<string, unknown>;

  status: ProductStatus;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  customer_name?: string;
  channel_id: string;
  product_id?: string;
  product_snapshot?: any; // Using any to avoid complex recursive type issues with Snapshot

  quantity: number;
  sold_price: number;

  net_revenue: number;
  profit: number;
  margin_percent: number;
  fees_breakdown: {
    marketplace_fee: number;
    flat_fee: number;
    ads_fee: number;
    withdrawal_fee: number;
    tax: number;
  };

  created_at: string;
  created_by: string;
}

export interface AuditLog {
  id: string;
  user_id: string;
  action_type: 'LOGIN' | 'CREATE' | 'UPDATE' | 'DELETE' | 'REVEAL' | 'SALE' | 'EXPENSE' | 'WITHDRAWAL';
  target_entity: string;
  details?: string;
  timestamp: string;
}

export type ExpenseCategory = 'MARKETING' | 'SOFTWARE' | 'SALARIES' | 'OFFICE' | 'MISC';

export interface Expense {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  notes?: string;
  created_by: string;
  created_at: string;
}

export interface Withdrawal {
  id: string;
  channel_id: string;
  amount: number;
  date: string;
  notes?: string;
  created_by: string;
  created_at: string;
}
