import React from 'react';
import Feather from 'react-native-vector-icons/Feather';

export interface AppIconProps {
  name: string;
  size?: number;
  color?: string;
}

/**
 * Universal Feather icon component.
 * Ensures the requirement "Feather icons for all icons" is strictly met.
 */
export const AppIcon: React.FC<AppIconProps> = ({ name, size = 20, color = '#1F2937' }) => {
  return <Feather name={name} size={size} color={color} />;
};
