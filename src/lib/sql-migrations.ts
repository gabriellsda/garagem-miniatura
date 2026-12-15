/** Bundled schema so Vercel lambdas do not depend on a `migrations/` folder on disk. */
export const SQL_MIGRATIONS: { name: string; sql: string }[] = [
  {
    name: "001_init.sql",
    sql: `
create table if not exists profiles (
  id text primary key,
  display_name text not null,
  email text not null default '',
  city text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists listings (
  id text primary key,
  seller_id text not null,
  title text not null,
  series text not null,
  year integer not null,
  scale text not null default '1:64',
  condition text not null,
  rarity text not null,
  silhouette text not null default 'coupe',
  color text not null,
  accent text not null,
  description text not null,
  price_cents integer not null,
  shipping_cents integer not null default 0,
  stock integer not null default 1,
  status text not null default 'active',
  sample boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists orders (
  id text primary key,
  listing_id text not null,
  buyer_id text not null,
  seller_id text not null,
  title_snapshot text not null,
  price_cents integer not null,
  shipping_cents integer not null,
  fee_cents integer not null,
  status text not null,
  tracking_code text,
  tracking_carrier text,
  dispute_reason text,
  resolution_note text,
  payment_provider text not null,
  payment_ref text,
  paid_at timestamptz,
  shipped_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists order_events (
  id text primary key,
  order_id text not null,
  actor_id text not null,
  kind text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists wallet_entries (
  id text primary key,
  owner_id text not null,
  order_id text,
  kind text not null,
  amount_cents integer not null,
  note text not null,
  created_at timestamptz not null default now()
);

create index if not exists listings_status_idx on listings (status, created_at desc);
create index if not exists listings_seller_idx on listings (seller_id, created_at desc);
create index if not exists orders_buyer_idx on orders (buyer_id, created_at desc);
create index if not exists orders_seller_idx on orders (seller_id, created_at desc);
create index if not exists orders_status_idx on orders (status);
create index if not exists order_events_order_idx on order_events (order_id, created_at);
create index if not exists wallet_owner_idx on wallet_entries (owner_id, created_at desc);
`,
  },
  {
    name: "002_inventory.sql",
    sql: `
create table if not exists inventory_movements (
  id text primary key,
  listing_id text not null,
  seller_id text not null,
  order_id text,
  kind text not null,
  quantity integer not null,
  balance_after integer not null,
  note text not null,
  created_at timestamptz not null default now()
);

create index if not exists inventory_seller_idx on inventory_movements (seller_id, created_at desc);
create index if not exists inventory_listing_idx on inventory_movements (listing_id, created_at desc);
`,
  },
  {
    name: "003_market.sql",
    sql: `
alter table listings add column if not exists cost_cents integer not null default 0;
alter table listings add column if not exists location text not null default '';
alter table listings add column if not exists family text not null default '';
alter table inventory_movements add column if not exists reason text not null default 'outro';
alter table orders add column if not exists public_code text;
alter table orders add column if not exists quantity integer not null default 1;
alter table orders add column if not exists address text;
alter table orders add column if not exists expected_date text;
alter table orders add column if not exists buyer_contact text;
alter table orders add column if not exists buyer_city text;
alter table orders add column if not exists stock_held boolean not null default false;
`,
  },
  {
    name: "004_lot.sql",
    sql: `
alter table listings add column if not exists lot text not null default '';
`,
  },
];
