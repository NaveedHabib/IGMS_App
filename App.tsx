import React, { useEffect } from 'react';
import AppNavigator from './src/screens/AppNavigator';
import 'react-native-gesture-handler';
import notifee from '@notifee/react-native';
import messaging from '@react-native-firebase/messaging';
import { Text } from 'react-native-gesture-handler';
import { KeyboardAvoidingView, Platform, SafeAreaView, View } from 'react-native';

function App(): React.JSX.Element {
  //Permission Cloud Messaging FCM Starts

  useEffect(() => {

    try {
      const unsubscribe = messaging().onMessage(async remoteMessage => {
        // Alert.alert('A new FCM message arrived!', JSON.stringify(remoteMessage));

        onDisplayNotification(remoteMessage);
      });

      return unsubscribe;
    }
    catch (e) {
    }

  }, []);


  const onDisplayNotification = async (remoteMessage: any) => {

    // Create a channel (required for Android)
    const channelId = await notifee.createChannel({
      id: 'default',
      name: 'Default Channel',
    });

    // Display a notification
    await notifee.displayNotification({
      title: remoteMessage.notification.title,
      body: remoteMessage.notification.body,
      android: {
        channelId,
        importance: 4,
        pressAction: {
          id: 'default',
        },
      },
    });
  }

  //Permission Cloud Messaging FCM Ends

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <SafeAreaView style={{ flex: 1 }}>

        <AppNavigator />

      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

export default App;
