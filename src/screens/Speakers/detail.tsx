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
import { SessionDateAPIResponse, SessionViewModel, SpeakerPortalAPIResponse, SpeakerWebsiteAPIResponse } from "../../../sysmodels/SessionSpeaker";
import { RoundImage } from "../../components/ImageComponent";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import SpeakerAPIViewModel from "../../../sysmodels/SpeakerModel";
import { AgendaModel, SpeakerSessionsViewModel } from "../../../sysmodels/AgendaModel";

type NavigationProp = StackNavigationProp<RootStackParamList, 'SpeakersDetail'>;

export default function SpeakersDetail() {

    const navigation = useNavigation<NavigationProp>();

    const route = useRoute();
    const { id } = route.params as { id: string };

    const [partner, setPartner] = useState<SpeakerAPIViewModel>();

    const [speakerSessions, setSpeakerSessions] = useState<Array<SpeakerSessionsViewModel>>();

    const [bookmarkSessions, setBookmarkSessions] = useState(Array<string>);

    const [isLoaded, setIsLoaded] = useState(false);

    const [uniqueId, setUniqueId] = useState("");

    const [userId, setUserId] = useState("");

    const [ActiveEvent, setActiveEvent] = useState<ActiveEventModel>();

    const previousRoute = { name: "Speakers", params: {} };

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
            GetSpeakerDetail();
            SpeakerSessions();
        }
    }, [id]);

    useEffect(() => {
        if (userId) {
            MyBookmarks();
        }
    }, [userId]);

    function GetSpeakerDetail() {
        axios.get(`${Globals.Speakers_API_URL}website/GetSpeakerDetail?RegisterFormId=${id}`).then((r: any) => {
            const response: SpeakerAPIViewModel = r.data;
            setPartner(response);
            setIsLoaded(true);
        })
    }

    function SpeakerSessions() {
        axios.get(`${Globals.Speakers_API_URL}website/SpeakerSessions?RegisterFormId=${id}&EventId=${ActiveEvent?.EventId}`).then((r: any) => {
            const response: Array<SpeakerSessionsViewModel> = r.data;
            setSpeakerSessions(response);
        })
    }

    function MyBookmarks() {
        axios.get(`${Globals.API_URL}website/MySessions?userId=${userId}`).then((r: any) => {
            const response: Array<string> = r.data;
            setBookmarkSessions(response);
        })
    }

    function SessionBookmark(sessionid: string, Day: string) {
        setIsLoaded(false);
        axios.get(`${Globals.API_URL}website/SessionBookmark?userId=${userId}&sessionid=${sessionid}&sessionDay=${Day}`).then((r: any) => {
            const response: Array<boolean> = r.data;

            MyBookmarks();
            setIsLoaded(true);
        })
    }

    return (
        <View style={style.PageWrap}>

            <HeaderComponent heading={"Speakers"} previousRoute={previousRoute} primaryColor={ActiveEvent?.PrimaryColor} />

      <View style={{ marginTop: 50, flex: 1 }}>
            <ScrollView>

                <View style={[style.PartnerDetailContentWrap]}>

                    {
                        RoundImage(partner?.Image, `${partner?.FirstName} ${partner?.LastName}`)
                    }

                    <Text style={style.PartnerDetailHeading}>{partner?.FirstName} {partner?.LastName}</Text>
                    <Text style={style.PartnerDetailSubHeading}>{partner?.Designation}</Text>
                    <Text style={style.PartnerDetailSubHeading}>{partner?.Company}</Text>

                    {
                        partner?.Profile && (
                            <View>
                                <Text style={[style.PartnerDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Profile</Text>
                                <Text style={style.PartnerDetailValue}>{partner?.Profile}</Text>
                            </View>
                        )
                    }
                </View>

                {
                    speakerSessions?.map((p: any, index: number) => {
                        var date: SpeakerSessionsViewModel = p;
                        return (
                            <View style={style.partnerCategoryWrap} key={index}>
                                <Text style={[style.partnerCategoryText, { backgroundColor: ActiveEvent?.PrimaryColor }]}>{date.Day}</Text>

                                {
                                    date.Items.map((p: any, index: number) => {
                                        var item: AgendaModel = p;
                                        var findBookmark = bookmarkSessions.find((f => f == item.ItemID.toString()));

                                        return (
                                            <TouchableOpacity key={`session-${index}`} onPress={(e) => navigation.replace("AgendaDetail", { id: item.ItemID.toString() })}>
                                                <View style={style.AgendaContentWrap}>
                                                    <Text style={[style.AgendaContentTime, { color: ActiveEvent?.PrimaryColor }]}>{item.StartTime} - {item.EndTime}</Text>
                                                    <Text style={style.AgendaContentName}>{item.SessionName}</Text>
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
                                                        SessionBookmark(item.ItemID.toString(), date.DayId);
                                                    }}>
                                                        {
                                                            findBookmark ? (
                                                                <Image source={require("../../assets/imgs/icons/short-bookmark-active.png")} />
                                                            ) : (
                                                                <Image source={require("../../assets/imgs/icons/short-bookmark.png")} />
                                                            )
                                                        }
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