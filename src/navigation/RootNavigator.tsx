import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';
import { BookDetailScreen } from '../features/books/BookDetailScreen';
import { useAppDispatch, useAppSelector } from '../app/store';
import { initAuth } from '../features/auth/authSlice';
import { initFavourites } from '../features/favourites/favouritesSlice';
import { LoadingView } from '../components';
import { useTheme } from '../theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isDark } = useTheme();
  const { isAuthenticated, isLoading } = useAppSelector((state) => state.auth);

  useEffect(() => {
    // Check Keystore/Keychain for persisted token and load favourites
    dispatch(initAuth());
    dispatch(initFavourites());
  }, [dispatch]);

  if (isLoading) {
    return <LoadingView message="Restoring ReadList session..." />;
  }

  return (
    <>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabNavigator} />
            <Stack.Screen
              name="BookDetails"
              component={BookDetailScreen}
              options={{
                animation: 'slide_from_right',
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </>
  );
};
