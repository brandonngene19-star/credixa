# Credixa frontend

React and Vite frontend for Credixa.

## Local development

```powershell
npm install
npm run dev
```

The development server proxies `/api` to Django on
`http://127.0.0.1:8000`.

## Production

Set the deployed API address:

```text
VITE_API_URL=https://your-backend.example.com/api
```

See the repository-level `DEPLOYMENT.md` for Vercel setup.
