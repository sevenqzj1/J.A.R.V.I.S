create table if not exists public.jarvis_rate_limits (
  user_id uuid not null references auth.users(id) on delete cascade,
  scope text not null check (scope in ('chat', 'voice')),
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0 check (request_count >= 0),
  primary key (user_id, scope)
);

alter table public.jarvis_rate_limits enable row level security;
revoke all on table public.jarvis_rate_limits from public, anon, authenticated;
grant all on table public.jarvis_rate_limits to service_role;

create or replace function public.consume_jarvis_rate_limit(
  p_user_id uuid,
  p_scope text,
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_count integer;
begin
  if p_user_id is null or p_scope not in ('chat', 'voice')
     or p_limit < 1 or p_window_seconds < 1 or p_window_seconds > 3600 then
    return false;
  end if;
  insert into public.jarvis_rate_limits (user_id, scope, window_started_at, request_count)
  values (p_user_id, p_scope, pg_catalog.now(), 1)
  on conflict (user_id, scope) do update
  set request_count = case
        when public.jarvis_rate_limits.window_started_at <= pg_catalog.now() - pg_catalog.make_interval(secs => p_window_seconds) then 1
        else public.jarvis_rate_limits.request_count + 1
      end,
      window_started_at = case
        when public.jarvis_rate_limits.window_started_at <= pg_catalog.now() - pg_catalog.make_interval(secs => p_window_seconds) then pg_catalog.now()
        else public.jarvis_rate_limits.window_started_at
      end
  returning request_count into v_count;
  return v_count <= p_limit;
end;
$$;
revoke all on function public.consume_jarvis_rate_limit(uuid, text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_jarvis_rate_limit(uuid, text, integer, integer) to service_role;