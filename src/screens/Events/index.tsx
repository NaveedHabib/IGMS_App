import { Button, Text, View, TouchableOpacity, Image, TextInput, Alert, Linking, Platform, KeyboardAvoidingView, TouchableWithoutFeedback, Keyboard, ScrollView, SafeAreaView, StatusBar } from "react-native";
import styles from "../../assets/styles/login";
import React, { useEffect, useState } from "react";
import axios from "axios";
import Globals from "../../../modules/Globals";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../AppNavigator";
import Helpers from "../../../modules/Helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import LoaderComponent from "../../components/LoaderComponent";
import { PermissionsAndroid } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import Variables from "../../../modules/Variables";
import { BoxImage } from "../../components/ImageComponent";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Events'>;

export default function Events() {
    const navigation = useNavigation<NavigationProp>();

    const [AtiveEvents, setAtiveEvents] = useState<Array<ActiveEventModel>>();
    const [isLoaded, setIsLoaded] = useState(false);

    const insets = useSafeAreaInsets();
    // Choose the desired text color based on your background
    const barStyle = 'default';

    //Permission Cloud Messaging FCM Starts

    useEffect(() => {
        if (Platform.OS == "android") {
            requestPermissionAndroid();
        }
        else {
            requestPermissionIOS();
        }

    }, []);

    const requestPermissionIOS = async () => {
        const authStatus = await messaging().requestPermission();
        const enabled =
            authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
            authStatus === messaging.AuthorizationStatus.PROVISIONAL;

        // if (enabled) {
        //     Helpers.GetFCMAccessToken();
        // }
    }

    const requestPermissionAndroid = async () => {
        const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );

        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
            // Alert.alert("Permission Granted");
            // Helpers.GetFCMAccessToken();
            //    getToken();
        } else if (granted === PermissionsAndroid.RESULTS.DENIED) {
            // Alert.alert("Permission Denied. Please allow notifications.");
        } else if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
            Alert.alert(
                "Permission Denied Permanently",
                "You have denied this permission permanently. Enable it from app settings.",
                [
                    { text: "Cancel", style: "cancel" },
                    { text: "Open Settings", onPress: () => Linking.openSettings() },
                ]
            );
        }
    }

    //Permission Cloud Messaging FCM Ends


    useEffect(() => {
        if (AsyncStorage) {
            const checkLoggedIn = async () => {
                const loggedData = await Helpers.GetLoggedData(); // Await the async function
                if (loggedData) {
                    navigation.replace("Dashboard"); // Navigate if data exists
                }
            };
            checkLoggedIn();
        }
    }, [AsyncStorage]);

    useEffect(() => {
        axios.get(`${Globals.API_URL}Generic/Events?name=${Globals.App_Name}`).then((r: any) => {
            const response: Array<ActiveEventModel> = r.data;
            setAtiveEvents(response);
            setIsLoaded(true);
        })
    }, [])

    return (
        <>
            <View
                style={{
                    backgroundColor: Variables.PrimaryColor
                }}
            >
                {Platform.OS === 'ios' ? (
                    <>
                        <View
                            style={{
                                height: insets.top, // Use safe area inset for correct height
                                backgroundColor: Variables.PrimaryColor,
                            }}
                        />

                        <StatusBar
                            barStyle={barStyle}
                            backgroundColor={Variables.PrimaryColor} // This only works on Android
                            translucent={true} // Set to true to allow content to flow under on Android
                        />
                    </>
                ) : (
                    <StatusBar
                        barStyle={barStyle}
                        backgroundColor={Variables.PrimaryColor} // Works only on Android
                        translucent={false}
                    />
                )
                }
            </View>

            <Text style={[styles.buttonTab, styles.buttonTabActive, { textAlign: "left", marginBottom: 5 }]}>Active Events</Text>

            <View style={[styles.container]}>

                <ScrollView>

                    {
                        AtiveEvents?.map((m: any, index: number) => {
                            var item: ActiveEventModel = m;

                            return (
                                <TouchableOpacity key={`exhibitor-${index}`} onPress={(e) => navigation.replace("Login", { eventId: item.EventId })}>

                                    <View style={styles.partnerWrap}>
                                        {
                                            BoxImage(item.Thumbnail, item.Name)
                                        }
                                        <View style={styles.partnerContent}>
                                            <Text style={styles.partnerContentName}>{item.Name}</Text>
                                            <Text style={styles.partnerContentSubName}>{item.Time}</Text>
                                            <Text style={styles.partnerContentSubName}>{item.Location}</Text>

                                            <View style={{
                                                flexDirection: 'row',
                                                marginTop: 5
                                            }}>
                                                {
                                                    item.WebsiteLink && (
                                                        <TouchableOpacity
                                                            onPress={(e) => {
                                                                Linking.openURL(item.WebsiteLink)
                                                            }}
                                                        >
                                                            <View
                                                                style={{
                                                                    backgroundColor: "#ff8521",
                                                                    marginRight: 5,
                                                                    borderRadius: 4,
                                                                    padding: 5,
                                                                    paddingLeft: 10,
                                                                    paddingRight: 10
                                                                }}
                                                            >
                                                                <Text style={{ color: "white", fontSize: 12, }}>Website</Text>
                                                            </View>
                                                        </TouchableOpacity>
                                                    )
                                                }

                                                {
                                                    item.RegistrationLink && (
                                                        <TouchableOpacity
                                                            onPress={(e) => {
                                                                Linking.openURL(item.RegistrationLink)
                                                            }}
                                                        >
                                                            <View
                                                                style={{
                                                                    backgroundColor: "#408cbe",
                                                                    marginRight: 5,
                                                                    borderRadius: 4,
                                                                    padding: 5,
                                                                    paddingLeft: 10,
                                                                    paddingRight: 10
                                                                }}
                                                            >
                                                                <Text style={{ color: "white", fontSize: 12, }}>Register Now</Text>
                                                            </View>
                                                        </TouchableOpacity>
                                                    )
                                                }

                                                {
                                                    item.EventId && (
                                                        <TouchableOpacity
                                                            onPress={(e) => {
                                                                navigation.replace("Login", { uniqueId: item.UniqueId })
                                                            }}
                                                        >
                                                            <View
                                                                style={{
                                                                    backgroundColor: "#3c9c6e",
                                                                    marginRight: 5,
                                                                    borderRadius: 4,
                                                                    padding: 5,
                                                                    paddingLeft: 10,
                                                                    paddingRight: 10
                                                                }}
                                                            >
                                                                <Text style={{ color: "white", fontSize: 12, }}>Mobile App</Text>
                                                            </View>
                                                        </TouchableOpacity>
                                                    )
                                                }

                                            </View>


                                        </View>
                                    </View>

                                </TouchableOpacity>
                            )
                        })
                    }


                </ScrollView>

            </View>
            {
                !isLoaded && (
                    <LoaderComponent />
                )
            }
            {/* </SafeAreaView> */}
        </>


    )
}