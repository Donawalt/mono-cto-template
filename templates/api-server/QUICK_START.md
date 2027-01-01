# QUICK_START — api-server

```bash
pnpm create-from-template api-server ../my-api
cd ../my-api
cp .env.example .env   # set AUTH_SECRET (min 32 chars); optionally DATABASE_URL
pnpm install
pnpm dev
```

Then:

```bash
curl http://localhost:3000/api/health
curl -X POST http://localhost:3000/api/auth/register \
  -H 'content-type: application/json' \
  -d '{"email":"a@b.co","name":"Ada","password":"correct horse battery staple"}'
# use the returned token:
curl http://localhost:3000/api/users -H "Authorization: Bearer <token>"
```

Open http://localhost:3000/docs for the Swagger UI.

Tests: `pnpm test`. Build: `pnpm build`. See README.md for the hosting matrix.
