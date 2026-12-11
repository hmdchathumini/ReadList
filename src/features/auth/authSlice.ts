import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { AuthState, User } from '../../types/auth';
import { LoginFormValues, RegisterFormValues } from '../auth/schemas';
import {
  clearAuthToken,
  clearCachedUserProfile,
  getAuthToken,
  getCachedUserProfile,
  saveAuthToken,
  saveCachedUserProfile,
} from '../../storage/keychain';
import { fetchCurrentUser, loginWithDummyJson, registerWithDummyJson } from '../../api/authApi';

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true, // true on startup while checking keychain
  error: null,
};

export const initAuth = createAsyncThunk('auth/initAuth', async (_, { rejectWithValue }) => {
  try {
    const token = await getAuthToken();
    if (!token) return null;

    const cachedUser = await getCachedUserProfile();
    if (cachedUser) {
      return { token, user: cachedUser };
    }

    const liveUser = await fetchCurrentUser(token);
    await saveCachedUserProfile(liveUser);
    return { token, user: liveUser };
  } catch (err: any) {
    await clearAuthToken();
    await clearCachedUserProfile();
    return rejectWithValue(err.message || 'Session expired');
  }
});

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials: LoginFormValues, { rejectWithValue }) => {
    try {
      const result = await loginWithDummyJson(credentials.username, credentials.password);
      await saveAuthToken(result.token);
      await saveCachedUserProfile(result.user);
      return result;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Login failed');
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (payload: RegisterFormValues, { rejectWithValue }) => {
    try {
      const user = await registerWithDummyJson({
        firstName: payload.firstName,
        lastName: payload.lastName,
        email: payload.email,
        username: payload.username,
        password: payload.password,
      });
      return user;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Registration failed');
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logoutUser', async () => {
  await clearAuthToken();
  await clearCachedUserProfile();
  return null;
});

export const updateUserProfile = createAsyncThunk(
  'auth/updateUserProfile',
  async (
    updates: Partial<Pick<User, 'firstName' | 'lastName' | 'username' | 'email' | 'image'>>,
    { getState, rejectWithValue }
  ) => {
    try {
      const state = getState() as { auth: AuthState };
      if (!state.auth.user) {
        return rejectWithValue('No active user session found');
      }

      const updatedUser: User = {
        ...state.auth.user,
        ...updates,
      };
      await saveCachedUserProfile(updatedUser);
      return updatedUser;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to update profile');
    }
  }
);

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // initAuth
    builder.addCase(initAuth.pending, (state) => {
      state.isLoading = true;
    });
    builder.addCase(initAuth.fulfilled, (state, action) => {
      state.isLoading = false;
      if (action.payload) {
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
      } else {
        state.isAuthenticated = false;
      }
    });
    builder.addCase(initAuth.rejected, (state) => {
      state.isLoading = false;
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
    });

    // loginUser
    builder.addCase(loginUser.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(loginUser.fulfilled, (state, action) => {
      state.isLoading = false;
      state.isAuthenticated = true;
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.error = null;
    });
    builder.addCase(loginUser.rejected, (state, action) => {
      state.isLoading = false;
      state.isAuthenticated = false;
      state.error = (action.payload as string) || 'Authentication failed';
    });

    // logoutUser
    builder.addCase(logoutUser.fulfilled, (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = null;
    });

    // updateUserProfile
    builder.addCase(updateUserProfile.fulfilled, (state, action) => {
      state.user = action.payload;
      state.error = null;
    });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
