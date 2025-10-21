import * as React from 'react';
import notifee, { AndroidImportance } from '@notifee/react-native';
import messaging from '@react-native-firebase/messaging';
import Login from '../screens/Login'; // Adjust the path as necessary
import Dashboard from './Dashboard';
import OTPVerfication from './Login/otp-verification';
import Profile from './Profile';
import ProfileView from './Profile/view';
import Partners from './Partners';
import PartnersDetail from './Partners/detail';
import Sponsors from './Sponsors';
import SponsorsDetail from './Sponsors/detail';
import Speakers from './Speakers';
import SpeakersDetail from './Speakers/detail';
import Exhibitors from './Exhibitors';
import ExhibitorsDetail from './Exhibitors/detail';
import Attendees from './Attendees';
import AttendeesDetail from './Attendees/detail';
import MeetingDetail from './Meeting/detail';
import CreateMeeting from './Meeting/create';
import EditMeeting from './Meeting/edit';
import Networking from './Networking';
import Notifications from './Notifications';
import NotificationDetail from './Notifications/detail';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import Agenda from './Agenda';
import AgendaDetail from './Agenda/detail';
import Events from './Events';
import IframeScreen from './IframeScreen';
import Contacts from './Contacts';

export type RootStackParamList = {
  [key: string]: object | undefined;
};
const Stack = createStackNavigator();

const AppNavigator = () => {

  React.useEffect(() => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {

      const title =
        typeof remoteMessage.notification?.title === 'string'
          ? remoteMessage.notification.title
          : JSON.stringify(remoteMessage.notification?.title || 'New Notification');

      const body =
        typeof remoteMessage.notification?.body === 'string'
          ? remoteMessage.notification.body
          : JSON.stringify(remoteMessage.notification?.body || '');

      // Ignore if message already contains a notification (Firebase already displayed it)
      if (remoteMessage.notification) {
        console.log('Notification already shown by Firebase.');
        return;
      }

      await notifee.displayNotification({
        title,
        body,
        android: {
          channelId: 'default',
          smallIcon: 'ic_launcher',
          pressAction: { id: 'default' },
        },
        data: remoteMessage.data,
      });
    });

    return unsubscribe;
  }, []);


  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Events">
        <Stack.Screen name="Events" component={Events} options={{ headerShown: false }} />
        <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
        <Stack.Screen name="OTPVerfication" component={OTPVerfication} options={{ headerShown: false }} />
        <Stack.Screen name="Dashboard" component={Dashboard} options={{ headerShown: false }} />
        <Stack.Screen name="Profile" component={Profile} options={{ headerShown: false }} />
        <Stack.Screen name="ProfileView" component={ProfileView} options={{ headerShown: false }} />
        <Stack.Screen name="Agenda" component={Agenda} options={{ headerShown: false }} />
        <Stack.Screen name="AgendaDetail" component={AgendaDetail} options={{ headerShown: false }} />
        <Stack.Screen name="Partners" component={Partners} options={{ headerShown: false }} />
        <Stack.Screen name="PartnersDetail" component={PartnersDetail} options={{ headerShown: false }} />
        <Stack.Screen name="Sponsors" component={Sponsors} options={{ headerShown: false }} />
        <Stack.Screen name="SponsorsDetail" component={SponsorsDetail} options={{ headerShown: false }} />
        <Stack.Screen name="Speakers" component={Speakers} options={{ headerShown: false }} />
        <Stack.Screen name="SpeakersDetail" component={SpeakersDetail} options={{ headerShown: false }} />
        <Stack.Screen name="Exhibitors" component={Exhibitors} options={{ headerShown: false }} />
        <Stack.Screen name="ExhibitorsDetail" component={ExhibitorsDetail} options={{ headerShown: false }} />
        <Stack.Screen name="Attendees" component={Attendees} options={{ headerShown: false }} />
        <Stack.Screen name="AttendeesDetail" component={AttendeesDetail} options={{ headerShown: false }} />
        <Stack.Screen name="MeetingDetail" component={MeetingDetail} options={{ headerShown: false }} />
        <Stack.Screen name="CreateMeeting" component={CreateMeeting} options={{ headerShown: false }} />
        <Stack.Screen name="EditMeeting" component={EditMeeting} options={{ headerShown: false }} />
        <Stack.Screen name="Networking" component={Networking} options={{ headerShown: false }} />
        <Stack.Screen name="Notifications" component={Notifications} options={{ headerShown: false }} />
        <Stack.Screen name="NotificationDetail" component={NotificationDetail} options={{ headerShown: false }} />
        <Stack.Screen name="IframeScreen" component={IframeScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Contacts" component={Contacts} options={{ headerShown: false }} />

      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;