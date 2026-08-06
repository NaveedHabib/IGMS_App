import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, DevMenu, Image, ImageBackground, Modal, ScrollView, StatusBar, Text, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import style from "../../assets/styles/partners";
import { useCallback, useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import HeaderComponent from "../../components/HeaderComponent";
import axios from "axios";
import Globals from "../../../modules/Globals";
import React from "react";
import { MeetingViewModel, MyMeetingsViewModel } from "../../../sysmodels/MeetingModel";
import Variables from "../../../modules/Variables";
import { MyBookmarksAPIResponse, SessionViewModel } from "../../../sysmodels/SessionSpeaker";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import { AgendaDaysModel, AgendaFiltersModel, AgendaModel, MyBookMarkViewModel } from "../../../sysmodels/AgendaModel";
import loginModel from "../../../sysmodels/loginModel";
import genericStyle from "../../assets/styles/generic";
import AttendeesListSkeleton from "../Attendees/listskeleton";
import Ionicons from "react-native-vector-icons/Ionicons";
import Translation from "../../../modules/Translation";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Networking'>;

export default function Networking() {

    const navigation = useNavigation<NavigationProp>();

    const [loggedData, setLoggedinData] = useState<loginModel>();

    const [loading, setLoading] = useState(true);

    const [refreshCount, setRefreshCount] = useState(0);

    const [tab, setTab] = useState("meetings");

    const [meetings, setMeetings] = useState<Array<MyMeetingsViewModel>>();

    const [AgendaData, setAgendaData] = useState<Array<AgendaModel>>();

    const [myBookmarks, setMyBookmarks] = useState<Array<MyBookMarkViewModel>>();

    const [bookmarkSessions, setBookmarkSessions] = useState(Array<string>);

    const [agendaFilters, setAgendaFiltersData] = useState<AgendaFiltersModel>();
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
            GetAgendaFilters();
            MyBookmarks();
            GetMyMeetings();
            GetMySessions();
        }
    }, [loggedData]);

    useEffect(() => {
        if (loggedData) {
            GetMyMeetings();
        }
    }, [refreshCount]);

    function GetAgendaFilters() {
        axios.get(`${Globals.Speakers_API_URL}website/AgendaFilters?EventId=${loggedData?.event?.EventId}`).then((r: any) => {
            const response: AgendaFiltersModel = r.data;
            setAgendaFiltersData(response);
        });
    }

    function GetMySessions() {
        axios.get(`${Globals.Speakers_API_URL}website/AllSessions?EventId=${loggedData?.event?.EventId}`).then((r: any) => {
            var response: Array<AgendaModel> = r.data;
            setAgendaData(response);
        });
    }

    function GetMyMeetings() {
        axios.get(`${Globals.API_URL}Meeting/All?user_id=${loggedData?.id}`).then((r: any) => {
            const response: Array<MyMeetingsViewModel> = r.data;
            setMeetings(response);
            setLoading(false);
        });
    }


    function MyBookmarks() {
        axios.get(`${Globals.API_URL}website/MyBookmarkSessions?userId=${loggedData?.id}`).then((r: any) => {
            const response: Array<MyBookMarkViewModel> = r.data;
            setMyBookmarks(response);
        });

        axios.get(`${Globals.API_URL}website/MySessions?userId=${loggedData?.id}`).then((r: any) => {
            const response: Array<string> = r.data;
            setBookmarkSessions(response);
        })
    }

    function SessionBookmark(sessionid: any, filterDay: string) {
        setLoading(true);
        axios.get(`${Globals.API_URL}website/SessionBookmark?userId=${loggedData?.id}&sessionid=${sessionid}&sessionDay=${filterDay}`).then((r: any) => {
            const response: Array<boolean> = r.data;

            MyBookmarks();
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

                                <Text style={{ color: loggedData?.event.PageBannerHeadingColor, fontSize: Variables.PrimaryTextSize }}>{Translation.getText("My Schedule", translations, language)}</Text>
                            </View>

                            <View style={{ paddingHorizontal: 15 }}>
                                <View style={{
                                    marginTop: 90,
                                }}></View>
                            </View>

                        </ImageBackground>
                        <View style={style.PageWrap}>
                            <View style={[style.PartnerDetailContentWrap]}>

                                <View style={[genericStyle.tabWrapperBlock, { borderColor: loggedData?.event.PrimaryColor, marginBottom: 20 }]}>

                                    <TouchableOpacity style={{ flex: 1, marginRight: 5 }}
                                        onPress={(e) => {
                                            setTab("meetings");
                                        }}
                                    >
                                        <Text 
                                        style={[genericStyle.tab, { 
                                            textAlign: "center", 
                                            backgroundColor: tab == "meetings" ? loggedData?.event.PrimaryColor : "#f5f5f5",
                                            color: tab == "meetings" ? "#fff" : "#666",
                                            }]}
                                            >{Translation.getText("Meetings", translations, language)}</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity style={{ flex: 1, marginRight: 5 }}
                                        onPress={(e) => {
                                            setTab("workshops");
                                        }}
                                    >
                                        <Text style={[genericStyle.tab, { textAlign: "center", 
                                              backgroundColor: tab == "workshops" ? loggedData?.event.PrimaryColor : "#f5f5f5",
                                            color: tab == "workshops" ? "#fff" : "#666",
                                             }]}>{Translation.getText("Sessions", translations, language)}</Text>
                                    </TouchableOpacity>
                                </View>

                                {
                                    tab == "meetings" && (
                                        agendaFilters?.Days.map((day: AgendaDaysModel) => {

                                            var findMeetings = meetings?.filter(
                                                f => f.Date == day.ItemID.toString()
                                            );

                                            if (findMeetings && findMeetings.length > 0) {
                                                return findMeetings.map((p: any, index: number) => {

                                                    var meeting: MyMeetingsViewModel = p;
                                                    return (
                                                        <View style={style.partnerCategoryWrap} key={`date-${index}`}>
                                                            <Text style={style.partnerCategoryText}>
                                                                {language == "en-US"?day.Name: day.ArabicName}
                                                            </Text>

                                                            {
                                                                meeting.Meetings.map((p: any, index: number) => {
                                                                    var item: MeetingViewModel = p;

                                                                    var statusColor = loggedData?.event?.PrimaryColor;
                                                                    var statusLabel = "";
                                                                    if (item.Status == "pending") {
                                                                        statusLabel = "Pending";
                                                                    }
                                                                    if (item.Status == "approved") {
                                                                        statusColor = Variables.SuccessColor;
                                                                        statusLabel = "Confirmed";
                                                                    }
                                                                    if (item.Status == "rejected") {
                                                                        statusColor = Variables.DangerColor;
                                                                        statusLabel = "Rejected";
                                                                    }
                                                                    return (
                                                                        <View key={`meeting-${index}`} style={[style.MeetingContentWrap, { backgroundColor: loggedData?.event.PrimaryColorOpacity }]}>
                                                                            <TouchableOpacity onPress={(e) => navigation.navigate("MeetingDetail", { id: item.Id })}>
                                                                                <View style={[style.AgendaContentDiffernceWrapper, { borderBottomWidth: 1, borderColor: Variables.TextFieldColor, marginBottom: 15 }]}>
                                                                                    <Text style={[style.AgendaContentHeading, { flex: 1, color: loggedData?.event.PrimaryColor }]}>{item.Title}</Text>
                                                                                    <Text style={[
                                                                                        style.meetingStatus,
                                                                                        { backgroundColor: statusColor }
                                                                                    ]}>{statusLabel}</Text>
                                                                                </View>
                                                                                <View style={style.AgendaContentLocationWrap}>
                                                                                    <Ionicons
                                                                                        style={{
                                                                                            height: 20,
                                                                                            width: 20,
                                                                                        }}
                                                                                        name={"time-outline"} size={20} color={Variables.Black} />
                                                                                    <Text style={style.AgendaContentName}>{Helpers.formatTime(item.StartTime)} - {Helpers.formatTime(item.EndTime)} ({item.Difference})</Text>
                                                                                </View>

                                                                                <View style={style.AgendaContentLocationWrap}>
                                                                                    <Ionicons
                                                                                        style={{
                                                                                            height: 20,
                                                                                            width: 20,
                                                                                        }}
                                                                                        name={"location-outline"} size={20} color={Variables.Black} />
                                                                                    <Text style={style.AgendaContentName}>{item.Location}</Text>
                                                                                </View>

                                                                                {
                                                                                    item.UserId == loggedData?.id && (
                                                                                        <Text style={[style.meetingHost, { color: loggedData.event.PrimaryColor }]}>{Translation.getText("You are the host", translations, language)}</Text>
                                                                                    )
                                                                                }
                                                                            </TouchableOpacity>

                                                                        </View>
                                                                    )
                                                                })
                                                            }


                                                        </View>
                                                    );

                                                })
                                            }

                                            return null;
                                        })
                                    )
                                }

                                {
                                    tab == "workshops" && (
                                        agendaFilters?.Days.map((day: AgendaDaysModel) => {

                                            var findBookmarks = myBookmarks?.filter(
                                                f => f.dayid == day.ItemID.toString()
                                            );

                                            if (findBookmarks && findBookmarks.length > 0) {
                                                return findBookmarks.map((p: any, index: number) => {

                                                    var bookmarkDate: MyBookMarkViewModel = p;

                                                    return (
                                                        <View style={style.partnerCategoryWrap} key={`date-${index}`}>
                                                            <Text style={style.partnerCategoryText}>
                                                                {language == "en-US"?day.Name: day.ArabicName}
                                                            </Text>

                                                            {
                                                                bookmarkDate.sessions.map((sessionId: any, i: number) => {

                                                                    var item = AgendaData?.find(
                                                                        f => f.ItemID.toString() == sessionId
                                                                    );

                                                                    if (!item) return null;

                                                                    var findBookmark = bookmarkSessions.find(
                                                                        f => f == item?.ItemID.toString()
                                                                    );

                                                                    return (
                                                                        <TouchableOpacity key={`session-${index}-${i}`} onPress={(e) => navigation.navigate("AgendaDetail", { id: item?.ItemID.toString() })}>
                                                                            <View style={style.AgendaContentWrap}>
                                                                                <View>
                                                                                    <Text
                                                                                        numberOfLines={1}
                                                                                        ellipsizeMode="tail"
                                                                                        style={[style.AgendaContentType, { width: "100%" }]}>{Helpers.dateFormat(day.Date.toString(), language)}</Text>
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
                                                                                    SessionBookmark(item?.ItemID.toString(), day.ItemID.toString());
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
                                                                    );
                                                                })
                                                            }
                                                        </View>
                                                    );
                                                });
                                            }

                                            return null;
                                        })
                                    )
                                }

                            </View>
                        </View>
                    </View>
                </ScrollView>
                <FooterComponent activeTab={"Schedules"} translations={translations} language={language} />
            </View>
        )
    )
}