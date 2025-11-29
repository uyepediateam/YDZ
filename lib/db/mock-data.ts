import { User, Product, Order, Channel, AuditLog, Expense, Withdrawal, CurrencyRate, Customer } from '@/types';
import { encryptField } from '@/lib/crypto';

// Initial Mock Data
export const MOCK_USERS: User[] = [
  {
    id: 'user-admin-1',
    email: 'uyepediateam@gmail.com',
    role: 'ADMIN',
    created_at: new Date().toISOString()
  }
];

export const MOCK_CURRENCY_RATES: CurrencyRate[] = [
    { code: 'IDR', rate_to_idr: 1, updated_by: 'system', updated_at: new Date().toISOString() },
    { code: 'USD', rate_to_idr: 15800, updated_by: 'system', updated_at: new Date().toISOString() },
    { code: 'SGD', rate_to_idr: 11800, updated_by: 'system', updated_at: new Date().toISOString() },
];

export const MOCK_CUSTOMERS: Customer[] = [
    {
        id: 'cust-1',
        name: 'John Doe',
        marketplace_username: 'johndoe123',
        platform_source: 'G2G Marketplace',
        whatsapp: '62812345678',
        created_at: new Date().toISOString()
    }
];

export const MOCK_CHANNELS: Channel[] = [
  {
    id: 'ch-1',
    name: 'Direct Sale (IDR)',
    platform_type: 'DIRECT',
    default_currency: 'IDR',
    marketplace_fee_percent: 0,
    flat_fee: 0,
    ads_fee_percent: 0,
    withdrawal_fee: 0,
    withdrawal_fee_percent: 0,
    tax_percent: 0,
    is_active: true
  },
  {
    id: 'ch-2',
    name: 'G2G Marketplace',
    platform_type: 'MARKETPLACE',
    default_currency: 'USD',
    marketplace_fee_percent: 9.99,
    flat_fee: 0.30, // In USD
    ads_fee_percent: 0,
    withdrawal_fee: 0,
    withdrawal_fee_percent: 1.00,
    tax_percent: 0,
    is_active: true
  }
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    type: 'GAME_ACCOUNT',
    game_title: 'Clash of Clans',
    category: 'TH14',
    account_id: 'COC-8821',
    account_password_enc: encryptField('hunter2'),
    email: 'coc8821@gmail.com',
    email_password_enc: encryptField('securepass'),
    supplier: 'Supplier A',

    // New Pricing
    buy_price_idr: 750000,
    sale_price_original: 120, // USD
    currency: 'USD',

    product_variables: { gems: 500, rank: 'Champion' },
    notes_enc: encryptField('Original owner provided ID scan'),
    status: 'READY',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'prod-2',
    type: 'GAME_ITEM',
    game_title: 'Roblox',
    category: 'Currency',
    item_name: '1000 Robux',
    sku: 'RBX-1K',
    supplier: 'Supplier B',
    stock_quantity: 50,

    buy_price_idr: 75000,
    sale_price_original: 12,
    currency: 'USD',

    status: 'READY',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

export const MOCK_ORDERS: Order[] = [
  {
    id: 'ord-1',
    channel_id: 'ch-2', // G2G
    customer_id: 'cust-1',
    status: 'COMPLETED',

    currency: 'USD',
    quantity: 1,
    original_amount: 120,
    exchange_rate_used: 15800, // Historical rate

    // 120 * 15800 = 1,896,000
    final_sale_idr: 1896000,

    cogs_idr: 750000, // bought for 750k
    platform_fee_idr: 189410, // ~10% roughly
    ads_fee_idr: 0,
    tax_fee_idr: 0,
    misc_fee_idr: 0,

    // 1,896,000 - 189,410 = 1,706,590
    net_revenue_idr: 1706590,
    // 1,706,590 - 750,000 = 956,590
    net_profit_idr: 956590,
    margin_percent: 127,

    created_at: new Date(Date.now() - 86400000).toISOString(),
    created_by: 'user-admin-1',
    product_snapshot: { game_title: 'Clash of Clans', account_id: 'COC-8821' }
  }
];

export const MOCK_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-1',
    user_id: 'user-admin-1',
    action_type: 'LOGIN',
    target_entity: 'System',
    timestamp: new Date().toISOString()
  }
];

export const MOCK_EXPENSES: Expense[] = [
    {
        id: 'exp-1',
        title: 'Vercel Subscription',
        category: 'TOOLS',
        currency: 'USD',
        amount_original: 20.00,
        rate_used: 15500, // Hist rate
        amount_idr: 310000,
        date: new Date(Date.now() - 172800000).toISOString(),
        created_by: 'user-admin-1',
        created_at: new Date().toISOString()
    }
];

export const MOCK_WITHDRAWALS: Withdrawal[] = [];
