import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, Image, Modal, ScrollView, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import style from "../../assets/styles/notification";
import React, { useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import HeaderComponent from "../../components/HeaderComponent";
import axios from "axios";
import Globals from "../../../modules/Globals";
import LoaderComponent from "../../components/LoaderComponent";
import PartnerModel, { Category, PartnerItem } from "../../../sysmodels/partnerModel";
import { mobileAppNotificationModel } from "../../../sysmodels/mobileAppNotificationModel";
import ActiveEventModel from "../../../sysmodels/activeEventModel";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Notifications'>;

export default function Notifications() {

    const navigation = useNavigation<NavigationProp>();

    const [notification, setNotification] = useState<Array<mobileAppNotificationModel>>();

    const [uniqueId, setUniqueId] = useState("");

    const [userId, setUserId] = useState("");

    const [ActiveEvent, setActiveEvent] = useState<ActiveEventModel>();

    const [isLoaded, setIsLoaded] = useState(false);

    const previousRoute = { name: "Dashboard", params: {} };


    useEffect(() => {
        const checkLoggedIn = async () => {
            const loggedData = await Helpers.GetLoggedData();
            if (loggedData) {
                setUniqueId(loggedData.uniqueId);
                setUserId(loggedData.id);
            } else {
                if (!navigation.isFocused()) return; // prevent loop
                navigation.replace("Events"); // use replace instead of navigate
            }
        };
        checkLoggedIn();
    }, []);

    useEffect(() => {
        if (!uniqueId) return; // only run if eventId is set
        axios.get(`${Globals.API_URL}Generic/Events?name=${Globals.App_Name}`)
            .then((r: any) => {
                const response: Array<ActiveEventModel> = r.data;
                const find = response.find(f => f.UniqueId == uniqueId);

                if (find) {
                    setActiveEvent(find);
                } else {
                    if (navigation.isFocused()) {
                        navigation.replace("Events");
                    }
                }
            });
    }, [uniqueId]);

    useEffect(() => {
        if (userId) {
            axios.get(`${Globals.API_URL}Notification/GetNotifications?userId=${userId}`).then((r: any) => {
                const response: Array<mobileAppNotificationModel> = r.data;
                setNotification(response);
                setIsLoaded(true);
            })
        }
    }, [userId]);

    return (
        <View style={style.PageWrap}>
            <HeaderComponent heading="Notifications" previousRoute={previousRoute} primaryColor={ActiveEvent?.PrimaryColor} />
            <View style={{ marginTop: 50, flex: 1 }}>
                <ScrollView>

                    {
                        notification?.map((n: any, index: number) => {
                            var item: mobileAppNotificationModel = n;
                            return (
                                <View key={index}>
                                    <TouchableOpacity
                                        onPress={(e) => {
                                            if (item.SeenStatus != true) {
                                                axios.get(`${Globals.API_URL}Notification/NotificationSeen?id=${item.ItemID.toString()}`);
                                            }

                                            if (item.NotificationType == "general") {
                                                navigation.replace("NotificationDetail", { id: item.ItemID.toString() })
                                            }
                                            else if (item.NotificationType == "meeting") {
                                                navigation.replace("MeetingDetail", { id: item.RedirectId })
                                            }
                                        }}
                                        style={item.SeenStatus == true ? style.NotificationWrap : style.NotificationUnseenWrap}>
                                        {
                                            item.SeenStatus == false && (
                                                <Text style={style.NotificationLabel}>new</Text>
                                            )
                                        }

                                        {
                                            item.SeenStatus == false ? (
                                                <Text style={[style.NotificationTime, { fontWeight: 600 }]}>{item.TimeAgo}</Text>
                                            ) : (
                                                <Text style={[style.NotificationTime]}>{item.TimeAgo}</Text>
                                            )
                                        }

                                        <Text style={item.SeenStatus == true ? style.NotificationHeading : style.NotificationUnseenHeading}>{Helpers.limitText(item.Title, 40)}</Text>
                                        <Text style={item.SeenStatus == true ? style.NotificationHeading : style.NotificationUnseenHeading}>{Helpers.limitText(item.Body, 45)}</Text>

                                    </TouchableOpacity>
                                </View>

                            )
                        })
                    }

                </ScrollView>
            </View>
            <FooterComponent userId={userId} activeEvent={ActiveEvent} />

            {
                !isLoaded && (
                    <LoaderComponent />
                )
            }
        </View>
    )
}