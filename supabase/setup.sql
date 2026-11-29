-- =====================================================================
-- ODO database setup
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- Safe to run more than once.
-- =====================================================================

-- ---------- tables ----------
create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  mode text not null default 'steps' check (mode in ('steps', 'miles')),
  invite_code text not null unique,
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now()
);

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null default auth.uid(),
  name text not null check (char_length(name) between 1 and 20),
  vehicle text not null default '🚗' check (char_length(vehicle) <= 16),
  paint text not null default 'factory' check (char_length(paint) <= 16),
  topper text not null default '' check (char_length(topper) <= 16),
  trail text not null default 'smoke' check (char_length(trail) <= 16),
  horn text not null default 'classic' check (char_length(horn) <= 16),
  plate text not null default '' check (char_length(plate) <= 7),
  nick text not null default '' check (char_length(nick) <= 28),
  joined_at timestamptz not null default now(),
  unique (group_id, user_id)
);

create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  unique (group_id, start_date)
);

create table if not exists public.logs (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  member_id uuid not null references public.members(id) on delete cascade,
  date date not null,
  amount numeric not null check (amount > 0 and amount <= 150000),
  updated_at timestamptz not null default now(),
  unique (member_id, date)
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  type text not null check (type in ('honk', 'roast', 'pass')),
  from_member uuid not null references public.members(id) on delete cascade,
  to_member uuid not null references public.members(id) on delete cascade,
  text text check (text is null or char_length(text) <= 140),
  created_at timestamptz not null default now()
);

create table if not exists public.roast_lines (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  member_id uuid not null references public.members(id) on delete cascade,
  kind text not null check (kind in ('small', 'big', 'parked')),
  text text not null check (char_length(text) between 1 and 140),
  created_at timestamptz not null default now()
);

create index if not exists logs_group_date on public.logs (group_id, date);
create index if not exists events_group_time on public.events (group_id, created_at desc);
create index if not exists members_user on public.members (user_id);

-- ---------- helpers ----------
create or replace function public.is_member(g uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from members where group_id = g and user_id = auth.uid());
$$;

create or replace function public.my_member(g uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select id from members where group_id = g and user_id = auth.uid();
$$;

-- ---------- row level security ----------
alter table public.groups      enable row level security;
alter table public.members     enable row level security;
alter table public.challenges  enable row level security;
alter table public.logs        enable row level security;
alter table public.events      enable row level security;
alter table public.roast_lines enable row level security;

-- Signed-out visitors get nothing.
revoke all on public.groups, public.members, public.challenges, public.logs, public.events, public.roast_lines from anon;

-- Signed-in racers (including anonymous ones) get only what the app needs; the policies below narrow it further.
grant usage on schema public to authenticated;
grant select on public.groups, public.members, public.challenges, public.logs, public.events, public.roast_lines to authenticated;
grant insert, update, delete on public.logs to authenticated;
grant insert on public.events to authenticated;
grant insert, delete on public.roast_lines to authenticated;

drop policy if exists "members read group" on public.groups;
create policy "members read group" on public.groups
  for select to authenticated using (public.is_member(id));

drop policy if exists "members read racers" on public.members;
create policy "members read racers" on public.members
  for select to authenticated using (public.is_member(group_id));
drop policy if exists "edit own profile" on public.members;
create policy "edit own profile" on public.members
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
-- Only profile fields can be changed (not which group you're in).
revoke update on public.members from authenticated;
grant update (name, vehicle, paint, topper, trail, horn, plate, nick) on public.members to authenticated;

drop policy if exists "members read challenges" on public.challenges;
create policy "members read challenges" on public.challenges
  for select to authenticated using (public.is_member(group_id));

drop policy if exists "members read logs" on public.logs;
create policy "members read logs" on public.logs
  for select to authenticated using (public.is_member(group_id));
drop policy if exists "add own logs" on public.logs;
create policy "add own logs" on public.logs
  for insert to authenticated with check (member_id = public.my_member(group_id));
drop policy if exists "change own logs" on public.logs;
create policy "change own logs" on public.logs
  for update to authenticated
  using (member_id = public.my_member(group_id))
  with check (member_id = public.my_member(group_id));
drop policy if exists "delete own logs" on public.logs;
create policy "delete own logs" on public.logs
  for delete to authenticated using (member_id = public.my_member(group_id));

drop policy if exists "members read events" on public.events;
create policy "members read events" on public.events
  for select to authenticated using (public.is_member(group_id));
drop policy if exists "send own events" on public.events;
create policy "send own events" on public.events
  for insert to authenticated with check (
    from_member = public.my_member(group_id)
    and exists (select 1 from public.members m where m.id = to_member and m.group_id = events.group_id)
  );

drop policy if exists "members read lines" on public.roast_lines;
create policy "members read lines" on public.roast_lines
  for select to authenticated using (public.is_member(group_id));
drop policy if exists "add own lines" on public.roast_lines;
create policy "add own lines" on public.roast_lines
  for insert to authenticated with check (member_id = public.my_member(group_id));
drop policy if exists "delete own lines" on public.roast_lines;
create policy "delete own lines" on public.roast_lines
  for delete to authenticated using (member_id = public.my_member(group_id));

-- ---------- actions (run with elevated rights, but check the caller) ----------

-- Start a new family race. Returns the group id.
create or replace function public.create_group(p_name text, p_mode text, p_member_name text, p_vehicle text, p_today date)
returns uuid language plpgsql security definer set search_path = public as $$
declare gid uuid; code text;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  if (select count(*) from groups where created_by = auth.uid()) >= 10 then
    raise exception 'You have started too many races';
  end if;
  if p_today is null or p_today not between current_date - 1 and current_date + 1 then p_today := current_date; end if;
  loop
    code := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
    exit when not exists (select 1 from groups where invite_code = code);
  end loop;
  insert into groups (name, mode, invite_code, created_by)
    values (trim(p_name), coalesce(nullif(p_mode, ''), 'steps'), code, auth.uid())
    returning id into gid;
  insert into members (group_id, user_id, name, vehicle)
    values (gid, auth.uid(), trim(p_member_name), coalesce(nullif(p_vehicle, ''), '🚗'));
  insert into challenges (group_id, start_date, end_date) values (gid, p_today, p_today + 6);
  return gid;
end $$;

-- Peek at a race from its invite code (for the "You're invited" screen).
create or replace function public.group_preview(p_code text)
returns table (id uuid, name text, mode text, racers int)
language sql stable security definer set search_path = public as $$
  select g.id, g.name, g.mode, (select count(*)::int from members m where m.group_id = g.id)
  from groups g where g.invite_code = upper(trim(p_code));
$$;

-- Join a race with an invite code. Returns the group id.
create or replace function public.join_group(p_code text, p_name text, p_vehicle text)
returns uuid language plpgsql security definer set search_path = public as $$
declare gid uuid;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  select g.id into gid from groups g where g.invite_code = upper(trim(p_code));
  if gid is null then raise exception 'Invite code not found'; end if;
  if (select count(*) from members where group_id = gid) >= 50 then raise exception 'This race is full'; end if;
  insert into members (group_id, user_id, name, vehicle)
    values (gid, auth.uid(), trim(p_name), coalesce(nullif(p_vehicle, ''), '🚗'))
    on conflict (group_id, user_id) do nothing;
  return gid;
end $$;

-- Weekly challenges: returns this week's challenge, starting a new 7-day one when the last has ended.
create or replace function public.ensure_challenge(p_group uuid, p_today date)
returns public.challenges language plpgsql security definer set search_path = public as $$
declare c public.challenges;
begin
  if not public.is_member(p_group) then raise exception 'Not a member of this race'; end if;
  if p_today is null or p_today not between current_date - 1 and current_date + 1 then p_today := current_date; end if;
  select * into c from challenges where group_id = p_group order by start_date desc limit 1;
  if c.id is null or c.end_date < p_today then
    insert into challenges (group_id, start_date, end_date) values (p_group, p_today, p_today + 6)
      on conflict (group_id, start_date) do nothing;
    select * into c from challenges where group_id = p_group order by start_date desc limit 1;
  end if;
  return c;
end $$;

revoke all on function public.create_group(text, text, text, text, date) from public, anon;
revoke all on function public.group_preview(text) from public, anon;
revoke all on function public.join_group(text, text, text) from public, anon;
revoke all on function public.ensure_challenge(uuid, date) from public, anon;
grant execute on function public.create_group(text, text, text, text, date) to authenticated;
grant execute on function public.group_preview(text) to authenticated;
grant execute on function public.join_group(text, text, text) to authenticated;
grant execute on function public.ensure_challenge(uuid, date) to authenticated;

-- ---------- live updates ----------
do $$
declare t text;
begin
  foreach t in array array['logs', 'events', 'members', 'roast_lines', 'challenges'] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;
