-- Requires the accounts migration and private.is_admin().
create table public.about_profile (
  id boolean primary key default true check (id),
  brief text not null default '' check (char_length(brief) <= 10000),
  updated_at timestamptz not null default now()
);
create table public.about_skills (
  id uuid primary key default gen_random_uuid(),
  name text not null check (name = btrim(name) and char_length(name) between 1 and 100),
  sort_order integer not null default 0 check (sort_order between 0 and 100000),
  updated_at timestamptz not null default now()
);
create unique index about_skills_name_unique on public.about_skills (lower(name));
create index about_skills_display_order on public.about_skills (sort_order, name, id);

create table public.about_work_history (
  id uuid primary key default gen_random_uuid(),
  title text not null check (title = btrim(title) and char_length(title) between 1 and 120),
  company text not null check (company = btrim(company) and char_length(company) between 1 and 120),
  start_month date not null check (extract(day from start_month) = 1 and start_month between date '1900-01-01' and date '2100-12-01'),
  end_month date check (extract(day from end_month) = 1 and end_month between start_month and date '2100-12-01'),
  skills text[] not null default '{}' check (
    cardinality(skills) <= 20 and coalesce(array_ndims(skills), 1) = 1
    and array_position(skills, null) is null and not ('' = any(skills))
    and char_length(array_to_string(skills, ',')) <= 2019
  ),
  updated_at timestamptz not null default now()
);
create index about_history_chronology on public.about_work_history (start_month desc, id);

alter table public.about_profile enable row level security;
alter table public.about_skills enable row level security;
alter table public.about_work_history enable row level security;
revoke all on public.about_profile, public.about_skills, public.about_work_history from public, anon, authenticated;
grant select on public.about_profile, public.about_skills, public.about_work_history to anon, authenticated;
grant all on public.about_profile, public.about_skills, public.about_work_history to service_role;
grant update (brief) on public.about_profile to authenticated;
grant insert (name, sort_order), update (name, sort_order) on public.about_skills to authenticated;
grant insert (title, company, start_month, end_month, skills), update (title, company, start_month, end_month, skills) on public.about_work_history to authenticated;
grant delete on public.about_skills, public.about_work_history to authenticated;

create policy "Public about brief" on public.about_profile for select to anon, authenticated using (true);
create policy "Admin about brief" on public.about_profile for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Public about skills" on public.about_skills for select to anon, authenticated using (true);
create policy "Admin skill insert" on public.about_skills for insert to authenticated with check ((select private.is_admin()));
create policy "Admin skill update" on public.about_skills for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin skill delete" on public.about_skills for delete to authenticated using ((select private.is_admin()));
create policy "Public work history" on public.about_work_history for select to anon, authenticated using (true);
create policy "Admin history insert" on public.about_work_history for insert to authenticated with check ((select private.is_admin()));
create policy "Admin history update" on public.about_work_history for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin history delete" on public.about_work_history for delete to authenticated using ((select private.is_admin()));

create function private.about_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = pg_catalog.clock_timestamp();
  return new;
end;
$$;
revoke all on function private.about_updated_at() from public, anon, authenticated;
create trigger about_profile_updated before update on public.about_profile for each row execute function private.about_updated_at();
create trigger about_skills_updated before update on public.about_skills for each row execute function private.about_updated_at();
create trigger about_history_updated before update on public.about_work_history for each row execute function private.about_updated_at();

-- Preserve the existing public About content.
insert into public.about_profile (brief) values ('A product designer with a background in graphic design and the ability to write HTML, CSS, and JavaScript. Currently a Design Engineer at Dreamy in Al Khobar, Saudi Arabia, with UI/UX training at the Information Technology Institute and experience across freelance and full-time design roles.');
insert into public.about_skills (name,sort_order) values
('Agile', 0),
('Design Thinking', 1),
('Competitive Analysis', 2),
('Heuristic Evaluation', 3),
('User Research', 4),
('Usability Testing', 5),
('Card Sorting', 6),
('Wireframing', 7),
('Design Systems', 8),
('Visual Design', 9),
('Prototyping', 10),
('Mockups', 11),
('User Flows', 12),
('Sitemaps', 13),
('Figma', 14),
('Adobe XD', 15),
('Photoshop', 16),
('HTML', 17),
('CSS', 18),
('JavaScript', 19);
insert into public.about_work_history (title,company,start_month,end_month,skills) values
('Design Engineer', 'Dreamy', '2025-03-01', null, array[]::text[]),
('UI Designer', 'MD Soft', '2024-09-01', '2025-03-01', array['User Interface Prototyping','User Experience (UX)']),
('UI/UX Designer', 'Iraq Soft', '2023-04-01', '2024-09-01', array[]::text[]),
('Freelance Product Designer', 'Self-employed', '2023-03-01', '2023-04-01', array['UX Research','User Interface Design']),
('UI/UX Design Intern', 'Information Technology Institute (ITI)', '2022-11-01', '2023-03-01', array[]::text[]),
('Graphic Designer', 'Freelancer.com', '2017-01-01', '2019-01-01', array['Adobe Photoshop','Logo Design']);
