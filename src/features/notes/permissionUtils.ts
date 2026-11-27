import { Alert, PermissionsAndroid, Platform } from 'react-native';

/**
 * Handles runtime permission requests for Camera and Media/Gallery.
 * Gracefully informs the user if permissions are denied.
 */
export async function requestCameraPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;

  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.CAMERA,
      {
        title: 'Camera Access Needed',
        message:
          'ReadList needs access to your camera so you can take and attach photos to your favourite books.',
        buttonPositive: 'Allow',
        buttonNegative: 'Cancel',
      }
    );

    if (granted === PermissionsAndroid.RESULTS.GRANTED) {
      return true;
    } else {
      Alert.alert(
        'Permission Denied',
        'Camera permission was denied. You can enable it in your device settings to attach photos.'
      );
      return false;
    }
  } catch (err) {
    console.warn('Error requesting camera permission:', err);
    return false;
  }
}

export async function requestGalleryPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;

  try {
    // Android 13+ (API 33+) uses READ_MEDIA_IMAGES
    const permission =
      Platform.Version >= 33
        ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
        : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;

    const granted = await PermissionsAndroid.request(permission, {
      title: 'Photo Library Access Needed',
      message:
        'ReadList needs access to your photos so you can choose an image for your book notes.',
      buttonPositive: 'Allow',
      buttonNegative: 'Cancel',
    });

    if (granted === PermissionsAndroid.RESULTS.GRANTED) {
      return true;
    } else {
      Alert.alert(
        'Permission Denied',
        'Photo gallery permission was denied. You can enable it in device settings to attach photos.'
      );
      return false;
    }
  } catch (err) {
    console.warn('Error requesting gallery permission:', err);
    return false;
  }
}
