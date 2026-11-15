-- Requires the accounts migration (private.is_admin) and subscribers rename.
-- Keep public email-only intake unchanged; management is admin-only.
grant select, delete on public.subscribers to authenticated;
grant update (email) on public.subscribers to authenticated;

create policy "Admins read subscribers"
  on public.subscribers for select to authenticated
  using ((select private.is_admin()));

create policy "Admins update subscribers"
  on public.subscribers for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Admins delete subscribers"
  on public.subscribers for delete to authenticated
  using ((select private.is_admin()));

create index subscribers_created_order on public.subscribers (created_at desc, id desc);
