-- 051 · Enlaces de pago de Stripe en las renovaciones (06/12/2026)
-- Cada tarifa puede llevar su enlace de pago (Stripe Payment Link: tarjeta, Apple Pay o Klarna en 3 plazos).
-- La app copia el enlace del plan de cada cliente en clients.pay_link (como pay_due / pay_plan / pay_amount)
-- y el cliente ve «Pagar ahora» en sus avisos de renovación; el WhatsApp de recordatorio también lo incluye.
-- Idempotente: se puede ejecutar más de una vez.

alter table public.tariffs add column if not exists pay_link text
  check (pay_link is null or (pay_link ~ '^https://' and length(pay_link) <= 300));
alter table public.clients add column if not exists pay_link text
  check (pay_link is null or (pay_link ~ '^https://' and length(pay_link) <= 300));

-- Precios nuevos y enlaces creados en Stripe el 06/12/2026 (las tarifas que no existan se crean)
insert into public.tariffs (plan, service, price, months, position, pay_link)
select v.plan, v.service, v.price, v.months, v.pos, v.link from (values
  ('Mensual Entreno',      'Entreno',    60, 1, 0, 'https://buy.stripe.com/dRm3cu45N2jzgcF0Qh0Ba00'),
  ('Mensual Nutrición',    'Nutrición',  50, 1, 1, 'https://buy.stripe.com/7sY00ifOvgap7G91Ul0Ba01'),
  ('Mensual Mixto',        'Mixto',      89, 1, 2, 'https://buy.stripe.com/28E9AS59R6zP9OhbuV0Ba02'),
  ('Trimestral Entreno',   'Entreno',   170, 3, 3, 'https://buy.stripe.com/9B614m0TBe2h7G97eF0Ba03'),
  ('Trimestral Nutrición', 'Nutrición', 140, 3, 4, 'https://buy.stripe.com/cNi14m7hZgap9Oh56x0Ba04'),
  ('Trimestral Mixto',     'Mixto',     250, 3, 5, 'https://buy.stripe.com/6oU9AS45N8HX4tXfLb0Ba05'),
  ('Semestral Entreno',    'Entreno',   320, 6, 6, 'https://buy.stripe.com/4gM7sK7hZcYdd0t42t0Ba06'),
  ('Semestral Nutrición',  'Nutrición', 265, 6, 7, 'https://buy.stripe.com/eVq14maubbU9e4x42t0Ba07'),
  ('Semestral Mixto',      'Mixto',     480, 6, 8, 'https://buy.stripe.com/5kQeVc8m34rH9OhaqR0Ba08')
) as v(plan, service, price, months, pos, link)
on conflict (plan) do update set price = excluded.price, pay_link = excluded.pay_link, service = excluded.service, months = excluded.months;
