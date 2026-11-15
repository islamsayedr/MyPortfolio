-- Public newsletter intake only: subscriber addresses must never be readable
-- or editable by visitors, including signed-in users.
create table public.subscriberst (
  id bigint generated always as identity primary key,
  email text not null unique,
  created_at timestamptz not null default now(),
  constraint subscriberst_email_valid check (
    email = lower(btrim(email))
    and char_length(email) between 3 and 254
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  )
);

alter table public.subscriberst enable row level security;

revoke all on table public.subscriberst from public, anon, authenticated;
grant insert (email) on table public.subscriberst to anon, authenticated;
grant all on table public.subscriberst to service_role;

create policy "Visitors can subscribe"
  on public.subscriberst for insert
  to anon, authenticated
  with check (true);
