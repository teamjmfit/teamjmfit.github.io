-- 052 · Embudo de captación (06/12/2026)
-- Un solo formulario en unete.html (con o sin código de referido) guarda el contacto en «referrals»
-- con más datos para preparar la primera conversación. Al final el contacto elige:
--   «empezar» (va al enlace de pago del plan elegido) o «llamada» (elige franja o reserva en Google Calendar).
-- Idempotente: se puede ejecutar más de una vez.

alter table public.referrals add column if not exists source text not null default 'referido';
alter table public.referrals add column if not exists service text check (service is null or char_length(service) <= 40);
alter table public.referrals add column if not exists experience text check (experience is null or char_length(experience) <= 40);
alter table public.referrals add column if not exists days_week smallint check (days_week is null or days_week between 1 and 7);
alter table public.referrals add column if not exists message text check (message is null or char_length(message) <= 500);
alter table public.referrals add column if not exists next_step text check (next_step is null or next_step in ('empezar', 'llamada', 'contacto'));
alter table public.referrals add column if not exists plan text check (plan is null or char_length(plan) <= 60);
alter table public.referrals add column if not exists call_pref text check (call_pref is null or char_length(call_pref) <= 80);
alter table public.referrals add column if not exists step_at timestamptz;
update public.referrals set source = 'web' where code is null and source = 'referido';

-- Alta desde la página pública. Devuelve el id (aleatorio) para poder guardar después la elección del paso final.
create or replace function public.submit_lead(p_code text, p_name text, p_contact text, p_goal text, p_service text, p_experience text,
                                              p_days int, p_message text, p_consent boolean, p_hp text default null)
returns uuid language plpgsql volatile security definer set search_path = public as $$
declare rc public.referral_codes; n int; nid uuid;
begin
  if coalesce(p_hp, '') <> '' then return gen_random_uuid(); end if;      -- campo trampa para bots
  if not coalesce(p_consent, false) then raise exception 'Hace falta aceptar la privacidad'; end if;
  if char_length(trim(coalesce(p_name, ''))) < 2 or char_length(trim(coalesce(p_contact, ''))) < 5 then raise exception 'Faltan datos'; end if;
  select * into rc from public.referral_codes where code = upper(trim(coalesce(p_code, '')));
  select count(*) into n from public.referrals where created_at > now() - interval '1 day' and lower(contact) = lower(trim(p_contact));
  if n >= 5 then raise exception 'Ya hemos recibido tus datos, Jorge te escribirá pronto'; end if;
  select count(*) into n from public.referrals where created_at > now() - interval '1 hour';
  if n >= 30 then raise exception 'Demasiadas solicitudes ahora mismo, inténtalo más tarde'; end if;
  delete from public.referrals where status <> 'cliente' and created_at < now() - interval '6 months';
  insert into public.referrals (referrer_client_id, code, name, contact, goal, consent, source, service, experience, days_week, message)
  values (rc.client_id, rc.code, left(trim(p_name), 80), left(trim(p_contact), 120), left(nullif(trim(coalesce(p_goal, '')), ''), 80), true,
          case when rc.code is null then 'web' else 'referido' end,
          left(nullif(trim(coalesce(p_service, '')), ''), 40), left(nullif(trim(coalesce(p_experience, '')), ''), 40),
          case when p_days between 1 and 7 then p_days end, left(nullif(trim(coalesce(p_message, '')), ''), 500))
  returning id into nid;
  return nid;
end $$;

-- Paso final: solo el que acaba de enviar el formulario (conoce el id) y durante 1 día
create or replace function public.lead_step(p_id uuid, p_step text, p_plan text default null, p_call text default null)
returns boolean language plpgsql volatile security definer set search_path = public as $$
begin
  if p_step not in ('empezar', 'llamada', 'contacto') then raise exception 'Opción no válida'; end if;
  update public.referrals set next_step = p_step, plan = left(nullif(trim(coalesce(p_plan, '')), ''), 60),
         call_pref = left(nullif(trim(coalesce(p_call, '')), ''), 80), step_at = now()
   where id = p_id and created_at > now() - interval '1 day' and status <> 'cliente';
  return found;
end $$;

revoke all on function public.submit_lead(text, text, text, text, text, text, int, text, boolean, text), public.lead_step(uuid, text, text, text) from public;
grant execute on function public.submit_lead(text, text, text, text, text, text, int, text, boolean, text), public.lead_step(uuid, text, text, text) to anon, authenticated;
notify pgrst, 'reload schema';
