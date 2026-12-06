-- 054 · Nuevos precios del servicio Mixto (06/12/2026): 99 € al mes, 279 € el trimestre, 535 € el semestre.
-- Los enlaces de Stripe anteriores (89, 250 y 480 €) quedan desactivados; estos son los nuevos.
update public.tariffs set price = 99,  pay_link = 'https://buy.stripe.com/cNidR88m3f6l2lPeH70Ba09' where plan = 'Mensual Mixto';
update public.tariffs set price = 279, pay_link = 'https://buy.stripe.com/4gMeVcaub8HXf8B9mN0Ba0a' where plan = 'Trimestral Mixto';
update public.tariffs set price = 535, pay_link = 'https://buy.stripe.com/aFa7sK6dV9M1aSleH70Ba0b' where plan = 'Semestral Mixto';

-- Fichas de cliente que tenían guardado un enlace antiguo del Mixto: pasan al nuevo.
-- (Los clientes con precio pactado no tienen enlace, así que no se tocan.)
update public.clients set pay_link = 'https://buy.stripe.com/cNidR88m3f6l2lPeH70Ba09' where pay_link = 'https://buy.stripe.com/28E9AS59R6zP9OhbuV0Ba02';
update public.clients set pay_link = 'https://buy.stripe.com/4gMeVcaub8HXf8B9mN0Ba0a' where pay_link = 'https://buy.stripe.com/6oU9AS45N8HX4tXfLb0Ba05';
update public.clients set pay_link = 'https://buy.stripe.com/aFa7sK6dV9M1aSleH70Ba0b' where pay_link = 'https://buy.stripe.com/5kQeVc8m34rH9OhaqR0Ba08';
