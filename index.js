/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import 'react-native-gesture-handler';
import messaging from '@react-native-firebase/messaging';

try{
  messaging().setBackgroundMessageHandler(async remoteMessage => {
    debugger
    
        console.log('Message handled in the background!', remoteMessage);
      });
}
catch(e){

}


AppRegistry.registerComponent(appName, () => App);
