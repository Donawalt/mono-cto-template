export default function HomePage() {
  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 640, margin: '4rem auto', padding: '0 1rem' }}>
      <h1>MyApp — Next.js fullstack starter</h1>
      <p>
        App Router server components + server actions, jose HS256 session cookies from{' '}
        <code>@myapp/server-utils</code>, Drizzle via <code>@myapp/db</code>, zod contracts from{' '}
        <code>@myapp/types</code>.
      </p>
      <ul>
        <li>
          Health check: <code>GET /api/health</code>
        </li>
        <li>
          Server actions: <code>src/app/actions.ts</code> (register / login)
        </li>
        <li>
          DB: set <code>DATABASE_URL</code> to enable the Drizzle store (<code>src/lib/db.ts</code>)
        </li>
      </ul>
    </main>
  );
}
