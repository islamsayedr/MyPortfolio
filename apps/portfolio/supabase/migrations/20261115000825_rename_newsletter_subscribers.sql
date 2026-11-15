-- Preserve subscriptions, grants, and RLS while correcting the table name.
alter table public.subscriberst rename to subscribers;
alter table public.subscribers rename constraint subscriberst_pkey to subscribers_pkey;
alter table public.subscribers rename constraint subscriberst_email_key to subscribers_email_key;
alter table public.subscribers rename constraint subscriberst_email_valid to subscribers_email_valid;
alter sequence public.subscriberst_id_seq rename to subscribers_id_seq;
