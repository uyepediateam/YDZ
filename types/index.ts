export type UserRole = 'ADMIN' | 'STAFF';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  created_at: string;
}

export type CurrencyCode = 'IDR' | 'USD' | 'SGD' | 'MYR' | 'PHP' | 'THB' | 'VND' | 'CNY';

export interface CurrencyRate {
  code: CurrencyCode;
  rate_to_idr: number;
  updated_by: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  name: string;
  marketplace_username?: string;
  platform_source: string; // 'Itemku', 'Shopee', 'G2G', 'Direct'
  whatsapp?: string;
  notes?: string;
  created_at: string;
}

export interface Channel {
  id: string;
  name: string;
  platform_type: 'MARKETPLACE' | 'SOCIAL' | 'DIRECT';
  default_currency: CurrencyCode;
  marketplace_fee_percent: number;
  flat_fee: number;
  ads_fee_percent: number;
  withdrawal_fee: number;
  withdrawal_fee_percent: number;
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
  auto_delivery_flag?: boolean;

  // Service Specific
  service_name?: string;
  delivery_method?: 'INSTANT' | 'MANUAL';

  // Pricing
  buy_price_idr: number;
  sale_price_original: number;
  currency: CurrencyCode;

  supplier: string;
  notes_enc?: string;
  description?: string;
  product_variables?: Record<string, unknown>;

  status: ProductStatus;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  customer_id?: string;
  customer_name?: string;
  channel_id: string;
  product_id?: string;
  product_snapshot?: any;

  status: 'PENDING' | 'PROCESSING' | 'DELIVERED' | 'COMPLETED' | 'CANCELLED';

  // Currency & Amounts
  currency: CurrencyCode;
  original_amount: number;
  exchange_rate_used: number;

  quantity: number;

  // IDR Financials
  final_sale_idr: number;

  // Costs & Fees (in IDR)
  cogs_idr: number;
  platform_fee_idr: number;
  ads_fee_idr: number;
  tax_fee_idr: number;
  misc_fee_idr: number;

  net_revenue_idr: number;
  net_profit_idr: number;
  margin_percent: number;

  // Legacy / Compatibility (Optional if still referenced by older code)
  sold_price?: number;
  fees_breakdown?: {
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
  action_type: 'LOGIN' | 'CREATE' | 'UPDATE' | 'DELETE' | 'REVEAL' | 'SALE' | 'EXPENSE' | 'WITHDRAWAL' | 'SETTINGS';
  target_entity: string;
  details?: string;
  timestamp: string;
}

export type ExpenseCategory = 'ADS' | 'PLATFORM_FEES' | 'TOOLS' | 'HOSTING' | 'SUPPLIER' | 'SALARIES' | 'OFFICE' | 'MISC';

export interface Expense {
  id: string;
  title: string;
  category: ExpenseCategory;

  // Multi-currency
  currency: CurrencyCode;
  amount_original: number;
  rate_used: number;
  amount_idr: number;

  date: string;
  notes?: string;
  created_by: string;
  created_at: string;
}

export interface Withdrawal {
  id: string;
  channel_id: string;

  amount_original: number;
  currency: CurrencyCode;
  rate_used: number;
  amount_idr: number;

  date: string;
  notes?: string;
  created_by: string;
  created_at: string;
}
