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
import { RoundImage } from "../../components/ImageComponent";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import SpeakerAPIViewModel from "../../../sysmodels/SpeakerModel";
import { AgendaModel, SpeakerSessionsViewModel } from "../../../sysmodels/AgendaModel";
import loginModel from "../../../sysmodels/loginModel";
import genericStyle from "../../assets/styles/generic";
import Variables from "../../../modules/Variables";
import Ionicons from "react-native-vector-icons/Ionicons";
import SpeakerDetailSkeleton from "./detailskeleton";
import Translation from "../../../modules/Translation";

type NavigationProp = StackNavigationProp<RootStackParamList, 'SpeakersDetail'>;

export default function SpeakersDetail() {

    const navigation = useNavigation<NavigationProp>();

    const route = useRoute();
    const { id } = route.params as { id: string };

    const [loggedData, setLoggedinData] = useState<loginModel>();

    const [partner, setPartner] = useState<SpeakerAPIViewModel>();

    const [speakerSessions, setSpeakerSessions] = useState<Array<SpeakerSessionsViewModel>>();

    const [bookmarkSessions, setBookmarkSessions] = useState(Array<string>);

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
        if (loggedData && language) {
            MyBookmarks();
            GetSpeakerDetail();
            SpeakerSessions();
        }
    }, [loggedData, language]);

    function GetSpeakerDetail() {
        axios.get(`${Globals.Speakers_API_URL}website/GetSpeakerDetail?RegisterFormId=${id}`).then((r: any) => {
            const response: SpeakerAPIViewModel = r.data;
            setPartner(response);
            setLoading(false);
        })
    }

    function SpeakerSessions() {
        axios.get(`${Globals.Speakers_API_URL}website/SpeakerSessions?RegisterFormId=${id}&EventId=${loggedData?.event?.EventId}&language=${language}`).then((r: any) => {
            const response: Array<SpeakerSessionsViewModel> = r.data;
            setSpeakerSessions(response);
        })
    }

    function MyBookmarks() {
        axios.get(`${Globals.API_URL}website/MySessions?userId=${loggedData?.id}`).then((r: any) => {
            const response: Array<string> = r.data;
            setBookmarkSessions(response);
        })
    }

    function SessionBookmark(sessionid: string, Day: string) {
        setLoading(true);
        axios.get(`${Globals.API_URL}website/SessionBookmark?userId=${loggedData?.id}&sessionid=${sessionid}&sessionDay=${Day}`).then((r: any) => {
            const response: Array<boolean> = r.data;
            MyBookmarks();
            setLoading(false);
        })
    }

    return (
        loading ? (
            <SpeakerDetailSkeleton />
        ) : (
            <View style={genericStyle.screenWrapper}>

                <StatusBar barStyle="dark-content" backgroundColor={isTop ? "transparent" : Variables.White} translucent />

                <ScrollView onScroll={handleScroll} contentContainerStyle={{ flexGrow: 1 }}>
                    <View style={[genericStyle.screenHeader, { paddingTop: 0 }]}>

                        <ImageBackground
                            source={{ uri: loggedData?.event.DetailPageBackground }}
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

                                {/* <Text style={{ color: Variables.White, fontSize: Variables.PrimaryTextSize }}>Speakers</Text> */}
                            </View>


                            <View style={{ paddingHorizontal: 15, marginTop: 60, marginBottom: 30 }}>
                                {
                                    RoundImage(partner?.Image, `${partner?.FirstName} ${partner?.LastName}`)
                                }
                                <Text style={[style.PartnerDetailHeading, { color: loggedData?.event.DetailPageHeadingColor }]}>{partner?.FirstName} {partner?.LastName}</Text>
                                <Text style={[style.PartnerDetailSubHeading, { color: loggedData?.event.DetailPageSubHeadingColor }]}>{partner?.Designation} - {partner?.Company}</Text>
                            </View>
                        </ImageBackground>

                        <View style={style.PageWrap}>
                            <View style={{ paddingHorizontal: 15 }}>
                                {
                                    partner?.Profile && (
                                        <View style={{ marginBottom: 20 }}>
                                            <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>{Translation.getText("Profile", translations, language)}</Text>
                                            <Text style={style.PartnerDetailValue}>{partner?.Profile}</Text>
                                        </View>
                                    )
                                }

                                {
                                    speakerSessions && speakerSessions?.length > 0 && (
                                        <View>
                                            <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>{Translation.getText("Sessions", translations, language)}</Text>
                                            {
                                                speakerSessions?.map((p: any, index: number) => {
                                                    var date: SpeakerSessionsViewModel = p;
                                                    return (
                                                        <View style={style.partnerCategoryWrap} key={index}>
                                                            <Text style={[style.partnerCategoryText]}>{date.Day}</Text>

                                                            {
                                                                date.Items.map((p: any, index: number) => {
                                                                    var item: AgendaModel = p;
                                                                    var findBookmark = bookmarkSessions.find((f => f == item.ItemID.toString()));

                                                                    return (
                                                                        <TouchableOpacity key={`session-${index}`} onPress={(e) => navigation.navigate("AgendaDetail", { id: item.ItemID.toString() })}>
                                                                            <View style={style.AgendaContentWrap}>
                                                                                <View>
                                                                                    <Text style={[style.AgendaContentTime]}>{Helpers.agendaTimeFormat(item.StartTime, language)}</Text>
                                                                                    <Text style={[style.AgendaContentTime]}>{Helpers.agendaTimeFormat(item.EndTime, language)}</Text>
                                                                                </View>
                                                                                <View style={{ flex: 1, borderLeftWidth: 1, borderColor: Variables.TextFieldColor, paddingLeft: 15 }}>
                                                                                    {
                                                                                        item.SessionType && (
                                                                                            <Text
                                                                                                numberOfLines={1}
                                                                                                ellipsizeMode="tail"
                                                                                                style={[style.AgendaContentType, { width: "100%" }]}>{item.SessionType}</Text>
                                                                                        )
                                                                                    }

                                                                                    {
                                                                                        item.SessionName && (
                                                                                            <Text style={[style.AgendaContentName, { color: loggedData?.event.PrimaryColor }]}>{item.SessionName}</Text>
                                                                                        )
                                                                                    }
                                                                                </View>
                                                                                <TouchableOpacity style={[style.shortBookmarkWrap]} key={index} onPress={() => {
                                                                                    SessionBookmark(item.ItemID.toString(), date.DayId);
                                                                                }}>
                                                                                    <Ionicons
                                                                                        style={{
                                                                                            height: 20,
                                                                                            width: 20,
                                                                                        }}
                                                                                        name={`bookmark-${findBookmark ? "sharp" : "outline"}`} size={20} color={loggedData?.event.PrimaryColor} />
                                                                                </TouchableOpacity>
                                                                            </View>
                                                                        </TouchableOpacity>
                                                                    )
                                                                })
                                                            }

                                                        </View>
                                                    )
                                                })
                                            }
                                        </View>
                                    )
                                }



                            </View>

                        </View>
                    </View>
                </ScrollView>
                <FooterComponent activeTab={"Home"} translations={translations} language={language} />
            </View>
        )
    )
}