import React, { useEffect, useState } from "react";
import AppNavigator from "./src/screens/AppNavigator";
import "react-native-gesture-handler";
import { Alert, Linking, Platform } from "react-native";
import axios from "axios";
import Globals from "./modules/Globals";
import Helpers from "./modules/Helpers";
import { useDispatch, useSelector } from 'react-redux';
import loginModel from "./sysmodels/loginModel";
import AsyncStorage from "@react-native-async-storage/async-storage";
import ActiveEventModel from "./sysmodels/activeEventModel";
import Permissions from "./modules/Permissions";
import Notifications from "./modules/Notifications";
import { setUnseenChat } from "./redux/chatSlice";
import Translation from "./modules/Translation";

function App(): React.JSX.Element {
  const [loggedData, setLoggedinData] = useState<loginModel>();

  const dispatch = useDispatch();

  useEffect(() => {
    const checkLoggedIn = async () => {
      const loggedData: loginModel = await Helpers.GetLoggedData();
      if (loggedData) {
        setLoggedinData(loggedData);
        GetEvent(loggedData);
      }
    };
    checkLoggedIn();
  }, []);

  useEffect(() => {
    Translation.syncTranslations();
  }, []);

  useEffect(() => {
    Permissions.requestNotificationPermission();
    Notifications.setupNotificationListener(dispatch);
  }, []);

  useEffect(() => {
    const loadUnseenCount = async () => {
      if (loggedData) {
        await Notifications.unseenNotificationCount(loggedData.id, dispatch);
        ChatUnseenCount();
      }
    };

    loadUnseenCount();
  }, [loggedData]);

  function ChatUnseenCount() {
    axios.get(`${Globals.API_URL}Chat/ChatUnSeenCount?userid=${loggedData?.id}`).then((r: any) => {
      const response: number = r.data;
      dispatch(setUnseenChat(response));
    })
  }

  function GetEvent(model: loginModel) {
    axios.get(`${Globals.API_URL}generic/GetEvent?id=${model.event.UniqueId}`).then((r: any) => {
      const response: ActiveEventModel = r.data;
      var data = model;
      data.event = response;

      AsyncStorage.removeItem(Globals.COOKIE_ID);
      AsyncStorage.setItem(Globals.COOKIE_ID, JSON.stringify(data));

      setLoggedinData(data);

      if (data.event.AppVersion) {
        if (Platform.OS == "android") {
          if (Globals.Android_App_Version != data.event.AppVersion.AndroidVersion) {
            Alert.alert(
              "App Update Available",
              "A new version of the app is now available. Please update to enjoy improved performance, new features, and bug fixes.",
              [
                {
                  text: "Update Now", onPress: () => {
                    Linking.openURL(data.event.AppVersion.PlayStoreLink)
                  }
                },
              ]
            );
          }
        }
        else {
          if (Globals.IOS_App_Version != data.event.AppVersion.IOSVersion) {
            Alert.alert(
              "App Update Available",
              "A new version of the app is now available. Please update to enjoy improved performance, new features, and bug fixes.",
              [
                {
                  text: "Update Now", onPress: () => {
                    Linking.openURL(data.event.AppVersion.AppStoreLink)
                  }
                },
              ]
            );
          }
        }
      }
    })
  }

  return (
    <AppNavigator />
  );
}

export default App;