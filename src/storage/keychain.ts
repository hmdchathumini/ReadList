import * as Keychain from 'react-native-keychain';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../types/auth';

const KEYCHAIN_SERVICE = 'com.readlist.auth';
const USER_PROFILE_STORAGE_KEY = '@readlist_user_profile';

/**
 * Stores the authentication token securely in Android Keystore / iOS Keychain.
 * Per assignment requirements: AsyncStorage/MMKV are not acceptable for tokens.
 */
export async function saveAuthToken(token: string): Promise<boolean> {
  try {
    await Keychain.setGenericPassword('auth_token', token, {
      service: KEYCHAIN_SERVICE,
      accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
    return true;
  } catch (error) {
    console.warn('Error saving auth token to Keychain:', error);
    return false;
  }
}

/**
 * Retrieves the authentication token from Keychain/Keystore.
 */
export async function getAuthToken(): Promise<string | null> {
  try {
    const credentials = await Keychain.getGenericPassword({
      service: KEYCHAIN_SERVICE,
    });
    if (credentials && credentials.password) {
      return credentials.password;
    }
    return null;
  } catch (error) {
    console.warn('Error reading auth token from Keychain:', error);
    return null;
  }
}

/**
 * Clears the auth token from Keychain/Keystore upon logout.
 */
export async function clearAuthToken(): Promise<boolean> {
  try {
    await Keychain.resetGenericPassword({
      service: KEYCHAIN_SERVICE,
    });
    return true;
  } catch (error) {
    console.warn('Error clearing auth token from Keychain:', error);
    return false;
  }
}

/**
 * Cache user profile metadata in AsyncStorage (non-sensitive info like name & avatar).
 */
export async function saveCachedUserProfile(user: User): Promise<void> {
  try {
    await AsyncStorage.setItem(USER_PROFILE_STORAGE_KEY, JSON.stringify(user));
  } catch (error) {
    console.warn('Error caching user profile:', error);
  }
}

export async function getCachedUserProfile(): Promise<User | null> {
  try {
    const json = await AsyncStorage.getItem(USER_PROFILE_STORAGE_KEY);
    return json ? JSON.parse(json) : null;
  } catch (error) {
    console.warn('Error reading cached user profile:', error);
    return null;
  }
}

export async function clearCachedUserProfile(): Promise<void> {
  try {
    await AsyncStorage.removeItem(USER_PROFILE_STORAGE_KEY);
  } catch (error) {
    console.warn('Error clearing cached user profile:', error);
  }
}
