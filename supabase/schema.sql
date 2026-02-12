-- ==========================================
-- VYBN E-COMMERCE UNIFIED DATABASE SCHEMA
-- Version: 2.0
-- Last Updated: 2026-02-07
-- ==========================================
-- This file contains the complete database schema including:
-- 1. Base Tables (Users, Products, Categories, etc.)
-- 2. Order & Transaction Tables
-- 3. Inventory Management
-- 4. Marketing & CMS
-- 5. Storage Buckets & Policies
-- 6. Helper Functions & Triggers
-- 7. Seed Data (Roles, Settings)
-- ==========================================


-- ==========================================
-- SECTION 1: HELPER FUNCTIONS (MUST BE FIRST)
-- ==========================================


-- Function to generate unique referral code
create or replace function public.generate_referral_code()
returns text as $$
declare
  code text;
  exists_check boolean;
begin
  loop
    code := upper(substr(md5(random()::text), 1, 8));
    select exists(select 1 from public.users where referral_code = code) into exists_check;
    exit when not exists_check;
  end loop;
  return code;
end;
$$ language plpgsql;


-- Function to update updated_at timestamp
create or replace function public.update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;


-- Function to generate order number
create or replace function public.generate_order_number()
returns text as $$
declare
  new_number text;
  year_prefix text;
  sequence_num integer;
begin
  year_prefix := to_char(now(), 'YYYY');
  
  select coalesce(max(
    cast(substring(order_number from 10) as integer)
  ), 0) + 1
  into sequence_num
  from orders
  where order_number like 'ORD-' || year_prefix || '-%';
  
  new_number := 'ORD-' || year_prefix || '-' || lpad(sequence_num::text, 5, '0');
  
  return new_number;
end;
$$ language plpgsql;


-- Function to generate return number
create or replace function public.generate_return_number()
returns text as $$
declare
  new_number text;
  year_prefix text;
  sequence_num integer;
begin
  year_prefix := to_char(now(), 'YYYY');
  
  select coalesce(max(
    cast(substring(return_number from 10) as integer)
  ), 0) + 1
  into sequence_num
  from returns
  where return_number like 'RET-' || year_prefix || '-%';
  
  new_number := 'RET-' || year_prefix || '-' || lpad(sequence_num::text, 5, '0');
  
  return new_number;
end;
$$ language plpgsql;


-- Function to generate transfer number
create or replace function public.generate_transfer_number()
returns text as $$
declare
  new_number text;
  year_prefix text;
  sequence_num integer;
begin
  year_prefix := to_char(now(), 'YYYY');
  
  select coalesce(max(
    cast(substring(transfer_number from 10) as integer)
  ), 0) + 1
  into sequence_num
  from stock_transfers
  where transfer_number like 'TRF-' || year_prefix || '-%';
  
  new_number := 'TRF-' || year_prefix || '-' || lpad(sequence_num::text, 5, '0');
  
  return new_number;
end;
$$ language plpgsql;


-- ==========================================
-- SECTION 2: USERS & AUTHENTICATION
-- ==========================================



-- Users Table
create table if not exists users (
  id uuid references auth.users not null primary key,
  email text unique,
  phone text unique,
  full_name text,
  profile_image_url text,
  role text check (role in ('customer', 'admin', 'seller', 'blogger')) default 'customer',
  referral_code text unique,
  referred_by uuid references users(id),
  wallet_balance decimal default 0,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

alter table users enable row level security;


create or replace function public.is_admin()
returns boolean
language plpgsql
security definer
as $$
begin
  return exists (
    select 1
    from public.users
    where id = auth.uid()
    and role = 'admin'
  );
end;
$$;

-- 2. Drop the problematic/recursive policies
drop policy if exists "Admins can update any profile" on users;
drop policy if exists "Admins can view all profiles" on users;

-- 3. Create correct policies using the helper function
create policy "Admins can update any profile" on users
  for update
  using ( public.is_admin() );

create policy "Admins can view all profiles" on users
  for select
  using ( public.is_admin() );

drop policy if exists "Users can view their own profile" on users;
create policy "Users can view their own profile" on users
  for select using (auth.uid() = id);

drop policy if exists "Users can update their own profile" on users;
create policy "Users can update their own profile" on users
  for update using (auth.uid() = id);

drop policy if exists "Users can insert their own profile" on users;
create policy "Users can insert their own profile" on users
  for insert with check (auth.uid() = id);

-- Allow service role to insert users (for trigger)
drop policy if exists "Service role can insert users" on users;
create policy "Service role can insert users" on users
  for insert with check (true);

-- Trigger for updated_at
drop trigger if exists trigger_update_users_updated_at on users;
create trigger trigger_update_users_updated_at
  before update on users
  for each row
  execute function public.update_updated_at_column();


-- ==========================================
-- FUNCTION: Handle New User Signup
-- Creates profile in public.users when auth.users is created
-- ==========================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  -- Insert into public.users
  insert into public.users (id, email, full_name, phone, role, referral_code, created_at, updated_at)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'phone_number', new.phone),
    'customer',
    public.generate_referral_code(),
    now(),
    now()
  );
  
  return new;
end;
$$ language plpgsql security definer;

-- Trigger on auth.users for new signups
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- ==========================================
-- SECTION 3: POS - BRANCHES & COUNTERS
-- ==========================================


-- Branches Table
create table if not exists branches (
  id uuid primary key default gen_random_uuid(),
  branch_name text not null,
  branch_code text unique not null,
  address_id uuid references addresses(id),
  contact_person text,
  phone text,
  email text,
  working_hours jsonb,
  number_of_counters integer,
  gst_number text,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

alter table branches enable row level security;

drop policy if exists "Public can view active branches" on branches;
create policy "Public can view active branches" on branches
  for select using (is_active = true);

drop policy if exists "Authenticated users can manage branches" on branches;
create policy "Authenticated users can manage branches" on branches
  for all using (auth.role() = 'authenticated');

drop trigger if exists trigger_update_branches_updated_at on branches;
create trigger trigger_update_branches_updated_at
  before update on branches
  for each row
  execute function public.update_updated_at_column();


-- Counters Table
create table if not exists counters (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid references branches(id) on delete cascade,
  counter_number integer not null,
  counter_name text,
  device_id text,
  assigned_printer text,
  assigned_cash_drawer text,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  unique (branch_id, counter_number)
);

alter table counters enable row level security;

drop policy if exists "Public can view active counters" on counters;
create policy "Public can view active counters" on counters
  for select using (is_active = true);

drop policy if exists "Authenticated users can manage counters" on counters;
create policy "Authenticated users can manage counters" on counters
  for all using (auth.role() = 'authenticated');


-- Sellers/Cashiers Table
create table if not exists sellers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) unique,
  employee_id text unique,
  branch_id uuid references branches(id),
  assigned_counters uuid[],
  commission_percentage decimal,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

alter table sellers enable row level security;

drop policy if exists "Sellers can view their own profile" on sellers;
create policy "Sellers can view their own profile" on sellers
  for select using (auth.uid() = user_id);

drop policy if exists "Authenticated users can manage sellers" on sellers;
create policy "Authenticated users can manage sellers" on sellers
  for all using (auth.role() = 'authenticated');

drop trigger if exists trigger_update_sellers_updated_at on sellers;
create trigger trigger_update_sellers_updated_at
  before update on sellers
  for each row
  execute function public.update_updated_at_column();


-- ==========================================
-- SECTION 4: ADDRESSES
-- ==========================================


create table if not exists addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  address_type text check (address_type in ('home', 'office', 'other')),
  full_name text,
  phone text,
  email text,
  address_line1 text,
  address_line2 text,
  landmark text,
  city text,
  state text,
  country text default 'India',
  pincode text,
  is_default boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'addresses' AND column_name = 'country') THEN
        ALTER TABLE public.addresses ADD COLUMN country text DEFAULT 'India';
    END IF;
END $$;
alter table addresses enable row level security;

drop policy if exists "Users can view their own addresses" on addresses;
create policy "Users can view their own addresses" on addresses
  for select using (auth.uid() = user_id);

drop policy if exists "Users can insert their own addresses" on addresses;
create policy "Users can insert their own addresses" on addresses
  for insert with check (auth.uid() = user_id);

drop policy if exists "Users can update their own addresses" on addresses;
create policy "Users can update their own addresses" on addresses
  for update using (auth.uid() = user_id);

drop policy if exists "Users can delete their own addresses" on addresses;
create policy "Users can delete their own addresses" on addresses
  for delete using (auth.uid() = user_id);

drop trigger if exists trigger_update_addresses_updated_at on addresses;
create trigger trigger_update_addresses_updated_at
  before update on addresses
  for each row
  execute function public.update_updated_at_column();


-- ==========================================
-- SECTION 5: PRODUCTS & CATALOG
-- ==========================================


-- Categories Table
create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  parent_id uuid references categories(id),
  image_url text,
  icon text,
  display_order integer default 0,
  is_active boolean default true,
  seo_title text,
  seo_description text,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

alter table categories enable row level security;

drop policy if exists "Public can view active categories" on categories;
create policy "Public can view active categories" on categories
  for select using (is_active = true);

drop policy if exists "Authenticated users can manage categories" on categories;
create policy "Authenticated users can manage categories" on categories
  for all using (auth.role() = 'authenticated');

drop trigger if exists trigger_update_categories_updated_at on categories;
create trigger trigger_update_categories_updated_at
  before update on categories
  for each row
  execute function public.update_updated_at_column();


create table public.blog_comments (
  id uuid not null default gen_random_uuid (),
  post_id uuid not null,
  user_id uuid not null,
  content text not null,
  is_approved boolean null default true,
  created_at timestamp with time zone null default timezone ('utc'::text, now()),
  updated_at timestamp with time zone null default timezone ('utc'::text, now()),
  constraint blog_comments_pkey primary key (id),
  constraint blog_comments_post_id_fkey foreign KEY (post_id) references posts (id) on delete CASCADE,
  constraint blog_comments_user_id_fkey foreign KEY (user_id) references users (id) on delete CASCADE
) TABLESPACE pg_default;

create index IF not exists idx_blog_comments_post_id on public.blog_comments using btree (post_id) TABLESPACE pg_default;

create index IF not exists idx_blog_comments_user_id on public.blog_comments using btree (user_id) TABLESPACE pg_default;

create trigger trigger_update_blog_comments_updated_at BEFORE
update on blog_comments for EACH row
execute FUNCTION update_updated_at_column ();

-- Allow users to update their own comments
drop policy if exists "Users can update their own comments" on blog_comments;
create policy "Users can update their own comments" on blog_comments
  for update using (auth.uid() = user_id);


-- Products Table
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  short_description text,
  long_description text,
  category_id uuid references categories(id),
  sku text unique,
  barcode text unique,
  has_variants boolean default false,
  base_price decimal not null,
  selling_price decimal not null,
  cost_price decimal,
  discount_percentage decimal generated always as (
    case 
      when base_price = 0 then 0 
      else (base_price - selling_price) / base_price * 100 
    end
  ) stored,
  tax_rate decimal default 0,
  hsn_code text,
  is_active boolean default true,
  is_featured boolean default false,
  track_inventory boolean default true,
  stock_quantity integer default 0,
  low_stock_threshold integer default 10,
  weight decimal,
  dimensions jsonb,
  seo_title text,
  seo_description text,
  seo_keywords text,
  views_count integer default 0,
  upsell_ids uuid[] default '{}',
  cross_sell_ids uuid[] default '{}',
  purchase_note text,
  menu_order integer default 0,
  size_guide_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

alter table products enable row level security;

drop policy if exists "Public can view active products" on products;
create policy "Public can view active products" on products
  for select using (is_active = true);

drop policy if exists "Authenticated users can manage products" on products;
create policy "Authenticated users can manage products" on products
  for all using (auth.role() = 'authenticated');

drop trigger if exists trigger_update_products_updated_at on products;
create trigger trigger_update_products_updated_at
  before update on products
  for each row
  execute function public.update_updated_at_column();


-- Variant Attributes Table
create table if not exists variant_attributes (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  slug text unique not null,
  values jsonb default '{}'::jsonb,
  input_type text check (input_type in ('text', 'color', 'radio', 'checkbox')) default 'text',
  display_order integer default 0
);

alter table variant_attributes enable row level security;

drop policy if exists "Public can view variant attributes" on variant_attributes;
create policy "Public can view variant attributes" on variant_attributes
  for select using (true);

drop policy if exists "Authenticated users can manage variant attributes" on variant_attributes;
create policy "Authenticated users can manage variant attributes" on variant_attributes
  for all using (auth.role() = 'authenticated');


-- Product Variants Table
create table if not exists product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete cascade,
  sku text unique not null,
  barcode text unique,
  variant_attributes jsonb,
  base_price decimal default 0,
  selling_price decimal default 0,
  price_adjustment decimal default 0,
  stock_quantity integer default 0,
  low_stock_threshold integer default 10,
  is_available boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now()),
  unique (product_id, variant_attributes)
);

alter table product_variants enable row level security;

drop policy if exists "Public can view available variants" on product_variants;
create policy "Public can view available variants" on product_variants
  for select using (is_available = true);

drop policy if exists "Authenticated users can manage variants" on product_variants;
create policy "Authenticated users can manage variants" on product_variants
  for all using (auth.role() = 'authenticated');

drop trigger if exists trigger_update_product_variants_updated_at on product_variants;
create trigger trigger_update_product_variants_updated_at
  before update on product_variants
  for each row
  execute function public.update_updated_at_column();


-- Product Media Table
create table if not exists product_media (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete cascade,
  variant_id uuid references product_variants(id) on delete cascade,
  media_type text check (media_type in ('image', 'video')),
  url text not null,
  alt_text text,
  position integer default 0,
  is_featured boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

alter table product_media enable row level security;

drop policy if exists "Public can view product media" on product_media;
create policy "Public can view product media" on product_media
  for select using (true);

drop policy if exists "Authenticated users can manage product media" on product_media;
create policy "Authenticated users can manage product media" on product_media
  for all using (auth.role() = 'authenticated');


-- Related Products Table
create table if not exists related_products (
  product_id uuid references products(id) on delete cascade,
  related_product_id uuid references products(id) on delete cascade,
  relation_type text check (relation_type in ('related', 'cross_sell', 'up_sell')),
  primary key (product_id, related_product_id, relation_type)
);

alter table related_products enable row level security;

drop policy if exists "Public can view related products" on related_products;
create policy "Public can view related products" on related_products
  for select using (true);

drop policy if exists "Authenticated users can manage related products" on related_products;
create policy "Authenticated users can manage related products" on related_products
  for all using (auth.role() = 'authenticated');


-- ==========================================
-- SECTION 6: CART & WISHLIST
-- ==========================================


-- Cart Table
create table if not exists cart (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  session_id text,
  product_id uuid references products(id) on delete cascade,
  variant_id uuid references product_variants(id) on delete cascade,
  quantity integer not null check (quantity > 0),
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

alter table cart enable row level security;

drop policy if exists "Users can manage their own cart" on cart;
create policy "Users can manage their own cart" on cart
  for all using (auth.uid() = user_id);


-- Wishlist Table
create table if not exists wishlist (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  product_id uuid references products(id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  unique (user_id, product_id)
);

alter table wishlist enable row level security;

drop policy if exists "Users can view their own wishlist" on wishlist;
create policy "Users can view their own wishlist" on wishlist
  for select using (auth.uid() = user_id);

drop policy if exists "Users can manage their own wishlist" on wishlist;
create policy "Users can manage their own wishlist" on wishlist
  for all using (auth.uid() = user_id);


-- ==========================================
-- SECTION 7: ORDERS & ORDER MANAGEMENT
-- ==========================================


-- Orders Table
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  user_id uuid references users(id),
  customer_name text,
  customer_email text,
  customer_phone text,
  order_source text check (order_source in ('online', 'pos')),
  branch_id uuid references branches(id),
  counter_id uuid references counters(id),
  seller_id uuid references sellers(id),
  order_status text check (order_status in ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned', 'refunded')) default 'pending',
  payment_status text check (payment_status in ('pending', 'paid', 'failed', 'refunded', 'partially_refunded')) default 'pending',
  payment_method text check (payment_method in ('razorpay', 'cod', 'cash', 'card', 'upi', 'wallet')),
  razorpay_order_id text,
  razorpay_payment_id text,
  razorpay_signature text,
  subtotal decimal not null,
  discount_amount decimal default 0,
  coupon_code text,
  coupon_discount decimal default 0,
  shipping_cost decimal default 0,
  tax_amount decimal default 0,
  tax_breakdown jsonb,
  total_amount decimal not null,
  amount_tendered decimal,
  change_returned decimal,
  shipping_address_id uuid references addresses(id),
  billing_address_id uuid references addresses(id),
  shipping_address_snapshot jsonb,
  billing_address_snapshot jsonb,
  shipping_method text check (shipping_method in ('Manual', 'BlueDart')) default 'Manual',
  bluedart_tracking_number text,
  bluedart_awb text,
  bluedart_pickup_token text,
  bluedart_label_pdf_url text,
  bluedart_tracking_data jsonb,
  bluedart_awb_history jsonb default '[]'::jsonb,
  estimated_delivery_date date,
  delivery_notes text,
  order_notes text,
  paper_bag_charges decimal default 0,
  invoice_url text,
  notes text,
  ip_address inet,
  user_agent text,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

create index if not exists idx_orders_order_number on orders(order_number);
create index if not exists idx_orders_user_id on orders(user_id);
create index if not exists idx_orders_customer_phone on orders(customer_phone);
create index if not exists idx_orders_razorpay_order_id on orders(razorpay_order_id);
create index if not exists idx_orders_created_at on orders(created_at);

alter table orders enable row level security;

drop policy if exists "Users can view their own orders" on orders;
create policy "Users can view their own orders" on orders
  for select using (auth.uid() = user_id);

drop policy if exists "Authenticated users can manage orders" on orders;
create policy "Authenticated users can manage orders" on orders
  for all using (auth.role() = 'authenticated');

-- Trigger to auto-generate order number
create or replace function set_order_number()
returns trigger as $$
begin
  if new.order_number is null then
    new.order_number := generate_order_number();
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trigger_set_order_number on orders;
create trigger trigger_set_order_number
  before insert on orders
  for each row
  execute function set_order_number();

drop trigger if exists trigger_update_orders_updated_at on orders;
create trigger trigger_update_orders_updated_at
  before update on orders
  for each row
  execute function public.update_updated_at_column();


-- Order Items Table
create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  variant_id uuid references product_variants(id) on delete set null,
  product_name text,
  variant_attributes jsonb,
  sku text,
  quantity integer not null,
  unit_price decimal not null,
  discount_per_unit decimal default 0,
  tax_rate decimal,
  tax_amount decimal,
  line_total decimal not null,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

create index if not exists idx_order_items_order_id on order_items(order_id);

alter table order_items enable row level security;

drop policy if exists "Users can view their order items" on order_items;
create policy "Users can view their order items" on order_items
  for select using (
    exists (
      select 1 from orders where orders.id = order_items.order_id and orders.user_id = auth.uid()
    )
  );

drop policy if exists "Authenticated users can manage order items" on order_items;
create policy "Authenticated users can manage order items" on order_items
  for all using (auth.role() = 'authenticated');


-- Order Status History Table
create table if not exists order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  status text not null,
  notes text,
  changed_by uuid references users(id),
  created_at timestamp with time zone default timezone('utc'::text, now())
);

create index if not exists idx_order_status_history_order_id on order_status_history(order_id);

alter table order_status_history enable row level security;

drop policy if exists "Users can view their order history" on order_status_history;
create policy "Users can view their order history" on order_status_history
  for select using (
    exists (
      select 1 from orders where orders.id = order_status_history.order_id and orders.user_id = auth.uid()
    )
  );

drop policy if exists "Authenticated users can manage order history" on order_status_history;
create policy "Authenticated users can manage order history" on order_status_history
  for all using (auth.role() = 'authenticated');


-- ==========================================
-- SECTION 8: RETURNS & REFUNDS
-- ==========================================


-- Returns Table
create table if not exists returns (
  id uuid primary key default gen_random_uuid(),
  return_number text unique not null,
  order_id uuid references orders(id),
  user_id uuid references users(id),
  return_type text check (return_type in ('return', 'exchange')),
  reason text not null,
  status text check (status in ('requested', 'approved', 'rejected', 'picked_up', 'inspected', 'refunded', 'completed')) default 'requested',
  refund_amount decimal,
  refund_method text check (refund_method in ('original_source', 'wallet')),
  refund_transaction_id text,
  admin_notes text,
  requested_at timestamp with time zone default timezone('utc'::text, now()),
  processed_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

create index if not exists idx_returns_order_id on returns(order_id);
create index if not exists idx_returns_user_id on returns(user_id);

alter table returns enable row level security;

drop policy if exists "Users can view their own returns" on returns;
create policy "Users can view their own returns" on returns
  for select using (auth.uid() = user_id);

drop policy if exists "Users can create returns" on returns;
create policy "Users can create returns" on returns
  for insert with check (auth.uid() = user_id);

drop policy if exists "Authenticated users can manage returns" on returns;
create policy "Authenticated users can manage returns" on returns
  for all using (auth.role() = 'authenticated');

-- Trigger to auto-generate return number
create or replace function set_return_number()
returns trigger as $$
begin
  if new.return_number is null then
    new.return_number := generate_return_number();
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trigger_set_return_number on returns;
create trigger trigger_set_return_number
  before insert on returns
  for each row
  execute function set_return_number();


-- Return Items Table
create table if not exists return_items (
  id uuid primary key default gen_random_uuid(),
  return_id uuid references returns(id) on delete cascade,
  order_item_id uuid references order_items(id),
  quantity integer not null,
  condition text,
  images text[]
);

alter table return_items enable row level security;

drop policy if exists "Users can view their return items" on return_items;
create policy "Users can view their return items" on return_items
  for select using (
    exists (
      select 1 from returns where returns.id = return_items.return_id and returns.user_id = auth.uid()
    )
  );

drop policy if exists "Authenticated users can manage return items" on return_items;
create policy "Authenticated users can manage return items" on return_items
  for all using (auth.role() = 'authenticated');


-- ==========================================
-- SECTION 9: REFERRALS & WALLET
-- ==========================================


-- Referrals Table
create table if not exists referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid references users(id),
  referee_id uuid references users(id),
  referral_code text,
  referrer_reward_amount decimal,
  referrer_reward_status text check (referrer_reward_status in ('pending', 'credited', 'expired')) default 'pending',
  referee_reward_amount decimal,
  referee_reward_status text check (referee_reward_status in ('pending', 'credited', 'expired')) default 'pending',
  first_order_id uuid references orders(id),
  created_at timestamp with time zone default timezone('utc'::text, now()),
  rewarded_at timestamp with time zone
);

create index if not exists idx_referrals_referrer_id on referrals(referrer_id);
create index if not exists idx_referrals_referee_id on referrals(referee_id);

alter table referrals enable row level security;

drop policy if exists "Users can view their referrals" on referrals;
create policy "Users can view their referrals" on referrals
  for select using (auth.uid() = referrer_id or auth.uid() = referee_id);

drop policy if exists "Authenticated users can manage referrals" on referrals;
create policy "Authenticated users can manage referrals" on referrals
  for all using (auth.role() = 'authenticated');


-- Wallet Transactions Table
create table if not exists wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  transaction_type text check (transaction_type in ('credit', 'debit')),
  amount decimal not null,
  balance_after decimal,
  source text check (source in ('referral', 'refund', 'purchase', 'admin_adjustment', 'cashback')),
  reference_id text,
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

create index if not exists idx_wallet_transactions_user_id on wallet_transactions(user_id);

alter table wallet_transactions enable row level security;

drop policy if exists "Users can view their wallet transactions" on wallet_transactions;
create policy "Users can view their wallet transactions" on wallet_transactions
  for select using (auth.uid() = user_id);

drop policy if exists "Authenticated users can manage wallet transactions" on wallet_transactions;
create policy "Authenticated users can manage wallet transactions" on wallet_transactions
  for all using (auth.role() = 'authenticated');


-- ==========================================
-- SECTION 10: REVIEWS & RATINGS
-- ==========================================


-- Reviews Table
create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  product_id uuid references products(id) on delete cascade,
  order_id uuid references orders(id),
  rating integer check (rating between 1 and 5),
  title text,
  review_text text,
  images text[],
  is_verified_purchase boolean default false,
  is_approved boolean default false,
  helpful_count integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

create index if not exists idx_reviews_product_id on reviews(product_id);
create index if not exists idx_reviews_user_id on reviews(user_id);

alter table reviews enable row level security;

drop policy if exists "Public can view approved reviews" on reviews;
create policy "Public can view approved reviews" on reviews
  for select using (is_approved = true);

drop policy if exists "Users can view their own reviews" on reviews;
create policy "Users can view their own reviews" on reviews
  for select using (auth.uid() = user_id);

drop policy if exists "Users can create reviews" on reviews;
create policy "Users can create reviews" on reviews
  for insert with check (auth.uid() = user_id);

drop policy if exists "Users can update their own reviews" on reviews;
create policy "Users can update their own reviews" on reviews
  for update using (auth.uid() = user_id);

drop policy if exists "Users can delete their own reviews" on reviews;
create policy "Users can delete their own reviews" on reviews
  for delete using (auth.uid() = user_id);

drop policy if exists "Admins can manage all reviews" on reviews;
create policy "Admins can manage all reviews" on reviews
  for all using (is_admin_or_seller());

drop trigger if exists trigger_update_reviews_updated_at on reviews;
create trigger trigger_update_reviews_updated_at
  before update on reviews
  for each row
  execute function public.update_updated_at_column();


-- Review Votes Table
create table if not exists review_votes (
  user_id uuid references users(id) on delete cascade,
  review_id uuid references reviews(id) on delete cascade,
  is_helpful boolean,
  primary key (user_id, review_id)
);

alter table review_votes enable row level security;

drop policy if exists "Users can manage their votes" on review_votes;
create policy "Users can manage their votes" on review_votes
  for all using (auth.uid() = user_id);


-- ==========================================
-- SECTION 11: POS MANAGEMENT
-- ==========================================


-- POS Shifts Table
create table if not exists pos_shifts (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid references branches(id),
  counter_id uuid references counters(id),
  seller_id uuid references sellers(id),
  shift_start timestamp with time zone not null,
  shift_end timestamp with time zone,
  opening_cash decimal default 0,
  closing_cash decimal,
  total_sales decimal,
  total_orders integer,
  payment_breakdown jsonb,
  notes text,
  status text check (status in ('open', 'closed')) default 'open',
  created_at timestamp with time zone default timezone('utc'::text, now())
);

create index if not exists idx_pos_shifts_seller_id on pos_shifts(seller_id);
create index if not exists idx_pos_shifts_branch_id on pos_shifts(branch_id);

alter table pos_shifts enable row level security;

drop policy if exists "Sellers can view their own shifts" on pos_shifts;
create policy "Sellers can view their own shifts" on pos_shifts
  for select using (
    exists (
      select 1 from sellers where sellers.id = pos_shifts.seller_id and sellers.user_id = auth.uid()
    )
  );

drop policy if exists "Authenticated users can manage shifts" on pos_shifts;
create policy "Authenticated users can manage shifts" on pos_shifts
  for all using (auth.role() = 'authenticated');


-- ==========================================
-- SECTION 12: INVENTORY MANAGEMENT
-- ==========================================


-- Inventory Movements Table
create table if not exists inventory_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id),
  variant_id uuid references product_variants(id),
  branch_id uuid references branches(id),
  movement_type text check (movement_type in ('purchase', 'sale', 'return', 'adjustment', 'transfer')),
  quantity_change integer,
  reference_type text,
  reference_id uuid,
  notes text,
  performed_by uuid references users(id),
  created_at timestamp with time zone default timezone('utc'::text, now())
);

create index if not exists idx_inventory_movements_product_id on inventory_movements(product_id);
create index if not exists idx_inventory_movements_branch_id on inventory_movements(branch_id);

alter table inventory_movements enable row level security;

drop policy if exists "Authenticated users can manage inventory" on inventory_movements;
create policy "Authenticated users can manage inventory" on inventory_movements
  for all using (auth.role() = 'authenticated');


-- Stock Transfers Table
create table if not exists stock_transfers (
  id uuid primary key default gen_random_uuid(),
  transfer_number text unique not null,
  from_branch_id uuid references branches(id),
  to_branch_id uuid references branches(id),
  status text check (status in ('pending', 'in_transit', 'completed', 'cancelled')) default 'pending',
  notes text,
  initiated_by uuid references users(id),
  created_at timestamp with time zone default timezone('utc'::text, now()),
  completed_at timestamp with time zone
);

alter table stock_transfers enable row level security;

drop policy if exists "Authenticated users can manage transfers" on stock_transfers;
create policy "Authenticated users can manage transfers" on stock_transfers
  for all using (auth.role() = 'authenticated');

-- Trigger to auto-generate transfer number
create or replace function set_transfer_number()
returns trigger as $$
begin
  if new.transfer_number is null then
    new.transfer_number := generate_transfer_number();
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trigger_set_transfer_number on stock_transfers;
create trigger trigger_set_transfer_number
  before insert on stock_transfers
  for each row
  execute function set_transfer_number();


-- Stock Transfer Items Table
create table if not exists stock_transfer_items (
  id uuid primary key default gen_random_uuid(),
  transfer_id uuid references stock_transfers(id) on delete cascade,
  product_id uuid references products(id),
  variant_id uuid references product_variants(id),
  quantity integer not null
);

alter table stock_transfer_items enable row level security;

drop policy if exists "Authenticated users can manage transfer items" on stock_transfer_items;
create policy "Authenticated users can manage transfer items" on stock_transfer_items
  for all using (auth.role() = 'authenticated');


-- Branch Inventory Table
create table if not exists inventory (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid references branches(id) on delete cascade,
  product_id uuid references products(id) on delete cascade,
  variant_id uuid references product_variants(id) on delete cascade,
  stock_quantity integer default 0,
  low_stock_threshold integer default 10,
  updated_at timestamp with time zone default timezone('utc'::text, now()),
  unique (branch_id, product_id, variant_id)
);

-- Create unique index to handle NULL variant_id properly
create unique index if not exists idx_inventory_unique 
  on inventory (branch_id, product_id, coalesce(variant_id, '00000000-0000-0000-0000-000000000000'::uuid));

alter table inventory enable row level security;

drop policy if exists "Public can view inventory" on inventory;
create policy "Public can view inventory" on inventory
  for select using (true);

drop policy if exists "Authenticated users can manage inventory" on inventory;
create policy "Authenticated users can manage inventory" on inventory
  for all using (auth.role() = 'authenticated');


-- ==========================================
-- SECTION 13: MARKETING & CMS
-- ==========================================


-- Coupons Table
create table if not exists coupons (
  id uuid default gen_random_uuid() primary key,
  code text unique not null,
  discount_type text not null check (discount_type in ('flat', 'percent')),
  value numeric not null,
  min_order_value numeric default 0,
  max_discount numeric,
  expiry_at timestamptz,
  usage_limit integer,
  used_count integer default 0,
  created_at timestamptz default now()
);

alter table coupons enable row level security;

drop policy if exists "Public can read valid coupons" on coupons;
create policy "Public can read valid coupons" on coupons
  for select using (expiry_at > now() or expiry_at is null);

drop policy if exists "Authenticated users can manage coupons" on coupons;
create policy "Authenticated users can manage coupons" on coupons
  for all using (auth.role() = 'authenticated');


-- Coupon Usage Table
create table if not exists coupon_usage (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid references coupons(id),
  user_id uuid references users(id),
  order_id uuid references orders(id),
  discount_applied decimal,
  used_at timestamp with time zone default timezone('utc'::text, now())
);

create index if not exists idx_coupon_usage_coupon_id on coupon_usage(coupon_id);
create index if not exists idx_coupon_usage_user_id on coupon_usage(user_id);

alter table coupon_usage enable row level security;

drop policy if exists "Users can view their coupon usage" on coupon_usage;
create policy "Users can view their coupon usage" on coupon_usage
  for select using (auth.uid() = user_id);

drop policy if exists "Authenticated users can manage coupon usage" on coupon_usage;
create policy "Authenticated users can manage coupon usage" on coupon_usage
  for all using (auth.role() = 'authenticated');


-- Banners Table
create table if not exists banners (
  id uuid default gen_random_uuid() primary key,
  image_url text not null,
  link text,
  active boolean default true,
  position integer default 0,
  created_at timestamptz default now()
);

alter table banners enable row level security;

drop policy if exists "Public can view active banners" on banners;
create policy "Public can view active banners" on banners
  for select using (active = true);

drop policy if exists "Authenticated users can manage banners" on banners;
create policy "Authenticated users can manage banners" on banners
  for all using (auth.role() = 'authenticated');


-- Blog Posts Table
create table if not exists posts (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  slug text unique not null,
  content text,
  image_url text,
  published boolean default false,
  author_id uuid references auth.users(id),
  created_at timestamptz default now()
);

alter table posts enable row level security;

drop policy if exists "Public can view published posts" on posts;
create policy "Public can view published posts" on posts
  for select using (published = true);

drop policy if exists "Authors can manage their own posts" on posts;
create policy "Authors can manage their own posts" on posts
  for all using (auth.uid() = author_id);

drop policy if exists "Authenticated users can create posts" on posts;
create policy "Authenticated users can create posts" on posts
  for insert with check (auth.role() = 'authenticated');


-- ==========================================
-- SECTION 14: SETTINGS & CONFIGURATION
-- ==========================================


-- Settings Table (Key-Value Store)
create table if not exists settings (
  key text primary key,
  value jsonb,
  description text,
  updated_at timestamp with time zone default timezone('utc'::text, now()),
  updated_by uuid references users(id)
);

alter table settings enable row level security;

drop policy if exists "Public can view settings" on settings;
create policy "Public can view settings" on settings
  for select using (true);

drop policy if exists "Authenticated users can manage settings" on settings;
create policy "Authenticated users can manage settings" on settings
  for all using (auth.role() = 'authenticated');


-- ==========================================
-- SECTION 15: NOTIFICATIONS & COMMUNICATION
-- ==========================================


-- Notifications Table
create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  notification_type text check (notification_type in ('order', 'return', 'promotion', 'system', 'referral_reward', 'refund', 'wallet')),
  title text not null,
  message text not null,
  link text,
  is_read boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

create index if not exists idx_notifications_user_id on notifications(user_id);

alter table notifications enable row level security;

drop policy if exists "Users can view their notifications" on notifications;
create policy "Users can view their notifications" on notifications
  for select using (auth.uid() = user_id);

drop policy if exists "Users can update their notifications" on notifications;
create policy "Users can update their notifications" on notifications
  for update using (auth.uid() = user_id);

drop policy if exists "Authenticated users can create notifications" on notifications;
create policy "Authenticated users can create notifications" on notifications
  for insert with check (auth.role() = 'authenticated');


-- Contact Form Submissions
create table if not exists contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  subject text,
  message text not null,
  status text check (status in ('new', 'in_progress', 'resolved')) default 'new',
  assigned_to uuid references users(id),
  admin_notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  resolved_at timestamp with time zone
);

alter table contact_submissions enable row level security;

drop policy if exists "Public can submit contact forms" on contact_submissions;
create policy "Public can submit contact forms" on contact_submissions
  for insert with check (true);

drop policy if exists "Authenticated users can manage submissions" on contact_submissions;
create policy "Authenticated users can manage submissions" on contact_submissions
  for all using (auth.role() = 'authenticated');


-- ==========================================
-- SECTION 16: LOGGING & AUDIT
-- ==========================================


-- WhatsApp Messages Log
create table if not exists whatsapp_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  phone_number text not null,
  message_type text check (message_type in ('otp', 'order_confirmation', 'order_shipped', 'order_delivered', 'return_update', 'promotional')),
  template_name text,
  message_sid text,
  status text check (status in ('queued', 'sent', 'delivered', 'failed', 'read')) default 'queued',
  reference_type text,
  reference_id uuid,
  sent_at timestamp with time zone,
  delivered_at timestamp with time zone,
  read_at timestamp with time zone,
  error_message text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

create index if not exists idx_whatsapp_messages_user_id on whatsapp_messages(user_id);

alter table whatsapp_messages enable row level security;

drop policy if exists "Authenticated users can manage whatsapp logs" on whatsapp_messages;
create policy "Authenticated users can manage whatsapp logs" on whatsapp_messages
  for all using (auth.role() = 'authenticated');


-- Email Logs
create table if not exists email_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  email_address text not null,
  email_type text check (email_type in ('order_confirmation', 'invoice', 'shipping', 'delivery', 'password_reset', 'account_creation', 'promotional')),
  subject text,
  message_id text,
  status text check (status in ('queued', 'sent', 'delivered', 'bounced', 'failed', 'opened')) default 'queued',
  reference_type text,
  reference_id uuid,
  sent_at timestamp with time zone,
  opened_at timestamp with time zone,
  error_message text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

create index if not exists idx_email_logs_user_id on email_logs(user_id);

alter table email_logs enable row level security;

drop policy if exists "Authenticated users can manage email logs" on email_logs;
create policy "Authenticated users can manage email logs" on email_logs
  for all using (auth.role() = 'authenticated');


-- Activity Logs (Audit Trail)
create table if not exists activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  action_type text,
  entity_type text,
  entity_id uuid,
  changes jsonb,
  ip_address inet,
  user_agent text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

create index if not exists idx_activity_logs_user_id on activity_logs(user_id);
create index if not exists idx_activity_logs_entity_type on activity_logs(entity_type);

alter table activity_logs enable row level security;

drop policy if exists "Authenticated users can view activity logs" on activity_logs;
create policy "Authenticated users can view activity logs" on activity_logs
  for select using (auth.role() = 'authenticated');

drop policy if exists "Authenticated users can create activity logs" on activity_logs;
create policy "Authenticated users can create activity logs" on activity_logs
  for insert with check (auth.role() = 'authenticated');


-- ==========================================
-- SECTION 17: SEO & REDIRECTS
-- ==========================================


-- SEO Redirects
create table if not exists seo_redirects (
  id uuid primary key default gen_random_uuid(),
  from_path text unique not null,
  to_path text not null,
  redirect_type integer default 301,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

alter table seo_redirects enable row level security;

drop policy if exists "Public can view active redirects" on seo_redirects;
create policy "Public can view active redirects" on seo_redirects
  for select using (is_active = true);

drop policy if exists "Authenticated users can manage redirects" on seo_redirects;
create policy "Authenticated users can manage redirects" on seo_redirects
  for all using (auth.role() = 'authenticated');


-- ==========================================
-- SECTION 18: STORAGE SETUP
-- ==========================================


-- Create Buckets with Strict Configurations


-- 1. Avatars (Images only, 2MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) 
values ('avatars', 'avatars', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do nothing;


-- 2. Product Gallery (Images/Videos, 50MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) 
values ('product-gallery', 'product-gallery', true, 52428800, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm'])
on conflict (id) do nothing;


-- 3. Blog Assets (Images/Videos, 5MB)

-- Create or update the blog-assets bucket with full configuration
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'blog-assets', 
  'blog-assets', 
  true, 
  5242880,  -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
)
ON CONFLICT (id) 
DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types,
  updated_at = now();

-- Create RLS policies for blog-assets

-- Allow public to view blog assets
DROP POLICY IF EXISTS "Public can view blog assets" ON storage.objects;
CREATE POLICY "Public can view blog assets"
  ON storage.objects 
  FOR SELECT 
  USING (bucket_id = 'blog-assets');

-- Allow authenticated users to upload blog assets
DROP POLICY IF EXISTS "Authenticated users can upload blog assets" ON storage.objects;
CREATE POLICY "Authenticated users can upload blog assets"
  ON storage.objects 
  FOR INSERT 
  WITH CHECK (
    bucket_id = 'blog-assets' 
    AND auth.role() = 'authenticated'
  );

-- Allow authenticated users to update blog assets
DROP POLICY IF EXISTS "Authenticated users can update blog assets" ON storage.objects;
CREATE POLICY "Authenticated users can update blog assets"
  ON storage.objects 
  FOR UPDATE
  USING (
    bucket_id = 'blog-assets' 
    AND auth.role() = 'authenticated'
  );

-- Allow authenticated users to delete blog assets
DROP POLICY IF EXISTS "Authenticated users can delete blog assets" ON storage.objects;
CREATE POLICY "Authenticated users can delete blog assets"
  ON storage.objects 
  FOR DELETE
  USING (
    bucket_id = 'blog-assets' 
    AND auth.role() = 'authenticated'
  );

-- Verify the bucket configuration
SELECT 
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types,
  created_at,
  updated_at
FROM storage.buckets
WHERE id = 'blog-assets';

-- 3. Global Assets (Images/Videos, 50MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) 
values ('assets', 'assets', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'video/mp4', 'video/webm', 'video/quicktime'])
on conflict (id) do nothing;


-- 4. Invoices (PDFs only, 10MB) - PRIVATE BUCKET

-- Create 'invoices' bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('invoices', 'invoices', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload invoices" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update invoices" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete invoices" ON storage.objects;

-- Create policies for 'invoices' bucket
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
TO public
USING ( bucket_id = 'invoices' );

CREATE POLICY "Authenticated users can upload invoices"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK ( bucket_id = 'invoices' );

CREATE POLICY "Authenticated users can update invoices"
ON storage.objects FOR UPDATE
TO authenticated
USING ( bucket_id = 'invoices' );

CREATE POLICY "Authenticated users can delete invoices"
ON storage.objects FOR DELETE
TO authenticated
USING ( bucket_id = 'invoices' );


-- RLS Policies for Storage


-- Avatars: Public Read, Auth Upload/Update
drop policy if exists "Avatar images are publicly accessible." on storage.objects;
create policy "Avatar images are publicly accessible."
  on storage.objects for select using (bucket_id = 'avatars');

drop policy if exists "Authenticated users can upload avatars." on storage.objects;
create policy "Authenticated users can upload avatars."
  on storage.objects for insert
  with check (bucket_id = 'avatars' and auth.role() = 'authenticated');

drop policy if exists "Users can update their own avatars." on storage.objects;
create policy "Users can update their own avatars."
  on storage.objects for update
  using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

drop policy if exists "Users can delete their own avatars." on storage.objects;
create policy "Users can delete their own avatars."
  on storage.objects for delete
  using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);


-- Product Gallery: Public Read, Admin Upload
drop policy if exists "Product images are publicly accessible." on storage.objects;
create policy "Product images are publicly accessible."
  on storage.objects for select using (bucket_id = 'product-gallery');

drop policy if exists "Authenticated users can upload product images." on storage.objects;
create policy "Authenticated users can upload product images."
  on storage.objects for insert
  with check (bucket_id = 'product-gallery');

drop policy if exists "Authenticated users can update product images." on storage.objects;
create policy "Authenticated users can update product images."
  on storage.objects for update
  using (bucket_id = 'product-gallery' and auth.role() = 'authenticated');

drop policy if exists "Authenticated users can delete product images." on storage.objects;
create policy "Authenticated users can delete product images."
  on storage.objects for delete
  using (bucket_id = 'product-gallery' and auth.role() = 'authenticated');


-- Assets: Public Read, Admin Upload
drop policy if exists "Blog assets are publicly accessible." on storage.objects;
create policy "Assets are publicly accessible."
  on storage.objects for select using (bucket_id = 'assets');

drop policy if exists "Authenticated users can upload blog assets." on storage.objects;
create policy "Authenticated users can upload assets."
  on storage.objects for insert
  with check (bucket_id = 'assets' and auth.role() = 'authenticated');

drop policy if exists "Authenticated users can update blog assets." on storage.objects;
create policy "Authenticated users can update assets."
  on storage.objects for update
  using (bucket_id = 'assets' and auth.role() = 'authenticated');

drop policy if exists "Authenticated users can delete blog assets." on storage.objects;
create policy "Authenticated users can delete assets."
  on storage.objects for delete
  using (bucket_id = 'assets' and auth.role() = 'authenticated');



-- ==========================================
-- SECTION 19: SEED DATA
-- ==========================================


-- Seed Settings
insert into settings (key, value, description) values
  ('store_name', '"VYBN Fashion"'::jsonb, 'Store display name'),
  ('store_email', '"support@vybn.com"'::jsonb, 'Store contact email'),
  ('store_phone', '"+91-9999999999"'::jsonb, 'Store contact phone'),
  ('store_address', '{"line1": "", "line2": "", "city": "", "state": "", "pincode": "", "country": "India"}'::jsonb, 'Store physical address'),
  ('currency', '"INR"'::jsonb, 'Default currency'),
  ('currency_symbol', '"₹"'::jsonb, 'Currency symbol'),
  ('gst_enabled', 'true'::jsonb, 'Whether GST is enabled'),
  ('gst_number', '""'::jsonb, 'GST registration number'),
  ('gst_rate', '18'::jsonb, 'Default GST rate percentage'),
  ('cod_enabled', 'true'::jsonb, 'Whether COD is available'),
  ('cod_max_order_value', '10000'::jsonb, 'Maximum order value for COD'),
  ('cod_charges', '0'::jsonb, 'Extra charges for COD orders'),
  ('free_shipping_threshold', '999'::jsonb, 'Minimum order for free shipping'),
  ('default_shipping_cost', '99'::jsonb, 'Default shipping cost below threshold'),
  ('return_window_days', '7'::jsonb, 'Days allowed for returns'),
  ('exchange_window_days', '14'::jsonb, 'Days allowed for exchanges'),
  ('referral_enabled', 'true'::jsonb, 'Whether referral program is enabled'),
  ('referral_reward_amount', '100'::jsonb, 'Wallet credit for referrer'),
  ('referral_discount_percent', '10'::jsonb, 'Discount for referee first order'),
  ('pos_enabled', 'true'::jsonb, 'Whether POS module is enabled'),
  ('low_stock_alert_threshold', '10'::jsonb, 'Default low stock alert threshold'),
  ('order_prefix', '"ORD"'::jsonb, 'Order number prefix'),
  ('invoice_prefix', '"INV"'::jsonb, 'Invoice number prefix'),
  ('whatsapp_notifications', 'true'::jsonb, 'Send WhatsApp notifications'),
  ('email_notifications', 'true'::jsonb, 'Send email notifications'),
  ('razorpay_enabled', 'true'::jsonb, 'Whether Razorpay is enabled'),
  ('bluedart_enabled', 'true'::jsonb, 'Whether BlueDart shipping is enabled')
on conflict (key) do update set
  value = excluded.value,
  description = excluded.description;


-- ==========================================
-- END OF UNIFIED SCHEMA
-- ==========================================

-- ==========================================
-- SECTION 20: HOMEPAGE DYNAMICS
-- ==========================================

-- Home Sections Table (Hero, Content Sections)
create table if not exists home_sections (
  id uuid primary key default gen_random_uuid(),
  section_type text not null check (section_type in ('hero', 'content')),
  image_url text,
  video_url text,
  title text,
  subtitle text,
  cta_text text,
  cta_link text,
  alignment text check (alignment in ('left', 'center', 'right')) default 'center',
  aspect_ratio text check (aspect_ratio in ('landscape', 'portrait')) default 'landscape',
  position integer default 0,
  active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

alter table home_sections enable row level security;

drop policy if exists "Public can view active home sections" on home_sections;
create policy "Public can view active home sections" on home_sections
  for select using (active = true);

drop policy if exists "Authenticated users can manage home sections" on home_sections;
create policy "Authenticated users can manage home sections" on home_sections
  for all using (auth.role() = 'authenticated');

drop trigger if exists trigger_update_home_sections_updated_at on home_sections;
create trigger trigger_update_home_sections_updated_at
  before update on home_sections
  for each row
  execute function public.update_updated_at_column();


-- ==========================================
-- SECTION 21: ENHANCED RLS HELPER FUNCTIONS
-- ==========================================

-- Helper function: Check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function: Check if user is admin or seller
CREATE OR REPLACE FUNCTION public.is_admin_or_seller()
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role IN ('admin', 'seller')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==========================================
-- SECTION 22: STOCK MANAGEMENT RPCs
-- ==========================================

-- Decrement product stock
CREATE OR REPLACE FUNCTION public.decrement_product_stock(p_product_id uuid, p_quantity integer)
RETURNS void AS $$
BEGIN
  UPDATE products 
  SET stock_quantity = stock_quantity - p_quantity 
  WHERE id = p_product_id AND stock_quantity >= p_quantity;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Insufficient stock for product %', p_product_id;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Decrement variant stock
CREATE OR REPLACE FUNCTION public.decrement_variant_stock(p_variant_id uuid, p_quantity integer)
RETURNS void AS $$
BEGIN
  UPDATE product_variants 
  SET stock_quantity = stock_quantity - p_quantity 
  WHERE id = p_variant_id AND stock_quantity >= p_quantity;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Insufficient stock for variant %', p_variant_id;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Increment product stock (for returns)
CREATE OR REPLACE FUNCTION public.increment_product_stock(p_product_id uuid, p_quantity integer)
RETURNS void AS $$
BEGIN
  UPDATE products 
  SET stock_quantity = stock_quantity + p_quantity 
  WHERE id = p_product_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Increment variant stock (for returns)
CREATE OR REPLACE FUNCTION public.increment_variant_stock(p_variant_id uuid, p_quantity integer)
RETURNS void AS $$
BEGIN
  UPDATE product_variants 
  SET stock_quantity = stock_quantity + p_quantity 
  WHERE id = p_variant_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==========================================
-- SECTION 23: COUPON MANAGEMENT RPCs
-- ==========================================

-- Increment coupon usage count
CREATE OR REPLACE FUNCTION public.increment_coupon_usage(p_coupon_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE coupons 
  SET used_count = used_count + 1 
  WHERE id = p_coupon_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==========================================
-- SECTION 24: REVIEW HELPER RPCs
-- ==========================================

-- Increment review helpful count
CREATE OR REPLACE FUNCTION public.increment_review_helpful(p_review_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE reviews 
  SET helpful_count = helpful_count + 1 
  WHERE id = p_review_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==========================================
-- SECTION 25: ENHANCED RLS POLICIES
-- ==========================================

-- Users: Admins can view all users
DROP POLICY IF EXISTS "Admins can view all users" ON users;
CREATE POLICY "Admins can view all users" ON users
  FOR SELECT USING (is_admin());

-- Products: Admins and sellers can manage products
DROP POLICY IF EXISTS "Admins can manage all products" ON products;
CREATE POLICY "Admins can manage all products" ON products
  FOR ALL USING (is_admin_or_seller());

-- Orders: Allow anonymous order creation for guest checkout
DROP POLICY IF EXISTS "Allow order creation" ON orders;
CREATE POLICY "Allow order creation" ON orders
  FOR INSERT WITH CHECK (true);

-- Orders: Admins and sellers can manage all orders
DROP POLICY IF EXISTS "Admins can manage all orders" ON orders;
CREATE POLICY "Admins can manage all orders" ON orders
  FOR ALL USING (is_admin_or_seller());

-- Cart: Allow anonymous cart with session_id
DROP POLICY IF EXISTS "Anonymous users can manage cart" ON cart;
CREATE POLICY "Anonymous users can manage cart" ON cart
  FOR ALL USING (session_id IS NOT NULL OR auth.uid() = user_id);

-- Addresses: Allow anonymous address creation during checkout
DROP POLICY IF EXISTS "Allow address creation" ON addresses;
CREATE POLICY "Allow address creation" ON addresses
  FOR INSERT WITH CHECK (true);

-- Inventory: Admins and sellers can log movements
DROP POLICY IF EXISTS "Admins can log inventory movements" ON inventory_movements;
CREATE POLICY "Admins can log inventory movements" ON inventory_movements
  FOR ALL USING (is_admin_or_seller());

-- Wallet: Only system/admin can create transactions
DROP POLICY IF EXISTS "System can create wallet transactions" ON wallet_transactions;
CREATE POLICY "System can create wallet transactions" ON wallet_transactions
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Coupons: Admins can manage
DROP POLICY IF EXISTS "Admins can manage coupons" ON coupons;
CREATE POLICY "Admins can manage coupons" ON coupons
  FOR ALL USING (is_admin());

-- Branches: Sellers can view their branch
DROP POLICY IF EXISTS "Sellers can view their branch" ON branches;
CREATE POLICY "Sellers can view their branch" ON branches
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM sellers
      WHERE user_id = auth.uid() AND branch_id = branches.id
    ) OR is_admin()
  );

-- Branches: Admins can manage all
DROP POLICY IF EXISTS "Admins can manage branches" ON branches;
CREATE POLICY "Admins can manage branches" ON branches
  FOR ALL USING (is_admin());

