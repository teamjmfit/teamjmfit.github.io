-- TEAM JMFIT · 050 · Arreglo de «Aplicar también a las semanas siguientes»
--   Supabase rechazaba «delete from _loads» (DELETE sin WHERE) y daba error al guardar.
--   Además ahora pasa también la marca de calentamiento y los músculos prioritarios.
begin;

create or replace function public.propagate_routine(p_routine uuid)
returns int language plpgsql security definer set search_path = public as $$
declare src public.routines; sw public.program_weeks; w public.program_weeks; t public.routines; tid uuid; prev uuid; n int := 0;
begin
  if not public.is_coach() then raise exception 'Solo el entrenador'; end if;
  select * into src from public.routines where id = p_routine;
  if not found or src.program_week_id is null then return 0; end if;
  select * into sw from public.program_weeks where id = src.program_week_id;
  for w in select * from public.program_weeks where program_id = sw.program_id and week_no > sw.week_no order by week_no loop
    select * into t from public.routines
     where program_week_id = w.id and (day is not distinct from src.day) and lower(name) = lower(src.name) limit 1;
    if not found then
      select * into t from public.routines where program_week_id = w.id and (day is not distinct from src.day) and position = src.position limit 1;
    end if;
    if found and exists (select 1 from public.sessions s where s.routine_id = t.id and s.finished_at is not null) then
      continue;                                   -- ya entrenada: no se cambia
    end if;
    if found then
      tid := t.id;
      update public.routines set name = src.name, day = src.day, notes = src.notes, prio_muscles = src.prio_muscles where id = tid;
    else
      insert into public.routines (client_id, name, day, position, notes, program_week_id, prio_muscles)
      values (src.client_id, src.name, src.day, src.position, src.notes, w.id, src.prio_muscles) returning id into tid;
    end if;
    -- cargas que ya tenía cada ejercicio en esa semana (por linaje)
    create temp table if not exists _loads (lineage_id uuid primary key, load_kg numeric) on commit drop;
    delete from _loads where true;   -- Supabase no deja DELETE sin WHERE
    insert into _loads select lineage_id, coalesce((base->>'load_kg')::numeric, load_kg) from public.routine_items
      where routine_id = tid on conflict do nothing;
    delete from public.routine_items where routine_id = tid;
    insert into public.routine_items (routine_id, client_id, exercise_id, exercise_name, media_url, position,
           sets, reps, reps_min, reps_max, load, load_kg, rest_sec, notes,
           lineage_id, target_rir, target_rpe, tempo, superset, progression, base, warmup)
    select tid, i.client_id, i.exercise_id, i.exercise_name, i.media_url, i.position,
           coalesce((i.base->>'sets')::int, i.sets), i.reps, i.reps_min, i.reps_max, i.load,
           coalesce(l.load_kg, (i.base->>'load_kg')::numeric, i.load_kg), i.rest_sec, i.notes,
           i.lineage_id, coalesce((i.base->>'target_rir')::numeric, i.target_rir), i.target_rpe, i.tempo, i.superset, i.progression, null, i.warmup
      from public.routine_items i left join _loads l on l.lineage_id = i.lineage_id
     where i.routine_id = src.id order by i.position;
    if w.kind in ('deload', 'intensity') then
      select id into prev from public.program_weeks where program_id = w.program_id and week_no < w.week_no order by week_no desc limit 1;
      perform public._apply_kind_routine(tid, w.kind, prev);
    end if;
    n := n + 1;
  end loop;
  return n;
end $$;
revoke execute on function public.propagate_routine(uuid) from public, anon;
grant execute on function public.propagate_routine(uuid) to authenticated;

commit;
