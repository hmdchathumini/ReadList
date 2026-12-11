import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MainTabParamList } from '../types/navigation';
import { HomeScreen } from '../features/books/HomeScreen';
import { FavouritesScreen } from '../features/favourites/FavouritesScreen';
import { ProfileScreen } from '../features/auth/ProfileScreen';
import { useTheme } from '../theme';
import { AppIcon } from '../components';

const Tab = createBottomTabNavigator<MainTabParamList>();

const CompassIcon = ({ color, size }: { color: string; size?: number }) => (
  <AppIcon name="compass" size={size || 22} color={color} />
);

const HeartIcon = ({ color, size }: { color: string; size?: number }) => (
  <AppIcon name="heart" size={size || 22} color={color} />
);

const UserIcon = ({ color, size }: { color: string; size?: number }) => (
  <AppIcon name="user" size={size || 22} color={color} />
);

export const MainTabNavigator: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopColor: theme.border,
          borderTopWidth: 1,
          height: 58 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Discover',
          tabBarIcon: CompassIcon,
        }}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesScreen}
        options={{
          tabBarLabel: 'Wishlist',
          tabBarIcon: HeartIcon,
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: UserIcon,
        }}
      />
    </Tab.Navigator>
  );
};
