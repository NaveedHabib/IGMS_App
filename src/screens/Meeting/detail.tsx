import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Alert, Button, Image, Linking, Modal, ScrollView, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native"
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
import { MeetingViewModel } from "../../../sysmodels/MeetingModel";
import Variables from "../../../modules/Variables";
import { BoxImage } from "../../components/ImageComponent";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import { AgendaFiltersModel } from "../../../sysmodels/AgendaModel";

type NavigationProp = StackNavigationProp<RootStackParamList, 'MeetingDetail'>;

export default function MeetingDetail() {

    const navigation = useNavigation<NavigationProp>();

    const [isLoaded, setIsLoaded] = useState(false);

    const route = useRoute();
    const { id } = route.params as { id: string };

    const [partner, setPartner] = useState<MeetingViewModel>();

    const [statusColor, setstatusColor] = useState("");
    const [statusLabel, setstatusLabel] = useState("");

    const [uniqueId, setUniqueId] = useState("");

    const [userId, setUserId] = useState("");

    const [agendaFilters, setAgendaFiltersData] = useState<AgendaFiltersModel>();
    
    const [ActiveEvent, setActiveEvent] = useState<ActiveEventModel>();

    const previousRoute = { name: "AttendeesDetail", params: { id: (userId == partner?.attendee.RegisterFormID.toString()? partner.host.RegisterFormID.toString(): partner?.attendee.RegisterFormID.toString()) } };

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
        if (id && ActiveEvent) {
            axios.get(`${Globals.API_URL}Meeting/MeetingDetail?id=${id}`).then((r: any) => {
                const response: MeetingViewModel = r.data;
                if (response) {
                    if (response.Status == "pending") {
                        setstatusColor(ActiveEvent?.PrimaryColor);
                        setstatusLabel("Pending");
                    }
                    if (response.Status == "approved") {
                        setstatusColor(Variables.SuccessColor);
                        setstatusLabel("Confirmed");
                    }
                    if (response.Status == "rejected") {
                        setstatusColor(Variables.DangerColor);
                        setstatusLabel("Rejected");
                    }
                }

                setPartner(response);
                setIsLoaded(true);
            }) 
        }
    }, [id, ActiveEvent]);

    function DeleteMeeting() {
        if (partner) {
            axios.get(`${Globals.API_URL}Meeting/DeleteMeeting?id=${id}`).then((r: any) => {
                navigation.replace(previousRoute.name, previousRoute.params);
            });
        }
    }

    function MeetingStatus(status: string) {
        if (partner) {
            axios.get(`${Globals.API_URL}Meeting/MeetingStatus?id=${id}&status=${status}`).then((r: any) => {
                navigation.replace(previousRoute.name, previousRoute.params);
            });
        }
    }

    return (
        <View style={style.PageWrap}>

            <HeaderComponent heading={"Meeting"} previousRoute={previousRoute} primaryColor={ActiveEvent?.PrimaryColor} />
<View style={{ marginTop: 50, flex: 1 }}>
            <ScrollView>

                {
                    partner ? (
                        <View style={[style.PartnerDetailContentWrap]}>

                            {
                                partner?.UserId == userId && (
                                    <TouchableOpacity style={style.editMeeting} onPress={(e) => {
                                        navigation.replace("EditMeeting", { id: id })
                                    }}>
                                        <Text style={[style.editMeetingText, {color: ActiveEvent?.PrimaryColor}]}>edit</Text>
                                    </TouchableOpacity>
                                )
                            }

                            <Text style={style.PartnerDetailHeading}>{partner?.Title}</Text>

                            <View>
                                <Text style={[style.PartnerDetailLabel, {color: ActiveEvent?.PrimaryColor}]}>Day</Text>
                                <Text style={style.PartnerDetailValue}>{agendaFilters?.Days.find((f => f.ItemID.toString() == partner?.Date))?.Name}</Text>
                            </View>

                            <View>
                                <Text style={[style.PartnerDetailLabel, {color: ActiveEvent?.PrimaryColor}]}>Time</Text>
                                {
                                    partner && (
                                        <Text style={style.PartnerDetailValue}>{Helpers.formatTime(partner.StartTime)} - {Helpers.formatTime(partner.EndTime)}  {partner?.Difference}</Text>
                                    )
                                }
                            </View>

                            <View>
                                <Text style={[style.PartnerDetailLabel, {color: ActiveEvent?.PrimaryColor}]}>Location</Text>
                                <Text style={style.PartnerDetailValue}>{partner?.Location}</Text>
                            </View>

                            <View>
                                <Text style={[style.PartnerDetailLabel, {color: ActiveEvent?.PrimaryColor}]}>Status</Text>
                                <Text style={[style.PartnerDetailValue, { backgroundColor: statusColor, color: "white", width: 100, textAlign: "center", padding: 5, borderRadius: 5, marginTop: 3 }]}>{statusLabel}</Text>
                            </View>

                            <View>
                                <Text style={[style.PartnerDetailLabel, {color: ActiveEvent?.PrimaryColor}]}>Details</Text>
                                <Text style={style.PartnerDetailValue}>{partner?.Description}</Text>
                            </View>

                            <View>
                                <Text style={[style.PartnerDetailLabel, {color: ActiveEvent?.PrimaryColor}]}>Host</Text>
                                {
                                    partner?.host && (
                                        <TouchableOpacity onPress={(e) => {
                                            if (partner.UserId != userId) {
                                                navigation.replace("AttendeesDetail", { id: partner.host.RegisterFormID.toString() })
                                            }
                                        }}>
                                            <View style={[style.partnerWrap, {backgroundColor: ActiveEvent?.PrimaryColorOpacity}]}>
                                                <View style={style.partnerImageWrap}>

                                                    {
                                                        BoxImage(partner?.host.ProfilePicture, `${partner?.host.FirstName} ${partner?.host.LastName}`)
                                                    }

                                                </View>
                                                <View style={style.partnerContent}>
                                                    <Text style={style.partnerContentName}>{partner?.host.FirstName} {partner?.host.LastName}</Text>
                                                    <Text style={style.partnerContentSubName}>{partner?.host.JobTitle}</Text>
                                                    <Text style={style.partnerContentSubName}>{partner?.host.Company}</Text>
                                                </View>
                                            </View>
                                        </TouchableOpacity>
                                    )
                                }


                            </View>

                            <View>
                                <Text style={[style.PartnerDetailLabel, {color: ActiveEvent?.PrimaryColor}]}>Attendee</Text>
                                {
                                    partner?.attendee && (
                                        <TouchableOpacity onPress={(e) => {
                                            if (partner.MeetingWith != userId) {
                                                navigation.replace("AttendeesDetail", { id: partner.attendee.RegisterFormID.toString() })
                                            }
                                        }}>
                                            <View style={[style.partnerWrap, {backgroundColor: ActiveEvent?.PrimaryColorOpacity}]}>
                                                 <View style={style.partnerImageWrap}>
                                                    {
                                                        BoxImage(partner?.attendee.ProfilePicture, `${partner?.attendee.FirstName} ${partner?.attendee.LastName}`)
                                                    }
                                                </View>
                                                <View style={style.partnerContent}>
                                                    <Text style={style.partnerContentName}>{partner?.attendee.FirstName} {partner?.attendee.LastName}</Text>
                                                    <Text style={style.partnerContentSubName}>{partner?.attendee.JobTitle}</Text>
                                                     <Text style={style.partnerContentSubName}>{partner?.host.Company}</Text>
                                                </View>
                                            </View>
                                        </TouchableOpacity>
                                    )
                                }
                            </View>

                            {
                                partner?.UserId == userId ? (
                                    <TouchableOpacity style={style.DeleteButtonWrap} onPress={(e) => {
                                        Alert.alert(
                                            "Confirm Delete",
                                            "Are you sure you want to delete this item?",
                                            [
                                                { text: "Cancel", style: "cancel" },
                                                { text: "OK", onPress: () => DeleteMeeting() },
                                            ]
                                        );
                                    }}>
                                        <Text style={style.DeleteButtonText}>Delete</Text>
                                    </TouchableOpacity>
                                ) : (
                                    partner?.Status == "pending" && (
                                        <View style={style.buttonGroup}>
                                            <TouchableOpacity style={style.ApproveButtonWrap} onPress={(e) => {
                                                Alert.alert(
                                                    "Confirm Approve",
                                                    "Are you sure you want to approve this item?",
                                                    [
                                                        { text: "Cancel", style: "cancel" },
                                                        { text: "OK", onPress: () => MeetingStatus("approved") },
                                                    ]
                                                );
                                            }}>
                                                <Text style={style.DeleteButtonText}>Approve</Text>
                                            </TouchableOpacity>

                                            <TouchableOpacity style={style.RejectButtonWrap} onPress={(e) => {
                                                Alert.alert(
                                                    "Confirm Reject",
                                                    "Are you sure you want to reject this item?",
                                                    [
                                                        { text: "Cancel", style: "cancel" },
                                                        { text: "OK", onPress: () => MeetingStatus("rejected") },
                                                    ]
                                                );
                                            }}>
                                                <Text style={style.DeleteButtonText}>Reject</Text>
                                            </TouchableOpacity>
                                        </View>
                                    )
                                )
                            }

                        </View>
                    ) : (
                        <View style={[style.PartnerDetailContentWrap, {marginTop: 50}]}>
                            <Text style={style.PartnerDetailHeading}>Meeting not found.</Text>
                        </View>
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