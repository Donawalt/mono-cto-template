import { createRootRoute, Outlet } from '@tanstack/react-router';

export const rootRouteRef = createRootRoute({
  component: () => (
    <div className="min-h-screen bg-gray-50">
      <Outlet />
    </div>
  ),
});
