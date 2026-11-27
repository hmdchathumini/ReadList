import authReducer, {
  clearAuthError,
  loginUser,
  logoutUser,
} from '../src/features/auth/authSlice';
import { AuthState } from '../src/types/auth';

describe('Auth Reducer (Redux Toolkit)', () => {
  const initialAuthState: AuthState = {
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
  };

  it('should handle loginUser.pending', () => {
    const state = authReducer(initialAuthState, { type: loginUser.pending.type });
    expect(state.isLoading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('should handle loginUser.fulfilled and authenticate user', () => {
    const payload = {
      token: 'jwt-dummy-token-xyz',
      user: {
        id: 1,
        username: 'emilys',
        email: 'emily@example.com',
        firstName: 'Emily',
        lastName: 'Johnson',
      },
    };

    const state = authReducer(initialAuthState, {
      type: loginUser.fulfilled.type,
      payload,
    });

    expect(state.isLoading).toBe(false);
    expect(state.isAuthenticated).toBe(true);
    expect(state.token).toBe('jwt-dummy-token-xyz');
    expect(state.user?.username).toBe('emilys');
  });

  it('should handle loginUser.rejected on invalid credentials', () => {
    const state = authReducer(initialAuthState, {
      type: loginUser.rejected.type,
      payload: 'Invalid username or password',
    });

    expect(state.isLoading).toBe(false);
    expect(state.isAuthenticated).toBe(false);
    expect(state.error).toBe('Invalid username or password');
  });

  it('should clear error with clearAuthError', () => {
    const errorState: AuthState = {
      ...initialAuthState,
      error: 'Some error',
    };
    const state = authReducer(errorState, clearAuthError());
    expect(state.error).toBeNull();
  });

  it('should handle logoutUser.fulfilled and clear authentication state', () => {
    const authenticatedState: AuthState = {
      user: {
        id: 1,
        username: 'emilys',
        email: 'emily@example.com',
        firstName: 'Emily',
        lastName: 'Johnson',
      },
      token: 'jwt-dummy-token-xyz',
      isAuthenticated: true,
      isLoading: false,
      error: null,
    };

    const state = authReducer(authenticatedState, {
      type: logoutUser.fulfilled.type,
    });

    expect(state.isAuthenticated).toBe(false);
    expect(state.token).toBeNull();
    expect(state.user).toBeNull();
  });
});
