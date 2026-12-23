create table public.questions (
  id bigint generated always as identity primary key,
  question text not null check (char_length(question) between 1 and 1000),
  email text check (char_length(email) <= 254),
  emailed boolean not null default false,
  created_at timestamptz not null default now()
);
-- RLS on with no policies: only the server function (service role) can read or write.
alter table public.questions enable row level security;
