-- Supabase SQL schema for 8 tables x 8 seats

create table if not exists guests (
  id uuid primary key,
  full_name text not null,
  table_number int not null check (table_number between 1 and 8),
  qr_code text not null unique,
  arrived boolean default false,
  arrival_time timestamptz,
  created_at timestamptz default now()
);

create table if not exists arrival_history (
  id uuid primary key default gen_random_uuid(),
  guest_id uuid references guests(id) on delete cascade,
  created_at timestamptz default now()
);

-- (Optional) admin profile table if you want extra data; auth is handled by Supabase Auth
create table if not exists admin_profiles (
  id uuid references auth.users not null,
  full_name text,
  created_at timestamptz default now(),
  primary key (id)
);

-- Indexes for performance
create index if not exists idx_guests_table_number on guests(table_number);
create index if not exists idx_guests_arrived on guests(arrived);
