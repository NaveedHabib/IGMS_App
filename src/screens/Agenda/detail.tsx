import { useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, Image, ImageBackground, Modal, ScrollView, StatusBar, Text, TouchableOpacity, TouchableWithoutFeedback, useWindowDimensions, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import style from "../../assets/styles/partners";
import React, { useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import HeaderComponent from "../../components/HeaderComponent";
import axios from "axios";
import Globals from "../../../modules/Globals";
import { AgendaModel, AgendaSpeakerModel } from "../../../sysmodels/AgendaModel";
import genericStyle from "../../assets/styles/generic";
import RenderHTML from "react-native-render-html";
import loginModel from "../../../sysmodels/loginModel";
import Variables from "../../../modules/Variables";
import Ionicons from "react-native-vector-icons/Ionicons";
import AgendaSkeleton from "./skeleton";
import { RoundImage } from "../../components/ImageComponent";
import Translation from "../../../modules/Translation";

type NavigationProp = StackNavigationProp<RootStackParamList, 'AgendaDetail'>;

export default function AgendaDetail() {

    const navigation = useNavigation<NavigationProp>();

    const route = useRoute();
    const { id } = route.params as { id: string };

    const [loggedData, setLoggedinData] = useState<loginModel>();

    const [loading, setLoading] = useState(true);

    const [sessionData, setSession] = useState<AgendaModel>();

    const { width } = useWindowDimensions();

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
        if (loggedData && language) {
            GetAgenda();
        }
    }, [loggedData, language]);

    function GetAgenda() {
        axios.get(`${Globals.Speakers_API_URL}website/Session?SessionId=${id}&language=${language}`).then((r: any) => {
            const response: AgendaModel = r.data;
            setSession(response);
            setLoading(false);
        })
    }


    return (
        loading ? (
            <AgendaSkeleton />
        ) : (
            <View style={genericStyle.screenWrapper}>

                <StatusBar barStyle="light-content" backgroundColor={isTop ? "transparent" : Variables.Black} translucent />

                <ScrollView onScroll={handleScroll} contentContainerStyle={{ flexGrow: 1 }}>
                    <View style={[genericStyle.screenHeader, { paddingTop: 0 }]}>

                        <ImageBackground
                            source={{ uri: loggedData?.event.PageBackground }}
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

                            </View>

                            <View style={{ marginTop: 75, paddingHorizontal: 15 }}>
                                <Text style={{ color: loggedData?.event.PageBannerHeadingColor, fontSize: Variables.SecondaryTextSize, marginBottom: 10 }}>{sessionData?.SessionType}</Text>
                                <Text style={{ color: loggedData?.event.PageBannerHeadingColor, fontSize: Variables.PrimaryTextSize, fontWeight: 600, marginBottom: 15 }}>{sessionData?.SessionName}</Text>
                            </View>

                        </ImageBackground>
                        <View style={style.PageWrap}>

                            <View style={{ paddingHorizontal: 15, marginTop: 20, }}>
                                {
                                    sessionData && (
                                        <View style={{ flexDirection: "row", alignItems: "stretch", gap: 10, marginBottom: 15, }}>
                                            <View style={{
                                                flex: 1, backgroundColor: Variables.TextFieldColor, borderRadius: 10, padding: 10,
                                                alignItems: "center", justifyContent: "flex-start"
                                            }}>
                                                <Ionicons
                                                    style={{
                                                        height: 30,
                                                        width: 30,
                                                        marginBottom: 5
                                                    }}
                                                    name={"time-outline"} size={30} color={loggedData?.event.PrimaryColor} />

                                                <Text style={{ textAlign: "center" }}>{Helpers.agendaTimeFormat(sessionData.StartTime, language)}</Text>
                                                <Text style={{ textAlign: "center" }}>{Helpers.agendaTimeFormat(sessionData.EndTime, language)}</Text>
                                            </View>

                                            <View style={{
                                                flex: 1, backgroundColor: Variables.TextFieldColor, borderRadius: 10, padding: 10,
                                                alignItems: "center", justifyContent: "flex-start"
                                            }}>
                                                <Ionicons
                                                    style={{
                                                        height: 30,
                                                        width: 30,
                                                        marginBottom: 5
                                                    }}
                                                    name={"calendar-clear-outline"} size={30} color={loggedData?.event.PrimaryColor} />

                                                <Text style={{ textAlign: "center" }}>{Helpers.dateFormat(sessionData.Date.toString(), language)}</Text>
                                            </View>

                                            <View style={{
                                                flex: 1, backgroundColor: Variables.TextFieldColor, borderRadius: 10, padding: 10,
                                                alignItems: "center", justifyContent: "flex-start"
                                            }}>
                                                <Ionicons
                                                    style={{
                                                        height: 30,
                                                        width: 30,
                                                        marginBottom: 5
                                                    }}
                                                    name={"location-outline"} size={30} color={loggedData?.event.PrimaryColor} />

                                                <Text style={{ textAlign: "center" }}>{sessionData.Room}</Text>
                                            </View>
                                        </View>
                                    )
                                }

                                {
                                    sessionData?.Description && (
                                        <View style={{ marginBottom: 20 }}>
                                            <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>{Translation.getText("About The Session", translations, language)}</Text>

                                            <RenderHTML
                                                contentWidth={width}
                                                source={{ html: Helpers.cleanHTML(sessionData.Description) }}
                                                baseStyle={{
                                                    color: Variables.Black,
                                                    fontSize: Variables.SecondaryTextSize,
                                                }}
                                                tagsStyles={{
                                                    p: { marginBottom: 10 },
                                                    ul: { paddingLeft: 20, marginBottom: 10 },
                                                    li: { marginBottom: 5 },
                                                    b: { fontWeight: 'bold' },
                                                }}
                                                ignoredDomTags={['o:p', 'font']}
                                            />
                                        </View>
                                    )
                                }

                                {
                                    sessionData?.Speakers && (
                                        sessionData.Speakers.length > 0 && (
                                            <View style={{ marginBottom: 20 }}>
                                                <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>{Translation.getText("Speakers", translations, language)}</Text>

                                                {
                                                    sessionData.Speakers.map((s: any, index: number) => {
                                                        var item: AgendaSpeakerModel = s;
                                                        return (
                                                            <TouchableOpacity key={`speaker-${index}`} onPress={(e) => navigation.navigate("SpeakersDetail", { id: item.RegisterFormId })}>
                                                                <View style={[style.partnerWrap, { backgroundColor: loggedData?.event.PrimaryColorOpacity }]}>
                                                                    {
                                                                        RoundImage(item.Image, `${item.Name}`, 75)
                                                                    }
                                                                    <View style={style.partnerContent}>
                                                                        <Text style={style.partnerContentName}>{item.Name}</Text>
                                                                        <Text
                                                                            numberOfLines={1}
                                                                            ellipsizeMode="tail"
                                                                            style={[style.partnerContentSubName, { width: "100%" }]}>{item.JobTitle}</Text>
                                                                        <Text
                                                                            numberOfLines={1}
                                                                            ellipsizeMode="tail"
                                                                            style={[style.partnerContentSubName, { width: "100%" }]}>{item.Organization}</Text>
                                                                    </View>

                                                                    <View style={{
                                                                        borderColor: loggedData?.event.PrimaryColor,
                                                                        borderRadius: 50,
                                                                        borderWidth: 1,
                                                                        padding: 2
                                                                    }}>
                                                                        <Ionicons
                                                                            style={{
                                                                                height: 25,
                                                                                width: 25,
                                                                            }}
                                                                            name={language == "en-US" ? "arrow-forward-outline" : "arrow-back-outline"}
                                                                            size={25} color={loggedData?.event.PrimaryColor} />
                                                                    </View>
                                                                </View>
                                                            </TouchableOpacity>
                                                        )
                                                    })
                                                }

                                            </View>
                                        )
                                    )
                                }
                            </View>

                        </View>

                    </View>
                </ScrollView>
                <FooterComponent activeTab={"Agenda"} translations={translations} language={language} />
            </View>
        )
    )
}