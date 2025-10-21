import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, Image, Modal, ScrollView, Text, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import style from "../../assets/styles/partners";
import { useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import HeaderComponent from "../../components/HeaderComponent";
import axios from "axios";
import Globals from "../../../modules/Globals";
import LoaderComponent from "../../components/LoaderComponent";
import React from "react";
import { MeetingViewModel, MyMeetingsViewModel } from "../../../sysmodels/MeetingModel";
import Variables from "../../../modules/Variables";
import { MyBookmarksAPIResponse, SessionViewModel } from "../../../sysmodels/SessionSpeaker";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import { AgendaFiltersModel, AgendaModel, MyBookMarkViewModel } from "../../../sysmodels/AgendaModel";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Networking'>;

export default function Networking() {

    const navigation = useNavigation<NavigationProp>();

    const [tab, setTab] = useState("meetings");

    const [meetings, setMeetings] = useState<Array<MyMeetingsViewModel>>();

    const [AgendaData, setAgendaData] = useState<Array<AgendaModel>>();

    const [myBookmarks, setMyBookmarks] = useState<Array<MyBookMarkViewModel>>();

    const [agendaFilters, setAgendaFiltersData] = useState<AgendaFiltersModel>();

    const [isLoaded, setIsLoaded] = useState(false);

    const [uniqueId, setUniqueId] = useState("");

    const [userId, setUserId] = useState("");

    const [ActiveEvent, setActiveEvent] = useState<ActiveEventModel>();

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
        if (ActiveEvent) {
            axios.get(`${Globals.Speakers_API_URL}website/AgendaFilters?EventId=${ActiveEvent?.EventId}`).then((r: any) => {
                const response: AgendaFiltersModel = r.data;
                setAgendaFiltersData(response);
            });

            axios.get(`${Globals.Speakers_API_URL}website/AllSessions?EventId=${ActiveEvent?.EventId}`).then((r: any) => {
                var response: Array<AgendaModel> = r.data;
                setAgendaData(response);
            });
        }
    }, [ActiveEvent]);

    useEffect(() => {
        if (userId) {
            axios.get(`${Globals.API_URL}Meeting/All?user_id=${userId}`).then((r: any) => {
                const response: Array<MyMeetingsViewModel> = r.data;
                setMeetings(response);
                setIsLoaded(true);
            });

            MyBookmarks();
        }
    }, [userId]);

    function MyBookmarks() {
        axios.get(`${Globals.API_URL}website/MyBookmarkSessions?userId=${userId}`).then((r: any) => {
            const response: Array<MyBookMarkViewModel> = r.data;
            setMyBookmarks(response);
        });
    }

    function SessionBookmark(sessionid: string, filterDay: string) {
        setIsLoaded(false);
        axios.get(`${Globals.API_URL}website/SessionBookmark?userId=${userId}&sessionid=${sessionid}&sessionDay=${filterDay}`).then((r: any) => {
            const response: Array<boolean> = r.data;

            MyBookmarks();
            setIsLoaded(true);
        })
    }

    return (
        <View style={style.PageWrap}>

            <HeaderComponent heading={"My Schedule"} previousRoute={previousRoute} primaryColor={ActiveEvent?.PrimaryColor} />

            <View style={{ marginTop: 65, flex: 1 }}>
                <ScrollView>
                    <View style={[style.buttonGroup, { marginBottom: 20 }]}>
                        <TouchableOpacity onPress={(e) => { setTab("meetings") }} style={{ width: "50%" }}>
                            <Text style={[style.buttonTab, tab == "meetings" && (style.buttonTabActive, { backgroundColor: ActiveEvent?.PrimaryColor, color: "white" }), { borderColor: ActiveEvent?.PrimaryColor }]}>Meetings</Text>
                        </TouchableOpacity>

                        <TouchableOpacity onPress={(e) => { setTab("workshops") }} style={{ width: "50%" }}>
                            <Text style={[style.buttonTab, tab == "workshops" && (style.buttonTabActive, { backgroundColor: ActiveEvent?.PrimaryColor, color: "white" }), { borderColor: ActiveEvent?.PrimaryColor, }]}>Sessions</Text>
                        </TouchableOpacity>
                    </View>
                    {
                        tab == "meetings" && (
                            meetings?.map((p: any, index: number) => {
                                var date: MyMeetingsViewModel = p;
                                return (
                                    <View style={style.partnerCategoryWrap} key={index}>
                                        <Text style={[style.partnerCategoryText, { backgroundColor: ActiveEvent?.PrimaryColor }]}>{agendaFilters?.Days.find((f => f.ItemID.toString() == date.Date))?.Name}</Text>

                                        {
                                            date.Meetings.map((p: any, index: number) => {
                                                var item: MeetingViewModel = p;
                                                var statusColor = ActiveEvent?.PrimaryColor;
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
                                                    <TouchableOpacity key={`meeting-${index}`} onPress={(e) => navigation.replace("MeetingDetail", { id: item.Id })}>
                                                        <View style={style.AgendaContentWrap}>
                                                            <View style={style.AgendaContentDiffernceWrapper}>
                                                                <Text style={[style.AgendaContentTime, { fontSize: 14 }]}>{Helpers.formatTime(item.StartTime)} - {Helpers.formatTime(item.EndTime)}</Text>
                                                                <Text style={style.AgendaContentTimeDifference}>{item.Difference}</Text>
                                                            </View>
                                                            {
                                                                item.UserId == userId && (
                                                                    <Text style={style.meetingHost}>You are the host</Text>
                                                                )
                                                            }
                                                            <Text style={style.AgendaContentHeading}>{item.Title}</Text>
                                                            <View style={style.AgendaContentLocationWrap}>
                                                                <Image style={style.AgendaContentLocation} source={require("../../assets/imgs/icons/floorplan.png")} />
                                                                <Text style={style.AgendaContentName}>{item.Location}</Text>
                                                            </View>

                                                            <Text style={[
                                                                style.meetingStatus,
                                                                { backgroundColor: statusColor }
                                                            ]}>{statusLabel}</Text>
                                                        </View>
                                                    </TouchableOpacity>
                                                )
                                            })
                                        }

                                    </View>
                                )
                            })
                        )
                    }

                    {
                        tab == "workshops" && (
                            myBookmarks?.map((p: any, index: number) => {
                                var date: MyBookMarkViewModel = p;
                                return (
                                    <View style={style.partnerCategoryWrap} key={index}>
                                        <Text style={[style.partnerCategoryText, { backgroundColor: ActiveEvent?.PrimaryColor }]}>{agendaFilters?.Days.find((f => f.ItemID.toString() == date.dayid))?.Name}</Text>

                                        {
                                            date.sessions.map((p: any, index: number) => {
                                                var session: string = p;
                                                var item = AgendaData?.find((f => f.ItemID.toString() == session));
                                                if (item) {
                                                    return (
                                                        <TouchableOpacity key={`session-${index}`} onPress={(e) => navigation.replace("AgendaDetail", { id: item?.ItemID.toString() })}>
                                                            <View style={style.AgendaContentWrap}>
                                                                <Text style={[style.AgendaContentTime, { color: ActiveEvent?.PrimaryColor }]}>{item.StartTime} - {item.EndTime}</Text>
                                                                <Text style={[style.AgendaContentName, {fontWeight: "600", marginBottom: 5}]}>{item.SessionName}</Text>
                                                                {
                                                                    item.SessionType && (
                                                                        <Text style={style.AgendaContentName}>Session Type: {item.SessionType}</Text>
                                                                    )
                                                                }

                                                                {
                                                                    item.Track && (
                                                                        <Text style={style.AgendaContentName}>Track: {item.Track}</Text>
                                                                    )
                                                                }

                                                                {
                                                                    item.Room && (
                                                                        <Text style={style.AgendaContentName}>Room: {item.Room}</Text>
                                                                    )
                                                                }

                                                                <TouchableOpacity style={style.shortBookmarkWrap} key={index} onPress={() => {
                                                                    SessionBookmark(item?.ItemID?.toString() ?? "", date.dayid);
                                                                }}>
                                                                    <Image source={require("../../assets/imgs/icons/short-bookmark-active.png")} />
                                                                </TouchableOpacity>
                                                            </View>
                                                        </TouchableOpacity>
                                                    )
                                                }
                                            })
                                        }

                                    </View>
                                )
                            })
                        )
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