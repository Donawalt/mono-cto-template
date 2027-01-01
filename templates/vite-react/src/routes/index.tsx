import { createRoute, Link } from '@tanstack/react-router';
import { LoginForm } from '../components/LoginForm';
import { rootRouteRef } from './root';

export const indexRoute = createRoute({
  getParentRoute: () => rootRouteRef,
  path: '/',
  component: HomePage,
});

function HomePage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-gray-900">MyApp</h1>
        <p className="text-gray-600 mt-2">
          React 18 + Vite + TanStack Router/Query.{' '}
          <Link to="/users" className="text-blue-600 underline">
            View users
          </Link>
        </p>
      </header>
      <LoginForm />
    </main>
  );
}
