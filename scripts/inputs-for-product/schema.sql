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


-- 2. Product Gallery (Images/Videos, 50MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) 
values ('product-gallery', 'product-gallery', true, 52428800, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm'])
on conflict (id) do nothing;