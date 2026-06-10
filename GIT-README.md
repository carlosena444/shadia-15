Steps to push this project to GitHub and connect to Render

1. Prerequisitos

- Tener `git` instalado
- (Recomendado) Tener GitHub CLI `gh` instalado y autenticado: https://cli.github.com/

2. Crear el repo y subir el código (opción recomendada usando `gh`)

```bash
# desde la raíz del proyecto
bash scripts/push_to_github.sh nombre-del-repo "Descripción del repo"
```

Si no tienes `gh`, crea el repo manualmente en https://github.com/new y copia la URL remota.

3. Alternativa manual (sin script)

```bash
# inicializar repo
git init
git add .
git commit -m "Initial commit"
# crear repo en GitHub via web y copiar URL, luego:
git remote add origin <REMOTE_URL>
git branch -M main
git push -u origin main
```

4. Conectar Render (backend)

- Entra a https://render.com y crea una cuenta si no tienes.
- New → Web Service → Connect a GitHub Repo → selecciona el repo que subiste.
- Build Command: `npm install` (Render detecta Node); Start Command: `npm run start` o `node index.js`.
- En Environment, añade las variables que usa el proyecto (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`).

5. Comprobar el deploy

- Revisa los logs en Render y prueba:
  `curl https://<render-service-url>/api/health`

6. En Netlify (frontend)

- En Netlify dashboard añade `VITE_API_URL` (URL pública del backend) en Environment variables y redeploy.
