alter table public.profiles
add column if not exists lifetime_coins integer not null default 0 check (lifetime_coins >= 0);
