import { useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, Image, ImageBackground, Linking, Modal, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import style from "../../assets/styles/partners";
import React, { useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import HeaderComponent from "../../components/HeaderComponent";
import axios from "axios";
import Globals from "../../../modules/Globals";
import { mobileAppNotificationModel } from "../../../sysmodels/mobileAppNotificationModel";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import loginModel from "../../../sysmodels/loginModel";
import genericStyle from "../../assets/styles/generic";
import AttendeesListSkeleton from "../Attendees/listskeleton";
import Variables from "../../../modules/Variables";
import Ionicons from "react-native-vector-icons/Ionicons";
import * as RNLocalize from "react-native-localize";
import Translation from "../../../modules/Translation";

type NavigationProp = StackNavigationProp<RootStackParamList, 'NotificationDetail'>;

export default function NotificationDetail() {

    const navigation = useNavigation<NavigationProp>();

    const route = useRoute();
    const { id } = route.params as { id: string };

    const deviceTimeZone = RNLocalize.getTimeZone();

    const [notification, setNotification] = useState<mobileAppNotificationModel>();

    const [loggedData, setLoggedinData] = useState<loginModel>();

    const [loading, setLoading] = useState(true);

    const [isTop, setIsTop] = useState(true);

    const handleScroll = (event: { nativeEvent: { contentOffset: { y: any; }; }; }) => {
        const offsetY = event.nativeEvent.contentOffset.y;
        setIsTop(offsetY <= 30);
    };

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
            GetNotification();
        }
    }, [loggedData]);

    function GetNotification() {
        axios.get(`${Globals.API_URL}Notification/GetNotification?id=${id}&timezone=${deviceTimeZone}`).then((r: any) => {
            const response: mobileAppNotificationModel = r.data;
            setNotification(response);
            setLoading(false);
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
                            <View style={[style.PartnerDetailContentWrap]}>
                                <Text style={[style.PartnerDetailHeading, { textAlign: "left", marginBottom: 5 }]}>{notification?.Title}</Text>

                                {
                                    notification?.CreatedTime && (
                                        <View style={{ flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 5 }}>
                                            <Ionicons
                                                style={{
                                                    height: 20,
                                                    width: 20,
                                                }}
                                                name={"time-outline"} size={20} color={Variables.Black} />

                                            <Text style={[{ fontSize: Variables.SmallTextSize, marginVertical: 5 }]}>{Helpers.fullDateTimeFormat(notification?.CreatedTime)}</Text>
                                        </View>
                                    )
                                }

                                <Text style={style.PartnerDetailValue}>{notification?.Body}</Text>
                            </View>
                        </View>
                    </View>
                </ScrollView >
                <FooterComponent activeTab={"Home"} translations={translations} language={language} />
            </View>
        )
    )
}