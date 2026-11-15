-- Requires the accounts migration (private.is_admin).
create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  comment text not null check (char_length(btrim(comment)) between 1 and 5000),
  reviewer_name text not null check (reviewer_name = btrim(reviewer_name) and char_length(reviewer_name) between 1 and 120),
  reviewer_title text not null default '' check (char_length(reviewer_title) <= 120),
  country text not null check (country = btrim(country) and char_length(country) between 1 and 100),
  published boolean not null default false,
  sort_order integer not null default 0 check (sort_order between 0 and 100000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index testimonials_public_order on public.testimonials (sort_order, created_at, id) where published;
create index testimonials_admin_order on public.testimonials (sort_order, created_at, id);
alter table public.testimonials enable row level security;
revoke all on public.testimonials from public, anon, authenticated;
grant select on public.testimonials to anon, authenticated;
grant all on public.testimonials to service_role;
grant insert (comment, reviewer_name, reviewer_title, country, published, sort_order),
  update (comment, reviewer_name, reviewer_title, country, published, sort_order)
  on public.testimonials to authenticated;
grant delete on public.testimonials to authenticated;

create policy "Visitors read published testimonials" on public.testimonials for select to anon using (published);
create policy "Members read published and admins read all testimonials" on public.testimonials for select to authenticated
  using (published or (select private.is_admin()));
create policy "Admins create testimonials" on public.testimonials for insert to authenticated with check ((select private.is_admin()));
create policy "Admins update testimonials" on public.testimonials for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins delete testimonials" on public.testimonials for delete to authenticated using ((select private.is_admin()));

create function private.testimonial_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = pg_catalog.clock_timestamp();
  return new;
end;
$$;
revoke all on function private.testimonial_updated_at() from public, anon, authenticated;
create trigger testimonial_updated before update on public.testimonials for each row execute function private.testimonial_updated_at();

-- Preserve existing public comments; no invented titles, ratings or images.
insert into public.testimonials (comment,reviewer_name,reviewer_title,country,published,sort_order) values
('Islam created a professional, tailor-made design. His creativity and communication are excellent. I really recommend working with him.','Matt G.','','Poland',true,0),
('I really enjoyed working with Islam. He addressed my requirements carefully and was very attentive to my requests.','Mehrdad D.','','Australia',true,1),
('He was super helpful, professional, and delivered beautiful, elegant designs right on target.','Cameron F.','','Mexico',true,2);
