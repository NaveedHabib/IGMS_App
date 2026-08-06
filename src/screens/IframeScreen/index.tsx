import { useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { ActivityIndicator, Button, Dimensions, Image, ImageBackground, Modal, ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import React, { useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import HeaderComponent from "../../components/HeaderComponent";
import axios from "axios";
import Globals from "../../../modules/Globals";
import style from "../../assets/styles/partners";
import WebView from "react-native-webview";
import ActiveEventModel, { EventItemModel } from "../../../sysmodels/activeEventModel";
import loginModel from "../../../sysmodels/loginModel";
import genericStyle from "../../assets/styles/generic";
import AttendeesListSkeleton from "../Attendees/listskeleton";
import Variables from "../../../modules/Variables";
import Ionicons from "react-native-vector-icons/Ionicons";
import Translation from "../../../modules/Translation";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Dashboard'>;

export default function IframeScreen() {

    const navigation = useNavigation<NavigationProp>();

    const route = useRoute();
    const { id } = route.params as { id: number };

    const [loggedData, setLoggedinData] = useState<loginModel>();

    const [loading, setLoading] = useState(true);

    const [ActiveEventItem, setActiveEventItem] = useState<EventItemModel>();

    const [isTop, setIsTop] = useState(true);

    const { width, height } = Dimensions.get('window');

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
            GetItem();
        }
    }, [loggedData]);


    function GetItem() {
        var item = loggedData?.event.Items.find((f => f.Id == id));
        if (item) {
            setActiveEventItem(item);
            setLoading(false);
        }
        else {
            if (navigation.isFocused()) {
                navigation.replace("Dashboard");
            }
        }
    }

    return (
        loading ? (
            <AttendeesListSkeleton />
        ) : (
            <View style={genericStyle.screenWrapper}>

                <StatusBar barStyle="light-content" backgroundColor={isTop ? "transparent" : Variables.Black} translucent />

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

                            <Text style={{ color: loggedData?.event.PageBannerHeadingColor, fontSize: Variables.PrimaryTextSize }}>{Translation.getText(ActiveEventItem?.Name, translations, language)}</Text>
                        </View>

                        <View style={{ paddingHorizontal: 15 }}>
                            <View style={{
                                marginTop: 90,
                            }}></View>
                        </View>

                    </ImageBackground>

                    <View style={{ paddingTop: 20, backgroundColor: Variables.White, height: height }}>
                        {
                            ActiveEventItem?.Link && (
                                <WebView
                                    source={{ uri: ActiveEventItem.Link }}
                                    style={{ flex: 1, backgroundColor: Variables.White }}
                                    scrollEnabled={true}
                                />
                            )
                        }
                    </View>
                </View>
            </View>
        )
    )
}