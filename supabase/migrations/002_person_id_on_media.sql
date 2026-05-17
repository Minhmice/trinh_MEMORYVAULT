-- Gắn media rõ ràng với person (memories.id)
alter table public.media
  add column if not exists person_id uuid references public.memories(id) on delete cascade;

update public.media
set person_id = memory_id
where person_id is null;

create index if not exists media_person_id_idx on public.media (person_id);
