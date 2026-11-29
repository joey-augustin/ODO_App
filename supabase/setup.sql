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

-- =====================================================================
-- Step sync (iPhone Shortcut) + rejoin codes
-- =====================================================================

-- Only the sync function can mark a day as synced; anything else is saved as typed-in.
create or replace function public.logs_force_source()
returns trigger language plpgsql set search_path = public as $$
begin
  if coalesce(current_setting('odo.syncing', true), '') <> 'on' then new.source := 'manual'; end if;
  return new;
end $$;

-- Table changes are wrapped in a one-time helper because Supabase's SQL editor
-- can't check some of these statements written out directly. Safe to run more than once.
create or replace function public.odo_upgrade_sync()
returns void language plpgsql set search_path = public as $$
begin
  -- Where each day's number came from: typed in by hand, or synced from the phone's Health app.
  alter table public.logs add column if not exists source text not null default 'manual';
  if not exists (select 1 from pg_constraint where conname = 'logs_source_check') then
    alter table public.logs add constraint logs_source_check check (source in ('manual', 'sync'));
  end if;
  drop trigger if exists logs_force_source on public.logs;
  create trigger logs_force_source before insert or update on public.logs
    for each row execute function public.logs_force_source();
end $$;
select public.odo_upgrade_sync();
drop function public.odo_upgrade_sync();

-- Private per-racer codes. No one can read this table directly; only the functions below use it.
create table if not exists public.member_secrets (
  member_id uuid primary key references public.members(id) on delete cascade,
  sync_token text not null unique,
  rejoin_code text not null unique,
  last_sync_at timestamptz
);
alter table public.member_secrets enable row level security;
revoke all on public.member_secrets from anon, authenticated;

-- My sync code + rejoin code for a race (created the first time they're asked for).
create or replace function public.my_secrets(p_group uuid)
returns table (sync_token text, rejoin_code text, last_sync_at timestamptz)
language plpgsql security definer set search_path = public as $$
declare mid uuid;
begin
  mid := public.my_member(p_group);
  if mid is null then raise exception 'Not a member of this race'; end if;
  insert into member_secrets (member_id, sync_token, rejoin_code)
    values (
      mid,
      replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''),
      upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))
    )
    on conflict (member_id) do nothing;
  return query select s.sync_token, s.rejoin_code, s.last_sync_at from member_secrets s where s.member_id = mid;
end $$;

-- Called by the iPhone Shortcut (no sign-in; the private sync code proves who it is).
create or replace function public.sync_steps(p_token text, p_amount numeric, p_date date default null)
returns text language plpgsql security definer set search_path = public as $$
declare s member_secrets; m members; g groups; d date; amt numeric;
begin
  select * into s from member_secrets where sync_token = trim(coalesce(p_token, ''));
  if s.member_id is null then raise exception 'ODO: sync code not recognized. Copy it again from ODO Settings.'; end if;
  select * into m from members where id = s.member_id;
  select * into g from groups where id = m.group_id;
  if g.mode <> 'steps' then raise exception 'ODO: step sync only works in step races for now.'; end if;
  d := coalesce(p_date, current_date);
  if d not between current_date - 2 and current_date + 1 then raise exception 'ODO: that date is out of range.'; end if;
  amt := least(round(coalesce(p_amount, 0)), 150000);
  update member_secrets set last_sync_at = now() where member_id = m.id;
  if amt <= 0 then return 'ODO: no steps yet today.'; end if;
  perform set_config('odo.syncing', 'on', true);
  insert into logs (group_id, member_id, date, amount, source, updated_at)
    values (m.group_id, m.id, d, amt, 'sync', now())
    on conflict (member_id, date) do update
      set amount = excluded.amount, source = 'sync', updated_at = now()
      where logs.amount is distinct from excluded.amount or logs.source <> 'sync';
  perform set_config('odo.syncing', 'off', true);
  return format('ODO: %s steps synced for %s.', to_char(amt, 'FM999,999,999'), m.name);
end $$;

-- Bring your racer back on a new phone / browser with your rejoin code.
create or replace function public.rejoin(p_code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare s member_secrets; m members;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  select * into s from member_secrets
    where rejoin_code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  if s.member_id is null then raise exception 'That rejoin code doesn''t match anyone.'; end if;
  select * into m from members where id = s.member_id;
  if m.user_id = auth.uid() then return m.group_id; end if;
  -- An accidental duplicate racer on this phone (no steps yet) is removed to make room.
  delete from members x where x.group_id = m.group_id and x.user_id = auth.uid()
    and not exists (select 1 from logs l where l.member_id = x.id);
  if exists (select 1 from members where group_id = m.group_id and user_id = auth.uid()) then
    raise exception 'This phone is already racing as someone else in this race.';
  end if;
  update members set user_id = auth.uid() where id = m.id;
  return m.group_id;
end $$;

revoke all on function public.my_secrets(uuid) from public, anon;
revoke all on function public.sync_steps(text, numeric, date) from public;
revoke all on function public.rejoin(text) from public, anon;
grant execute on function public.my_secrets(uuid) to authenticated;
grant execute on function public.sync_steps(text, numeric, date) to anon, authenticated;
grant execute on function public.rejoin(text) to authenticated;

-- =====================================================================
-- Start dates: the race creator picks day 1 (warm-up lobby until then)
-- =====================================================================

-- Start a race on a chosen day (today up to 14 days out). Returns the group id.
create or replace function public.create_group(p_name text, p_mode text, p_member_name text, p_vehicle text, p_today date, p_start date)
returns uuid language plpgsql security definer set search_path = public as $$
declare gid uuid; code text; s date;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  if (select count(*) from groups where created_by = auth.uid()) >= 10 then
    raise exception 'You have started too many races';
  end if;
  if p_today is null or p_today not between current_date - 1 and current_date + 1 then p_today := current_date; end if;
  s := coalesce(p_start, p_today);
  if s < p_today then s := p_today; end if;
  if s > p_today + 14 then s := p_today + 14; end if;
  loop
    code := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
    exit when not exists (select 1 from groups where invite_code = code);
  end loop;
  insert into groups (name, mode, invite_code, created_by)
    values (trim(p_name), coalesce(nullif(p_mode, ''), 'steps'), code, auth.uid())
    returning id into gid;
  insert into members (group_id, user_id, name, vehicle)
    values (gid, auth.uid(), trim(p_member_name), coalesce(nullif(p_vehicle, ''), '🚗'));
  insert into challenges (group_id, start_date, end_date) values (gid, s, s + 6);
  return gid;
end $$;

-- The creator can move day 1 while the race hasn't started yet.
create or replace function public.set_start_date(p_group uuid, p_today date, p_start date)
returns void language plpgsql security definer set search_path = public as $$
declare c public.challenges;
begin
  if not exists (select 1 from groups where id = p_group and created_by = auth.uid()) then
    raise exception 'Only the person who started the race can change its start date.';
  end if;
  if p_today is null or p_today not between current_date - 1 and current_date + 1 then p_today := current_date; end if;
  if p_start is null or p_start < p_today or p_start > p_today + 14 then
    raise exception 'Pick a start date between today and two weeks from now.';
  end if;
  select * into c from challenges where group_id = p_group order by start_date desc limit 1;
  if c.id is null or c.start_date <= p_today then raise exception 'This race has already started.'; end if;
  update challenges set start_date = p_start, end_date = p_start + 6 where id = c.id;
end $$;

revoke all on function public.create_group(text, text, text, text, date, date) from public, anon;
revoke all on function public.set_start_date(uuid, date, date) from public, anon;
grant execute on function public.create_group(text, text, text, text, date, date) to authenticated;
grant execute on function public.set_start_date(uuid, date, date) to authenticated;
