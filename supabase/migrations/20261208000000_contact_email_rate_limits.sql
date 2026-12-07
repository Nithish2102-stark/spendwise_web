create table public.contact_email_rate_limits (
  key_hash text primary key check (key_hash ~ '^[0-9a-f]{64}$'),
  window_started_at timestamptz not null,
  request_count integer not null check (request_count > 0)
);

alter table public.contact_email_rate_limits enable row level security;
revoke all on table public.contact_email_rate_limits from public, anon, authenticated;
grant all on table public.contact_email_rate_limits to service_role;

create or replace function public.check_contact_rate_limit(
  p_key_hash text,
  p_limit integer,
  p_window_seconds integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_count integer;
  current_window timestamptz;
  retry_after integer;
begin
  if p_key_hash !~ '^[0-9a-f]{64}$'
    or p_limit < 1
    or p_limit > 100
    or p_window_seconds < 60
    or p_window_seconds > 86400
  then
    raise exception 'Invalid contact rate-limit parameters.';
  end if;

  delete from public.contact_email_rate_limits
  where window_started_at < now() - interval '1 day';

  insert into public.contact_email_rate_limits (
    key_hash,
    window_started_at,
    request_count
  )
  values (p_key_hash, now(), 1)
  on conflict (key_hash) do update
  set
    window_started_at = case
      when public.contact_email_rate_limits.window_started_at
        <= now() - make_interval(secs => p_window_seconds)
      then now()
      else public.contact_email_rate_limits.window_started_at
    end,
    request_count = case
      when public.contact_email_rate_limits.window_started_at
        <= now() - make_interval(secs => p_window_seconds)
      then 1
      else public.contact_email_rate_limits.request_count + 1
    end
  returning request_count, window_started_at
  into current_count, current_window;

  retry_after := greatest(
    1,
    ceil(extract(epoch from (
      current_window + make_interval(secs => p_window_seconds) - now()
    )))::integer
  );

  return jsonb_build_object(
    'allowed', current_count <= p_limit,
    'retry_after_seconds', retry_after
  );
end;
$$;

revoke all on function public.check_contact_rate_limit(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.check_contact_rate_limit(text, integer, integer)
  to service_role;
