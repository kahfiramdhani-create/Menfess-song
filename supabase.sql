create table letters (
  id uuid primary key default gen_random_uuid(),
  to_name text not null check (char_length(to_name) between 1 and 40),
  from_name text check (char_length(from_name) <= 40),
  message text not null check (char_length(message) between 1 and 500),
  is_public boolean not null default true,
  track_id bigint not null,
  song_title text not null,
  artist text not null,
  artwork text,
  preview_url text not null,
  clip_start int not null default 0 check (clip_start between 0 and 20),
  reports int not null default 0,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
-- RLS aktif tanpa policy: tabel hanya bisa diakses server.
alter table letters enable row level security;

create function report_letter(letter_id uuid) returns void language sql as $$
  update letters set reports = reports + 1, hidden = (reports + 1 >= 5) where id = letter_id;
$$;
revoke execute on function report_letter(uuid) from public, anon, authenticated;
