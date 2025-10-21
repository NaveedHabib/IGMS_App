import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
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
import { RegistrantViewModel } from "../../../sysmodels/AttendeesModel";
import { MeetingViewModel, MyMeetingsViewModel } from "../../../sysmodels/MeetingModel";
import Variables from "../../../modules/Variables";
import { RoundImage } from "../../components/ImageComponent";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import { AgendaFiltersModel } from "../../../sysmodels/AgendaModel";

type NavigationProp = StackNavigationProp<RootStackParamList, 'AttendeesDetail'>;

export default function AttendeesDetail() {

    const navigation = useNavigation<NavigationProp>();

    const [isLoaded, setIsLoaded] = useState(false);

    const route = useRoute();
    const { id } = route.params as { id: string };

    const [partner, setPartner] = useState<RegistrantViewModel>();
    const [meetings, setMeetings] = useState<Array<MyMeetingsViewModel>>();

    const [agendaFilters, setAgendaFiltersData] = useState<AgendaFiltersModel>();

    const [uniqueId, setUniqueId] = useState("");

    const [userId, setUserId] = useState("");

    const [ActiveEvent, setActiveEvent] = useState<ActiveEventModel>();

    const previousRoute = { name: "Attendees", params: {} };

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
            })
        }
    }, [ActiveEvent]);

    useEffect(() => {
        if (userId) {
            axios.get(`${Globals.API_URL}Meeting/MyMeetings?user_id=${userId}&meeting_with=${id}`).then((r: any) => {
                const response: Array<MyMeetingsViewModel> = r.data;
                setMeetings(response);
            })
        }
    }, [userId]);

    useEffect(() => {
        if (id) {
            axios.get(`${Globals.API_URL}Registration/Profile?userid=${id}`).then((r: any) => {
                const response: RegistrantViewModel = r.data.data;
                setPartner(response);
                setIsLoaded(true);
            });
        }
    }, [id]);
    return (
        <View style={style.PageWrap}>

            <HeaderComponent heading={"Matchmaking/Meetings"} previousRoute={previousRoute} primaryColor={ActiveEvent?.PrimaryColor} />

            <View style={{ marginTop: 50, flex: 1 }}>
                <ScrollView>

                    <View style={[style.PartnerDetailContentWrap]}>
                        {
                            RoundImage(partner?.ProfilePicture, `${partner?.FirstName} ${partner?.LastName}`)
                        }

                        <Text style={style.PartnerDetailHeading}>{partner?.FirstName} {partner?.LastName}</Text>

                        {
                            partner?.Company && (
                                <View>
                                    <Text style={[style.PartnerDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Organization</Text>
                                    <Text style={style.PartnerDetailValue}>{partner?.Company}</Text>
                                </View>
                            )
                        }

                        {
                            partner?.JobTitle && (
                                <View>
                                    <Text style={[style.PartnerDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Job Title</Text>
                                    <Text style={style.PartnerDetailValue}>{partner?.JobTitle}</Text>
                                </View>
                            )
                        }

                        {
                            partner?.Country && (
                                <View>
                                    <Text style={[style.PartnerDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Country</Text>
                                    <Text style={style.PartnerDetailValue}>{partner?.Country}</Text>
                                </View>
                            )
                        }

                        {
                            partner?.MyProfile && (
                                <View>
                                    <Text style={[style.PartnerDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Nature of your business</Text>
                                    <Text style={style.PartnerDetailValue}>{partner?.MyProfile}</Text>
                                </View>
                            )
                        }

                        {
                            partner?.MyInterest && (
                                <View>
                                    <Text style={[style.PartnerDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Interested in</Text>
                                    <Text style={style.PartnerDetailValue}>{partner?.MyInterest}</Text>
                                </View>
                            )
                        }

                        {
                            partner?.Linkedin && (
                                <View>
                                    <Text style={[style.PartnerDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Linkedin</Text>
                                    <TouchableOpacity onPress={() => {
                                        Linking.openURL(partner.Linkedin)
                                    }}>
                                        <Text style={style.PartnerDetailValue}>Click to open profile</Text>
                                    </TouchableOpacity>
                                </View>
                            )
                        }

                        {
                            partner?.AccessPackage && (
                                <View>
                                    <Text style={[style.PartnerDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Package</Text>
                                    <Text style={style.PartnerDetailValue}>{partner?.AccessPackage}</Text>
                                </View>
                            )
                        }

                    </View>

                    <View style={style.MeetingButtonWrap}>
                        <TouchableOpacity style={[style.MeetingButton, { backgroundColor: ActiveEvent?.PrimaryColor }]} onPress={(e) => navigation.replace("CreateMeeting", { id: id })}>
                            <Text style={[style.MeetingButtonText]}>Create Meeting Request</Text>
                        </TouchableOpacity>
                    </View>

                    {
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