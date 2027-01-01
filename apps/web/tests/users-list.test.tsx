import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { UsersList } from '../src/components/UsersList';
import { demoUsers } from '../src/data/demo';
import { ApiUserSchema, formatCreatedAt } from '../src/types';

describe('UsersList', () => {
  it('renders a card per user', () => {
    render(<UsersList users={demoUsers} />);
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
    expect(screen.getByText('Grace Hopper')).toBeInTheDocument();
  });

  it('renders an empty state', () => {
    render(<UsersList users={[]} />);
    expect(screen.getByText('No users found')).toBeInTheDocument();
  });
});

describe('ApiUserSchema', () => {
  it('accepts the wire format (createdAt as ISO string)', () => {
    const parsed = ApiUserSchema.parse(demoUsers[0]);
    expect(parsed.createdAt).toBe('2024-01-15T09:30:00.000Z');
  });

  it('rejects a Date object in createdAt (wire type is string)', () => {
    expect(
      ApiUserSchema.safeParse({ ...demoUsers[0], createdAt: new Date() }).success
    ).toBe(false);
  });

  it('formatCreatedAt formats an ISO string without crashing', () => {
    expect(formatCreatedAt(demoUsers[0].createdAt)).toMatch(/\d/);
  });
});
