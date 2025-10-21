import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, Image, SafeAreaView, Text, TouchableOpacity, View } from "react-native"
import styles from "../assets/styles/footer";
import { RootStackParamList } from "../screens/AppNavigator";
import messaging from '@react-native-firebase/messaging';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import Globals from "../../modules/Globals";
import Helpers from "../../modules/Helpers";
import React from "react";
import ActiveEventModel, { EventItemModel } from "../../sysmodels/activeEventModel";

type FooterProps = {
    userId: string;
    activeEvent?: ActiveEventModel;
};

export default function FooterComponent({ userId, activeEvent }: FooterProps) {
    type NavigationProp = StackNavigationProp<RootStackParamList, "Dashboard">;

    const navigation = useNavigation<NavigationProp>();

    const [notificationCount, setNotificationCount] = useState(0);

    useEffect(() => {
        if (userId) {
            unseenNotificationsCount(userId);
        }
    }, [userId]);

    //Permission Cloud Messaging FCM Starts

    useEffect(() => {
        const unsubscribe = messaging().onMessage(async remoteMessage => {
            // Alert.alert('A new FCM message arrived!', JSON.stringify(remoteMessage));
            onDisplayNotification(remoteMessage);
        });

        return unsubscribe;
    }, []);


    const onDisplayNotification = async (remoteMessage: any) => {
        // Create a channel (required for Android)
        unseenNotificationsCount(remoteMessage.data.userId);
    }

    //Permission Cloud Messaging FCM Ends

    const unseenNotificationsCount = (id: string) => {
        axios.get(`${Globals.API_URL}Notification/UnseenNotificationsCount?userId=${id}`).then((r: any) => {
            const response: number = r.data;
            setNotificationCount(response);
        })
    }

    return (
        <>
            <View style={[{ height: 75 }]}>
                <View style={styles.footerContainer}>
                    <View style={styles.footerWrap}>
                        <View style={styles.footerRow}>

                            {
                                activeEvent?.Items.map((m: any) => {
                                    var item: EventItemModel = m;
                                    if (item.footer) {
                                        return (
                                            <TouchableOpacity key={item.Id} style={styles.footerItem}
                                                onPress={() => {
                                                    if (item.Link) {
                                                        if (item.iframe) {
                                                            navigation.replace("IframeScreen", { id: item.Id });
                                                        }
                                                        else {
                                                            navigation.replace(item.Link);
                                                        }
                                                    }
                                                }}
                                            >
                                                {item.Icon && (
                                                    <Image
                                                        source={{ uri: item.Icon }}
                                                        style={styles.footerIcon}
                                                    />
                                                )}
                                                <Text style={styles.footerText}>{item.Name}</Text>
                                            </TouchableOpacity>
                                        )
                                    }
                                })
                            }
                        </View>
                    </View>
                </View>
            </View>


            <View style={[styles.notificationWrap, { zIndex: 100 }]}>
                <TouchableOpacity style={[styles.notificationIconWrap, { backgroundColor: activeEvent?.PrimaryColor }]} onPress={(e) => { navigation.replace("Notifications") }}>
                    {
                        notificationCount > 0 && (
                            <View style={styles.notificationCountWrap}>
                                <Text style={styles.notificationCount}>{notificationCount}</Text>
                            </View>
                        )
                    }

                    <Image style={styles.notificationIcon} source={require("../assets/imgs/icons/notification.png")} />
                </TouchableOpacity>
            </View>


        </>
    )
}