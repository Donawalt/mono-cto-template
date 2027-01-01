import { createRoute, Link } from '@tanstack/react-router';
import { useUsers } from '../api/client';
import { UsersList } from '../components/UsersList';
import { rootRouteRef } from './root';

export const usersRoute = createRoute({
  getParentRoute: () => rootRouteRef,
  path: '/users',
  component: UsersPage,
});

function UsersPage() {
  const { data: users, isLoading, isError } = useUsers();

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 space-y-6">
      <header className="flex items-baseline justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Users</h1>
        <Link to="/" className="text-blue-600 underline">
          Back home
        </Link>
      </header>
      {isLoading && <p className="text-gray-500">Loading…</p>}
      {isError && <p className="text-red-600">Could not load users.</p>}
      {users && <UsersList users={users} />}
    </main>
  );
}
