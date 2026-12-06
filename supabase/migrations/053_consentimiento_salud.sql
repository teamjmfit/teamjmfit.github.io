-- 053 · Consentimiento explícito para datos de salud en el formulario de captación (06/12/2026)
-- El formulario pide dos casillas: privacidad y consentimiento explícito (art. 9.2.a RGPD) para los datos de salud
-- que el contacto escriba (lesiones, molestias…). Se guarda con fecha. Idempotente.

alter table public.referrals add column if not exists consent_at timestamptz;
alter table public.referrals add column if not exists health_consent boolean not null default false;
alter table public.referrals add column if not exists health_consent_at timestamptz;
update public.referrals set consent_at = created_at where consent_at is null and consent;

-- Nueva versión con p_health_consent (sin valor por defecto, así no choca con la de 052, que sigue valiendo para páginas en caché)
create or replace function public.submit_lead(p_code text, p_name text, p_contact text, p_goal text, p_service text, p_experience text,
                                              p_days int, p_message text, p_consent boolean, p_health_consent boolean, p_hp text default null)
returns uuid language plpgsql volatile security definer set search_path = public as $$
declare nid uuid;
begin
  if coalesce(p_hp, '') <> '' then return gen_random_uuid(); end if;      -- campo trampa para bots
  if not coalesce(p_health_consent, false) then raise exception 'Hace falta el consentimiento para los datos de salud'; end if;
  nid := public.submit_lead(p_code, p_name, p_contact, p_goal, p_service, p_experience, p_days, p_message, p_consent, null::text);
  update public.referrals set consent_at = now(), health_consent = true, health_consent_at = now() where id = nid;
  return nid;
end $$;

-- La de 052 también deja la fecha del consentimiento general
create or replace function public._referral_consent_at() returns trigger language plpgsql as $$
begin
  if new.consent and new.consent_at is null then new.consent_at := now(); end if;
  return new;
end $$;
drop trigger if exists referrals_consent_at on public.referrals;
create trigger referrals_consent_at before insert on public.referrals for each row execute function public._referral_consent_at();

revoke all on function public.submit_lead(text, text, text, text, text, text, int, text, boolean, boolean, text) from public;
grant execute on function public.submit_lead(text, text, text, text, text, text, int, text, boolean, boolean, text) to anon, authenticated;
notify pgrst, 'reload schema';
