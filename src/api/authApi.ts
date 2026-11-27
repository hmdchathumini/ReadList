import { User } from '../types/auth';

const DUMMY_JSON_BASE = 'https://dummyjson.com';

export interface LoginApiResult {
  user: User;
  token: string;
}

/**
 * Authenticates user via DummyJSON API.
 * Uses endpoint: POST https://dummyjson.com/auth/login
 */
export async function loginWithDummyJson(
  username: string,
  password: string
): Promise<LoginApiResult> {
  const response = await fetch(`${DUMMY_JSON_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: username.trim(),
      password: password.trim(),
      expiresInMins: 120,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Invalid username or password');
  }

  // DummyJSON returns accessToken (or token in older versions)
  const token = data.accessToken || data.token;
  if (!token) {
    throw new Error('Authentication succeeded but no token received');
  }

  const user: User = {
    id: data.id,
    username: data.username,
    email: data.email,
    firstName: data.firstName,
    lastName: data.lastName,
    gender: data.gender,
    image: data.image,
  };

  return { user, token };
}

/**
 * Simulates user registration via DummyJSON API.
 * Uses endpoint: POST https://dummyjson.com/users/add
 */
export async function registerWithDummyJson(payload: {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password: string;
}): Promise<User> {
  const response = await fetch(`${DUMMY_JSON_BASE}/users/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Registration failed');
  }

  return {
    id: data.id,
    username: data.username || payload.username,
    email: data.email || payload.email,
    firstName: data.firstName || payload.firstName,
    lastName: data.lastName || payload.lastName,
  };
}

/**
 * Validates token with DummyJSON.
 * Uses endpoint: GET https://dummyjson.com/auth/me
 */
export async function fetchCurrentUser(token: string): Promise<User> {
  const response = await fetch(`${DUMMY_JSON_BASE}/auth/me`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Session expired or invalid token');
  }

  const data = await response.json();
  return {
    id: data.id,
    username: data.username,
    email: data.email,
    firstName: data.firstName,
    lastName: data.lastName,
    gender: data.gender,
    image: data.image,
  };
}
