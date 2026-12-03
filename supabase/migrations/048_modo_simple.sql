-- 048 · Modo simple por cliente (personas mayores o poco familiarizadas con el móvil)
-- El entrenador lo activa en la ficha del cliente: Inicio con un solo botón y entreno de una serie cada vez.
alter table public.clients add column if not exists simple_mode boolean not null default false;
