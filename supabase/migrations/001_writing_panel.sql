-- Memory Vault: writing panel draft + media

create extension if not exists "pgcrypto";

create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  client_draft_key uuid not null unique,
  nickname text,
  real_name text,
  class_year text,
  message text,
  tags text[] default '{}',
  status text not null default 'draft' check (status in ('draft', 'submitted')),
  is_future_locked boolean not null default false,
  unlock_date timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  memory_id uuid not null references public.memories(id) on delete cascade,
  media_type text not null check (media_type in ('image', 'video')),
  media_url text,
  thumbnail_url text,
  storage_path text not null,
  upload_status text not null default 'uploading' check (upload_status in ('uploading', 'ready', 'failed')),
  mime_type text,
  file_size_bytes bigint,
  uploaded_at timestamptz not null default now()
);

create index if not exists memories_status_idx on public.memories (status);
create index if not exists memories_client_draft_key_idx on public.memories (client_draft_key);
create index if not exists media_memory_id_idx on public.media (memory_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists memories_updated_at on public.memories;
create trigger memories_updated_at
  before update on public.memories
  for each row execute function public.set_updated_at();

alter table public.memories enable row level security;
alter table public.media enable row level security;

-- No public policies: all writes via service role in Server Actions

insert into storage.buckets (id, name, public)
values
  ('memory-images', 'memory-images', true),
  ('memory-videos', 'memory-videos', true)
on conflict (id) do nothing;

create policy "Public read memory images"
on storage.objects for select
using (bucket_id = 'memory-images');

create policy "Public read memory videos"
on storage.objects for select
using (bucket_id = 'memory-videos');
