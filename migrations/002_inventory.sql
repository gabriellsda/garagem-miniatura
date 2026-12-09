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
