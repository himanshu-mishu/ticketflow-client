# Ticketflow client

React 19 + Vite frontend for the Ticketflow support workspace.

See the [project README](../README.md) for setup, environment variables, roles,
and API documentation.

```bash
npm install
cp .env.example .env   # optional
npm run dev
```

Scripts:

- `npm run dev` — start Vite at http://localhost:5173
- `npm run build` — production build
- `npm run lint` — ESLint
- `npm run preview` — preview the production build

The app expects the API at `VITE_API_URL` (default
`http://localhost:5001/api`) and relies on credentialed cookies, so the server
must allow the client origin via `CLIENT_ORIGIN`.
