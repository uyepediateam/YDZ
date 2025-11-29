import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('Error: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

async function seedAdmin() {
  console.log('Starting Admin Seeding...');

  const email = 'uyepediateam@gmail.com';
  const password = 'diwan31xtc';

  // 1. Check if user exists or create
  // Note: admin.createUser auto-confirms the user
  const { data: userData, error: userError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  let userId = userData.user?.id;

  if (userError) {
    if (userError.message.includes('already has been registered')) {
        console.log('User already exists. Fetching ID...');
        // We can't easily fetch ID by email with admin API without listing users,
        // so we assume the user might need to be found via listUsers or manual check.
        // For this script, let's try to list users to find him.
        const { data: listData } = await supabase.auth.admin.listUsers();
        const existingUser = listData.users.find(u => u.email === email);
        if (existingUser) {
            userId = existingUser.id;
            console.log(`Found existing user ID: ${userId}`);
        } else {
            console.error('Could not create or find user:', userError);
            return;
        }
    } else {
        console.error('Error creating user:', userError);
        return;
    }
  } else {
      console.log(`User created with ID: ${userId}`);
  }

  if (!userId) {
      console.error('Failed to resolve User ID.');
      return;
  }

  // 2. Insert into public.users table with ADMIN role
  const { error: dbError } = await supabase
    .from('users')
    .upsert({
      id: userId,
      email: email,
      role: 'ADMIN',
      updated_at: new Date().toISOString()
    });

  if (dbError) {
    console.error('Error upserting into public.users:', dbError);
  } else {
    console.log('Successfully seeded Admin user into public.users table.');
  }

  // 3. Seed Mock Data for Channels if empty
  const { count } = await supabase.from('channels').select('*', { count: 'exact', head: true });
  if (count === 0) {
      console.log('Seeding Channels...');
      const channels = [
        { name: 'Direct Sale', platform_type: 'DIRECT', marketplace_fee_percent: 0 },
        { name: 'G2G Marketplace', platform_type: 'MARKETPLACE', marketplace_fee_percent: 9.99, flat_fee: 0.30, withdrawal_fee: 1.00 },
        { name: 'Facebook Group', platform_type: 'SOCIAL', ads_fee_percent: 2.0 }
      ];
      await supabase.from('channels').insert(channels);
      console.log('Channels seeded.');
  }

  console.log('Seeding Complete. You can now login with the specific admin credentials.');
}

seedAdmin().catch(console.error);
