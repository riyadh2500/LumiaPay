# Database Migration Required

## Run this SQL in Supabase SQL Editor

Navigate to: https://xmdeksqnzhvijaeblwhw.supabase.co/project/xmdeksqnzhvijaeblwhw/sql

Copy and paste the content from: `supabase/migrations/011_create_p2p_offers.sql`

This will create:
- `p2p_offers` table to store all merchant offers
- Indexes for fast queries
- RLS policies for security
- Updated_at trigger

After running the migration, the merchant-created offers will be stored in the database and appear in the P2P marketplace.

## What Changed

1. **Merchant Dashboard** - Offers now save to database via `/api/p2p/offers` POST endpoint
2. **P2P Marketplace** - Loads offers from database via `/api/p2p/offers` GET endpoint
3. **Perspective Inversion** - User "Buy" shows merchant "Sell" offers and vice versa
4. **Persistent Storage** - Offers are no longer in localStorage, they're in the database

## Test Flow

1. Run the SQL migration
2. Start dev server: `npm run dev`
3. Login as merchant at `/p2p/merchant/login`
4. Create an offer in "My Offers" tab
5. Go to `/p2p` page
6. Your offer should appear in the marketplace!
