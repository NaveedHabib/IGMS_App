import messaging from "@react-native-firebase/messaging";
import Globals from "./Globals";
import axios from "axios";
import notifee, { AndroidImportance } from '@notifee/react-native';
import { setUnseenCount } from '../redux/notificationSlice';
import { setChatId, setChatRefresh, setMessageId, setUnseenChat } from "../redux/chatSlice";
import store from "../redux/store";

export default class Notifications {

  static setupNotificationListener = (dispatch: any) => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {

      Notifications.onDisplayNotification(remoteMessage, dispatch);

    });

    return unsubscribe;
  };

  static onDisplayNotification = async (remoteMessage: any, dispatch: any) => {
    if (remoteMessage?.data?.type == "ChatRefresh") {
      dispatch(setUnseenChat(remoteMessage.data.unseenChat));
      dispatch(setChatId(remoteMessage.data.chatId));
      dispatch(setChatRefresh());

      const currentchatId = store.getState().chat.currentchatId;
      const incomingChatId = remoteMessage.data.chatId;

      // Show notification only if user is NOT inside this chat
      if (!currentchatId || currentchatId !== incomingChatId) {
        await Notifications.displayNotification(remoteMessage);
      }
    }
    else if (remoteMessage?.data?.type === "ChatSeenMessage") {
      dispatch(setChatId(remoteMessage.data.chatId));
      dispatch(setMessageId(remoteMessage.data.messageId));
    }
    else {
      await Notifications.unseenNotificationCount(remoteMessage.data.userId, dispatch);
      await Notifications.displayNotification(remoteMessage);
    }
  }

  //Permission Cloud Messaging FCM Ends

  // 🔔 Show notification
  static displayNotification = async (remoteMessage: any) => {
    try {
      const channelId = await notifee.createChannel({
        id: "default",
        name: "Default Channel",
        importance: AndroidImportance.HIGH,
        sound: "default",
        vibration: true,
      });

      await notifee.displayNotification({
        title: remoteMessage?.notification?.title || "Notification",
        body: remoteMessage?.notification?.body || "",
        android: {
          channelId,
          pressAction: {
            id: "default",
          },
        },
        ios: {
          sound: "default",
        },
      });
    } catch (error) {
      console.log("Notification error:", error);
    }
  };

  static unseenNotificationCount = async (
    userid: string,
    dispatch: any
  ): Promise<void> => {
    try {
      const r = await axios.get(`${Globals.API_URL}Notification/UnseenNotificationsCount?userId=${userid}`);
      dispatch(setUnseenCount(r.data));
    } catch (error) {
      console.log("Error fetching unseen count:", error);
    }
  };

}

