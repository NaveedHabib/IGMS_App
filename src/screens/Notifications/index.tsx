import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, Image, ImageBackground, Modal, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import style from "../../assets/styles/notification";
import React, { useCallback, useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import axios from "axios";
import Globals from "../../../modules/Globals";
import { mobileAppNotificationModel } from "../../../sysmodels/mobileAppNotificationModel";
import loginModel from "../../../sysmodels/loginModel";
import Variables from "../../../modules/Variables";
import genericStyle from "../../assets/styles/generic";
import AttendeesListSkeleton from "../Attendees/listskeleton";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useDispatch, useSelector } from "react-redux";
import * as RNLocalize from "react-native-localize";
import { setUnseenCount } from '../../../redux/notificationSlice';
import Translation from "../../../modules/Translation";

type NavigationProp = StackNavigationProp<RootStackParamList, 'NotificationScreen'>;

export default function NotificationScreen() {

    const navigation = useNavigation<NavigationProp>();

    const dispatch = useDispatch();

    const unseenCount = useSelector(
        (state: any) => state.notification.unseenCount
    );

    const deviceTimeZone = RNLocalize.getTimeZone();

    const [notification, setNotification] = useState<Array<mobileAppNotificationModel>>();

    const [loggedData, setLoggedinData] = useState<loginModel>();

    const [refreshCount, setRefreshCount] = useState(0);

    const [loading, setLoading] = useState(true);

    const [isTop, setIsTop] = useState(true);

    const handleScroll = (event: { nativeEvent: { contentOffset: { y: any; }; }; }) => {
        const offsetY = event.nativeEvent.contentOffset.y;
        setIsTop(offsetY <= 30);
    };

    useFocusEffect(
        useCallback(() => {
            setRefreshCount(prev => prev + 1);
        }, [])
    );

    useEffect(() => {
        const checkLoggedIn = async () => {
            const loggedData: loginModel = await Helpers.GetLoggedData();
            if (loggedData) {
                setLoggedinData(loggedData);
            } else {
                if (!navigation.isFocused()) return; // prevent loop
                navigation.replace("Events"); // use replace instead of navigate
            }
        };
        checkLoggedIn();
    }, []);

      const [language, setLanguage] = useState<string>("");
                    const [translations, setTranslations] = useState<any[]>([]);
                    useEffect(() => {
                        loadLanguage();
                        loadTranslations();
                    }, []);
                
                    const loadLanguage = async () => {
                        const lang = await Translation.getLanguage();
                        setLanguage(lang);
                    };
                
                    const loadTranslations = async () => {
                        const data = await Translation.getTranslations();
                        setTranslations(data);
                    };

    useEffect(() => {
        if (loggedData) {
            GetNotifications();
        }
    }, [loggedData, unseenCount, refreshCount]);

    function GetNotifications() {
        axios.get(`${Globals.API_URL}Notification/GetNotifications?userId=${loggedData?.id}&timezone=${deviceTimeZone}`).then((r: any) => {
            const response: Array<mobileAppNotificationModel> = r.data;
            setNotification(response);
            setLoading(false);
        })
    }

    function SeenNotification(id: string) {
        axios.get(`${Globals.API_URL}Notification/NotificationSeen?id=${id}`).then((r: any) => {
            dispatch(setUnseenCount(r.data));
        })
    }

    return (
        loading ? (
            <AttendeesListSkeleton />
        ) : (
            <View style={genericStyle.screenWrapper}>

                <StatusBar barStyle="light-content" backgroundColor={isTop ? "transparent" : Variables.Black} translucent />

                <ScrollView onScroll={handleScroll} contentContainerStyle={{ flexGrow: 1 }}>
                    <View style={[genericStyle.screenHeader, { paddingTop: 0 }]}>

                        <ImageBackground
                            source={{ uri: loggedData?.event.PageShortBackground }}
                            style={{
                                width: "100%",
                                justifyContent: "center",
                            }}
                            resizeMode="cover"
                        >

                            <View style={{
                                flexDirection: "row",
                                gap: 10,
                                alignItems: "center",
                                position: "relative",
                                top: 55,
                                left: 15
                            }}>
                                <View style={{
                                    backgroundColor: Variables.White,
                                    borderRadius: 50,
                                    padding: 5,
                                    borderColor: "#00000010",
                                    borderWidth: 2,
                                    display: "flex",
                                    alignItems: "center"
                                }}>
                                    <TouchableOpacity onPress={(e) => {
                                        navigation.goBack();
                                    }}>
                                        <Ionicons
                                            style={{
                                                height: 25,
                                                width: 25,
                                            }}
                                            name={language == "en-US" ? "arrow-back-outline" : "arrow-forward-outline"} size={25} color={loggedData?.event.PrimaryColor} />
                                    </TouchableOpacity>
                                </View>

                                <Text style={{ color: loggedData?.event.PageBannerHeadingColor, fontSize: Variables.PrimaryTextSize }}>{Translation.getText("Notifications", translations, language)}</Text>
                            </View>

                            <View style={{ paddingHorizontal: 15 }}>
                                <View style={{
                                    marginTop: 90,
                                }}></View>
                            </View>

                        </ImageBackground>
                        <View style={style.PageWrap}>
                            {
                                notification?.map((n: any, index: number) => {
                                    var item: mobileAppNotificationModel = n;
                                    return (
                                        <View key={index} style={[item.SeenStatus == true && { backgroundColor: Variables.BoxColor }]}>
                                            <TouchableOpacity
                                                onPress={(e) => {
                                                    if (item.SeenStatus != true) {
                                                        SeenNotification(item.ItemID.toString());
                                                    }

                                                    if (item.NotificationType == "general") {
                                                        navigation.navigate("NotificationDetail", { id: item.ItemID.toString() })
                                                    }
                                                    else if (item.NotificationType == "meeting") {
                                                        navigation.navigate("MeetingDetail", { id: item.RedirectId })
                                                    }
                                                }}
                                                style={style.NotificationWrap}>
                                                <View style={{ flexDirection: "row", gap: 10, justifyContent: "flex-end", alignItems: "flex-start" }}>
                                                    <View style={{ flex: 1 }}>
                                                        <Text
                                                            numberOfLines={1}
                                                            ellipsizeMode="tail"
                                                            style={[style.NotificationHeading, item.SeenStatus == false && style.NotificationUnseenHeading]}>{item.Title}</Text>
                                                        <Text
                                                            numberOfLines={2}
                                                            ellipsizeMode="tail"
                                                            style={[style.NotificationSubHeading, item.SeenStatus == false && style.NotificationUnseenHeading]}>{item.Body}</Text>

                                                        <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                                                            <Ionicons
                                                                style={{
                                                                    height: 20,
                                                                    width: 20,
                                                                }}
                                                                name={"time-outline"} size={20} color={item.SeenStatus == true ? Variables.LightBlack : Variables.Black} />

                                                            <Text style={[style.NotificationTimeText, item.SeenStatus == false && style.NotificationUnseenHeading, { fontSize: Variables.SmallTextSize, marginVertical: 5 }]}>{Helpers.fullDateTimeFormat(item.CreatedTime)}</Text>
                                                        </View>
                                                    </View>
                                                    <Ionicons
                                                        style={{
                                                            height: 25,
                                                            width: 25,
                                                        }}
                                                        name={item.SeenStatus == true ? "mail-open-outline" : "mail-unread-outline"} size={25} color={item.SeenStatus == true ? Variables.LightBlack : Variables.Black} />
                                                </View>

                                            </TouchableOpacity>
                                        </View>

                                    )
                                })
                            }

                        </View>
                    </View>
                </ScrollView>
                <FooterComponent activeTab={"Home"} translations={translations} language={language} />
            </View>
        )
    )
}