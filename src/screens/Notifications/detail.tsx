import { useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, Image, Linking, Modal, ScrollView, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import style from "../../assets/styles/partners";
import React, { useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import HeaderComponent from "../../components/HeaderComponent";
import axios from "axios";
import Globals from "../../../modules/Globals";
import LoaderComponent from "../../components/LoaderComponent";
import { mobileAppNotificationModel } from "../../../sysmodels/mobileAppNotificationModel";
import ActiveEventModel from "../../../sysmodels/activeEventModel";

type NavigationProp = StackNavigationProp<RootStackParamList, 'NotificationDetail'>;

export default function NotificationDetail() {

    const navigation = useNavigation<NavigationProp>();

    const route = useRoute();
    const { id } = route.params as { id: string };

    const [partner, setPartne] = useState<mobileAppNotificationModel>();

    const [uniqueId, setUniqueId] = useState("");

    const [userId, setUserId] = useState("");

    const [ActiveEvent, setActiveEvent] = useState<ActiveEventModel>();

    const [isLoaded, setIsLoaded] = useState(false);

    const previousRoute = { name: "Notifications", params: {} };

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
        if (id) {
            axios.get(`${Globals.API_URL}Notification/GetNotification?id=${id}`).then((r: any) => {
                const response: mobileAppNotificationModel = r.data;
                setPartne(response);
                setIsLoaded(true);
            })
        }
    }, [id]);

    return (
        <View style={style.PageWrap}>
            <HeaderComponent heading="Notification" previousRoute={previousRoute} primaryColor={ActiveEvent?.PrimaryColor} />
            <View style={{ marginTop: 50, flex: 1 }}>
                <ScrollView>

                    <View style={[style.PartnerDetailContentWrap]}>

                        <Text style={style.PartnerDetailHeading}>{partner?.Title}</Text>
                        <Text style={style.PartnerDetailValue}>{partner?.Body}</Text>

                    </View>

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