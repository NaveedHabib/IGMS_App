import * as React from 'react';
import notifee, { AndroidImportance } from '@notifee/react-native';
import messaging from '@react-native-firebase/messaging';
import Login from '../screens/Login'; // Adjust the path as necessary
import Dashboard from './Dashboard';
import OTPVerfication from './Login/otp-verification';
import Profile from './Profile';
import Partners from './Partners';
import Sponsors from './Sponsors';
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
import NotificationDetail from './Notifications/detail';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import Agenda from './Agenda';
import AgendaDetail from './Agenda/detail';
import Events from './Events';
import IframeScreen from './IframeScreen';
import Contacts from './Contacts';
import Splash from './Splash';
import NotificationScreen from './Notifications';
import Chat from './Chat';
import ChatMessage from './Chat/message';

export type RootStackParamList = {
  [key: string]: object | undefined;
};
const Stack = createStackNavigator();

const AppNavigator = () => {

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Events">
        <Stack.Screen name="Events" component={Events} options={{ headerShown: false }} />
        <Stack.Screen name="Splash" component={Splash} options={{ headerShown: false }} />
        <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
        <Stack.Screen name="OTPVerfication" component={OTPVerfication} options={{ headerShown: false }} />
        <Stack.Screen name="Dashboard" component={Dashboard} options={{ headerShown: false }} />
        <Stack.Screen name="Profile" component={Profile} options={{ headerShown: false }} />
        <Stack.Screen name="Agenda" component={Agenda} options={{ headerShown: false }} />
        <Stack.Screen name="AgendaDetail" component={AgendaDetail} options={{ headerShown: false }} />
        <Stack.Screen name="Partners" component={Partners} options={{ headerShown: false }} />
        <Stack.Screen name="Sponsors" component={Sponsors} options={{ headerShown: false }} />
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
        <Stack.Screen name="NotificationScreen" component={NotificationScreen} options={{ headerShown: false }} />
        <Stack.Screen name="NotificationDetail" component={NotificationDetail} options={{ headerShown: false }} />
        <Stack.Screen name="IframeScreen" component={IframeScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Contacts" component={Contacts} options={{ headerShown: false }} />
        <Stack.Screen name="Chat" component={Chat} options={{ headerShown: false }} />
        <Stack.Screen name="ChatMessage" component={ChatMessage} options={{ headerShown: false }} />

      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;