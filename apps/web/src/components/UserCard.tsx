import { formatCreatedAt, type ApiUser } from '../types';

interface UserCardProps {
  user: ApiUser;
  onClick?: () => void;
}

export function UserCard({ user, onClick }: UserCardProps) {
  return (
    <div
      className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-center space-x-4">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
            <span className="text-gray-600 font-semibold">
              {user.name.charAt(0).toUpperCase()}
            </span>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-semibold text-gray-900 truncate">
            {user.name}
          </h2>
          <p className="text-sm text-gray-600 truncate">
            {user.email}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-end">
        <span className="text-xs text-gray-500">
          {formatCreatedAt(user.createdAt)}
        </span>
      </div>
    </div>
  );
}
