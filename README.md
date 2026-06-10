# Gestión de invitados - Fiesta 15 años

Proyecto frontend en React + Tailwind que usa Supabase para autenticación, base de datos y realtime.

Requisitos de entorno:

- Node 18+
- Crear un proyecto en Supabase y habilitar Auth (email/password).

Variables de entorno (usar `.env` o variables del entorno). Crea `.env` en la raíz o usa las variables del proveedor.

- `VITE_SUPABASE_URL` — URL pública de tu proyecto Supabase (ej. https://xyz.supabase.co)
- `VITE_SUPABASE_ANON_KEY` — llave `anon` pública (NO usar service_role en frontend)

Opcional (solo server-side):

- `SERVICE_ROLE_KEY` — clave `service_role` para tareas administrativas (usar solo en funciones server-side/edge)

Instalación y ejecución local:

```bash
cd "c:\\Users\\carlo\\Desktop\\shadia-15-años"
npm install
npm run dev
```

La app arrancará por defecto en http://localhost:5173 (Vite puede elegir otro puerto si 5173 está ocupado).

Notas importantes:

- Ejecuta primero `supabase/schema.sql` desde el SQL editor de Supabase para crear las tablas necesarias.
- (Opcional pero recomendado) Ejecuta `supabase/rls.sql` para habilitar RLS y políticas de ejemplo. Ajusta políticas según tu flujo.

- La autenticación de administradores usa Supabase Auth (email/password). Crear usuarios desde el panel o Signup.
- La app genera QR como un JSON con el `id` del invitado. Los QRs se pueden descargar/imprimir, y puedes exportar todos los QRs en ZIP desde el panel.
- El escáner usa la cámara del móvil (html5-qrcode) y registra llegada evitando doble ingreso.
- Realtime: la app escucha cambios en la tabla `guests` para mostrar actualizaciones en vivo.

Despliegue (Vercel / Netlify)

- Asegúrate de añadir las variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en el panel de tu proveedor.
- Build command: `npm run build`.
- Output folder: `dist` (Vite).

Recomendaciones de seguridad

- No expongas la `service_role` en el frontend. Para operaciones seguras (exportar datos, generación protegida), usa Supabase Edge Functions o un backend con la `service_role`.
- Configura RLS (archivo `supabase/rls.sql` incluido) y crea administradoras en `admin_profiles`.

Archivos relevantes

- `supabase/schema.sql` — esquema inicial (tablas).
- `supabase/rls.sql` — políticas RLS de ejemplo (ajustar antes de producción).
- `.env.example` — muestra variables de entorno necesarias.

Problemas comunes

- Si `npm install` falla por versiones, actualiza `package.json` o usa `npm install --legacy-peer-deps`.
- Para que la cámara funcione en móvil, sirve la app sobre HTTPS en producción.

Soporte adicional

Si quieres, puedo:

- Añadir `.env.example` (ya creado) y un script de deploy para Vercel.
- Crear una Edge Function de Supabase para exportar CSV/ZIP con la `service_role`.
- Ajustar las políticas RLS para tu flujo concreto.
