-- Row Level Security (RLS) example for Supabase
-- Ejecutar esto en el SQL editor de Supabase DESPUÉS de crear las tablas.

-- Habilitar RLS en tablas relevantes
alter table public.guests enable row level security;
alter table public.arrival_history enable row level security;

-- Policy: permitir lectura a usuarios autenticados
create policy "authenticated_can_select_guests" on public.guests
  for select
  using ( auth.role() = 'authenticated' );

create policy "authenticated_can_select_history" on public.arrival_history
  for select
  using ( auth.role() = 'authenticated' );

-- Policy: permitir solo administradores (perfiles en admin_profiles) para insertar/actualizar/eliminar
create policy "admins_can_write_guests" on public.guests
  for all
  using ( exists (select 1 from public.admin_profiles ap where ap.id = auth.uid()) )
  with check ( exists (select 1 from public.admin_profiles ap where ap.id = auth.uid()) );

create policy "admins_can_write_history" on public.arrival_history
  for all
  using ( exists (select 1 from public.admin_profiles ap where ap.id = auth.uid()) )
  with check ( exists (select 1 from public.admin_profiles ap where ap.id = auth.uid()) );

-- Nota: después de aplicar estas políticas, solo los usuarios con una fila en `admin_profiles`
-- (id = auth.uid()) podrán modificar datos. Crea perfiles de admin desde SQL o la UI:
-- insert into public.admin_profiles (id, full_name) values ('<admin-uuid>', 'Admin Name');
