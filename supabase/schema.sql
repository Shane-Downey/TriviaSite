create table if not exists public.high_scores (
  user_id uuid not null references auth.users (id) on delete cascade,
  category text not null check (char_length(category) between 1 and 80),
  score integer not null check (score >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, category)
);

alter table public.high_scores enable row level security;

create policy "Users can read their own high scores"
  on public.high_scores for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert their own high scores"
  on public.high_scores for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own high scores"
  on public.high_scores for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create or replace function public.save_high_score(p_category text, p_score integer)
returns table (previous_score integer, best_score integer, is_new_best boolean)
language plpgsql
security invoker
set search_path = public
as $$
declare
  current_score integer;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if p_category is null or char_length(p_category) not between 1 and 80 or p_score is null or p_score < 0 then
    raise exception 'Invalid score';
  end if;

  select hs.score into current_score
  from public.high_scores as hs
  where hs.user_id = auth.uid() and hs.category = p_category
  for update;

  current_score := coalesce(current_score, 0);

  insert into public.high_scores (user_id, category, score)
  values (auth.uid(), p_category, p_score)
  on conflict (user_id, category) do update
    set score = greatest(public.high_scores.score, excluded.score), updated_at = now()
  returning public.high_scores.score into best_score;

  previous_score := current_score;
  is_new_best := p_score > current_score;
  return next;
end;
$$;

grant execute on function public.save_high_score(text, integer) to authenticated;