import { User, Product, Order, Channel, AuditLog, Expense, Withdrawal } from '@/types';
import { encryptField } from '@/lib/crypto';

// Initial Mock Data
export const MOCK_USERS: User[] = [
  {
    id: 'user-admin-1',
    email: 'uyepediateam@gmail.com',
    role: 'ADMIN',
    created_at: new Date().toISOString()
  },
  {
    id: 'user-staff-1',
    email: 'staff@yanz.com',
    role: 'STAFF',
    created_at: new Date().toISOString()
  }
];

export const MOCK_CHANNELS: Channel[] = [
  {
    id: 'ch-1',
    name: 'Direct Sale',
    platform_type: 'DIRECT',
    marketplace_fee_percent: 0,
    flat_fee: 0,
    ads_fee_percent: 0,
    withdrawal_fee: 0,
    tax_percent: 0,
    is_active: true
  },
  {
    id: 'ch-2',
    name: 'G2G Marketplace',
    platform_type: 'MARKETPLACE',
    marketplace_fee_percent: 9.99,
    flat_fee: 0.30,
    ads_fee_percent: 0,
    withdrawal_fee: 1.00,
    tax_percent: 0,
    is_active: true
  },
  {
    id: 'ch-3',
    name: 'Facebook Group',
    platform_type: 'SOCIAL',
    marketplace_fee_percent: 0,
    flat_fee: 0,
    ads_fee_percent: 2.0,
    withdrawal_fee: 0,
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
    modal_price: 50,
    sell_price_recommendation: 120,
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
    modal_price: 5,
    sell_price_recommendation: 12,
    status: 'READY',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'prod-3',
    type: 'DIGITAL_SERVICE',
    game_title: 'Service',
    service_name: 'Gmail Aged 2018',
    category: 'Gmail Aged',
    delivery_method: 'INSTANT',
    modal_price: 2,
    sell_price_recommendation: 5,
    supplier: 'Supplier C',
    status: 'READY',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

export const MOCK_ORDERS: Order[] = [
  {
    id: 'ord-1',
    channel_id: 'ch-1',
    quantity: 1,
    sold_price: 120,
    net_revenue: 120,
    profit: 70,
    margin_percent: 140,
    fees_breakdown: { marketplace_fee: 0, flat_fee: 0, ads_fee: 0, withdrawal_fee: 0, tax: 0 },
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
        category: 'SOFTWARE',
        amount: 20.00,
        date: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
        created_by: 'user-admin-1',
        created_at: new Date().toISOString()
    }
];

export const MOCK_WITHDRAWALS: Withdrawal[] = [];
