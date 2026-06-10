# Setup rápido del backend (MySQL / XAMPP)

Esto explica cómo aplicar el esquema y crear un usuario admin para el backend local.

1) Copiar `.env.example` → `.env` y ajustar credenciales:

```
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=quince_invitados
JWT_SECRET=change_this_secret
```

2) Crear la base de datos y tablas (usando MySQL CLI o phpMyAdmin):

From project root:

```bash
cd server/sql
mysql -u root -p < schema_mysql.sql
```

O abrir `server/sql/schema_mysql.sql` en phpMyAdmin y ejecutarlo.

3) Insertar admin:

- Opción A — usar el script Node (recomendado):

```bash
cd server
npm install   # si no lo has hecho aún
node scripts/seedAdmin.js admin@example.com StrongPass123 "Admin Name"
```

El script leerá la conexión desde `server/.env` y creará un usuario admin con contraseña hasheada.

- Opción B — usar SQL manual (no recomendado):

Editar `server/sql/seed_admin.sql` y reemplazar el hash por un bcrypt válido, luego ejecutar:

```bash
mysql -u root -p quince_invitados < server/sql/seed_admin.sql
```

4) Iniciar el servidor (desde `server/`):

```bash
cd server
npm install
npm run dev
```

5) Iniciar frontend y probar:

```bash
# desde la raíz del proyecto
npm install
npm run dev
# abrir http://localhost:5174 y loguear con admin@example.com
```

Notas:
- Cambia `JWT_SECRET` antes de usar en producción.
- Si usas XAMPP/PhpMyAdmin, asegúrate de que MySQL esté corriendo y que el usuario tenga permisos para crear DB.

6) Importante para QR públicos

- Si vas a desplegar la aplicación y quieres que los QR que genera el admin apunten a la página pública del invitado, define en el hosting del frontend la variable de entorno `VITE_APP_URL` con la URL pública del sitio (sin barra final). Por ejemplo:

```
VITE_APP_URL=https://invitados.midominio.com
```

- Durante el registro de un invitado el frontend genera un QR con la URL: `VITE_APP_URL/guest/<id>` (si `VITE_APP_URL` no está definida, usa `window.location.origin` en tiempo de ejecución). Asegúrate de que la URL resultante sea accesible públicamente para que los códigos funcionen fuera de tu red local.

- Si usas Vercel/Netlify/Render, añade `VITE_APP_URL` en la sección de variables del proyecto para que las futuras builds generen los QR correctos.
