import { Alert, Linking, PermissionsAndroid, Platform } from "react-native";
import messaging from "@react-native-firebase/messaging";
import { check, openSettings, PERMISSIONS, request, RESULTS } from "react-native-permissions";

export default class Permissions {

  static requestNotificationPermission = async () => {
    try {
      if (Platform.OS === "android") {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
        );

        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Permissions.showPermissionAlert();
        }
      } else {
        const authStatus = await messaging().requestPermission();

        const enabled =
          authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
          authStatus === messaging.AuthorizationStatus.PROVISIONAL;

        if (!enabled) {
          Permissions.showPermissionAlert();
        }
      }
    } catch (error) {
      console.log("Permission error:", error);
    }
  };

  static showPermissionAlert = () => {
    Alert.alert(
      "Notification Permission",
      "Please enable notification permission in settings.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Open Settings", onPress: () => Linking.openSettings() },
      ]
    );
  };


  static requestCameraPermissionAndroid = async (): Promise<boolean> => {
    try {
      if (Platform.OS !== "android") return true;

      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: "Camera Permission",
          message:
            "We need camera access to scan QR codes and capture photos.",
          buttonNeutral: "Ask Me Later",
          buttonNegative: "Cancel",
          buttonPositive: "Allow",
        }
      );

      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        return true;
      }

      if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
        Alert.alert(
          "Permission Required",
          "Camera access is permanently denied. Please enable it from device settings.",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Open Settings", onPress: () => Linking.openSettings() },
          ]
        );
        return false;
      }

      return false;

    } catch (error) {
      console.warn("Camera permission error:", error);
      return false;
    }
  };

  static requestCameraPermissionIOS = async () => {
    const permission = PERMISSIONS.IOS.CAMERA;

    const showSettingsAlert = () => {
      Alert.alert(
        "Permission Required",
        "Camera access is blocked. Please enable it from your device settings.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Open Settings", onPress: () => openSettings() },
        ]
      );
    };

    // Check current permission
    const currentStatus = await check(permission);

    if (currentStatus === RESULTS.GRANTED || currentStatus === RESULTS.LIMITED) {
      return true;
    }

    if (currentStatus === RESULTS.BLOCKED) {
      showSettingsAlert();
      return false;
    }

    // Request permission
    const result = await request(permission);

    switch (result) {
      case RESULTS.GRANTED:
      case RESULTS.LIMITED:
        return true;

      case RESULTS.BLOCKED:
        showSettingsAlert();
        return false;

      case RESULTS.DENIED:
      default:
        return false;
    }
  };
}

