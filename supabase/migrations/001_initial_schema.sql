create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (char_length(username) between 3 and 16),
  high_score integer not null default 0 check (high_score >= 0),
  high_score_achieved_at timestamptz,
  coins integer not null default 300 check (coins >= 0),
  lifetime_coins integer not null default 0 check (lifetime_coins >= 0),
  purchased_items text[] not null default array['neon-blue']::text[],
  equipped_theme text not null default 'neon-blue',
  settings jsonb not null default '{"bgmEnabled":true,"soundEnabled":true,"screenShakeEnabled":true,"volume":70,"keyBindings":{"job1":"1","job2":"2","job3":"3","job4":"4","job5":"5","job6":"6","job7":"7","job8":"8","job9":"9","worker1":"q","worker2":"w","worker3":"e","worker4":"r","cooling":" ","pause":"p","mute":"m","help":"?","dock":"b"}}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "랭킹은 누구나 볼 수 있음"
on public.profiles for select
to anon, authenticated
using (true);

create policy "본인 정보만 생성 가능"
on public.profiles for insert
to authenticated
with check ((select auth.uid()) = id);

create policy "본인 정보만 수정 가능"
on public.profiles for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.create_profile_for_new_user();

create index if not exists profiles_ranking_idx
on public.profiles (high_score desc, high_score_achieved_at asc);

grant usage on schema public to anon, authenticated;
grant select on table public.profiles to anon, authenticated;
grant insert, update on table public.profiles to authenticated;
