# Credixa deployment

Credixa contains two separately deployed applications:

- `Frontend`: React/Vite, deployed to Vercel.
- `Backend`: Django API, deployed to a Python host such as Render or Railway.

## Backend

Create PostgreSQL and configure the variables in `Backend/.env.example`.
Set the service root directory to `Backend`.

```text
Build: pip install -r requirements.txt && python manage.py migrate
Start: gunicorn credixa.wsgi:application
```

Set the deployed domains:

```text
ALLOWED_HOSTS=your-backend-domain.example.com
CORS_ALLOWED_ORIGINS=https://your-project.vercel.app
CSRF_TRUSTED_ORIGINS=https://your-project.vercel.app
```

## Vercel frontend

Import the GitHub repository into Vercel:

```text
Root Directory: Frontend
Framework Preset: Vite
Build Command: npm run build
Output Directory: dist
```

Add this Vercel environment variable:

```text
VITE_API_URL=https://your-backend-domain.example.com/api
```

`Frontend/vercel.json` supplies the React Router SPA rewrite.

## Security

Never commit `.env`, SQLite databases, logs, virtual environments, or Python
cache files. Generate a new production `SECRET_KEY`; do not reuse one that has
previously appeared in Git history.
