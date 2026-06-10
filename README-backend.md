**Servidor local (Node + MySQL/XAMPP)**

1) Instala dependencias del servidor:

```bash
cd server
npm install
```

2) Crea la base de datos en MySQL (XAMPP):

- Abre phpMyAdmin o usa la línea de comandos y ejecuta el SQL en `server/sql/schema_mysql.sql`.

3) Copia `.env.example` a `.env` dentro de `server/` y ajusta las credenciales MySQL y `JWT_SECRET`.

4) Levanta el servidor:

```bash
cd server
npm run dev
```

El servidor escucha por defecto en `http://localhost:4000` y expone los endpoints:

- `POST /api/auth/register` — crear usuario (body: email,password,full_name,is_admin)
- `POST /api/auth/login` — login (body: email,password) → devuelve JWT
- `GET /api/guests` — lista invitados
- `POST /api/guests` — crear invitado (body: id,full_name,table_number,qr_code)
- `PATCH /api/guests/:id` — actualizar invitado
- `POST /api/checkin` — marcar llegada (body: id)

Socket.IO: el servidor emite `guests_updated` y `arrival` en cada cambio.
