import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Alert, Button, Image, ImageBackground, Linking, Modal, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import style from "../../assets/styles/partners";
import React, { useCallback, useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import HeaderComponent from "../../components/HeaderComponent";
import axios from "axios";
import Globals from "../../../modules/Globals";
import { MeetingViewModel } from "../../../sysmodels/MeetingModel";
import Variables from "../../../modules/Variables";
import { BoxImage, RoundImage } from "../../components/ImageComponent";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import { AgendaFiltersModel } from "../../../sysmodels/AgendaModel";
import loginModel from "../../../sysmodels/loginModel";
import AttendeesListSkeleton from "../Attendees/listskeleton";
import genericStyle from "../../assets/styles/generic";
import Ionicons from "react-native-vector-icons/Ionicons";

type NavigationProp = StackNavigationProp<RootStackParamList, 'MeetingDetail'>;

export default function MeetingDetail() {

    const navigation = useNavigation<NavigationProp>();

    const route = useRoute();
    const { id } = route.params as { id: string };

    const [loggedData, setLoggedinData] = useState<loginModel>();

    const [loading, setLoading] = useState(true);

    const [refreshCount, setRefreshCount] = useState(0);

    const [meetingDetail, setMeetingDetail] = useState<MeetingViewModel>();

    const [statusLabel, setstatusLabel] = useState("");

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

    useEffect(() => {
        if (loggedData) {
            GetAgendaFilters();
            GetMeetingDetail();
        }
    }, [loggedData]);

    useEffect(() => {
        if (loggedData) {
            GetMeetingDetail();
        }
    }, [refreshCount]);

    function GetAgendaFilters() {
        axios.get(`${Globals.Speakers_API_URL}website/AgendaFilters?EventId=${loggedData?.event?.EventId}`).then((r: any) => {
            const response: AgendaFiltersModel = r.data;
            setAgendaFiltersData(response);
        })
    }

    function GetMeetingDetail() {
        if (loggedData) {
            axios.get(`${Globals.API_URL}Meeting/MeetingDetail?id=${id}`).then((r: any) => {
                const response: MeetingViewModel = r.data;
                if (response) {
                    if (response.Status == "pending") {
                        setstatusLabel("Pending");
                    }
                    if (response.Status == "approved") {
                        setstatusLabel("Confirmed");
                    }
                    if (response.Status == "rejected") {
                        setstatusLabel("Rejected");
                    }
                }

                setMeetingDetail(response);
                setLoading(false);
            })
        }
    }

    function DeleteMeeting() {
        if (meetingDetail) {
            axios.get(`${Globals.API_URL}Meeting/DeleteMeeting?id=${id}`).then((r: any) => {
                navigation.goBack();
            });
        }
    }

    function MeetingStatus(status: string) {
        if (meetingDetail) {
            axios.get(`${Globals.API_URL}Meeting/MeetingStatus?id=${id}&status=${status}`).then((r: any) => {
                navigation.goBack();
            });
        }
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
                                            name={"arrow-back-outline"} size={25} color={loggedData?.event.PrimaryColor} />
                                    </TouchableOpacity>
                                </View>

                                <Text style={{ color: loggedData?.event.PageBannerHeadingColor, fontSize: Variables.PrimaryTextSize }}>Meeting Details</Text>
                            </View>

                            <View style={{ paddingHorizontal: 15 }}>
                                <View style={{
                                    marginTop: 90,
                                }}></View>
                            </View>

                        </ImageBackground>
                        <View style={style.PageWrap}>

                            {
                                meetingDetail ? (
                                    <View style={[style.PartnerDetailContentWrap]}>

                                        {
                                            meetingDetail?.UserId == loggedData?.id && (
                                                <View style={{
                                                    flexDirection: "row",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    gap: 10,
                                                    position: "absolute",
                                                    top: 0,
                                                    right: 15,
                                                    zIndex: 1,
                                                }}>
                                                    <TouchableOpacity style={style.editMeetingWrap} onPress={(e) => {
                                                        navigation.navigate("EditMeeting", { id: id })
                                                    }}>
                                                        <Ionicons
                                                            style={{
                                                                height: 15,
                                                                width: 15,
                                                            }}
                                                            name={"pencil-outline"} size={15} color={Variables.Black} />

                                                        <Text style={[style.editMeetingText]}>edit</Text>
                                                    </TouchableOpacity>

                                                    <TouchableOpacity style={style.editMeetingWrap} onPress={(e) => {
                                                        Alert.alert(
                                                            "Confirm Delete",
                                                            "Are you sure you want to delete this meeting?",
                                                            [
                                                                { text: "Cancel", style: "cancel" },
                                                                { text: "OK", onPress: () => DeleteMeeting() },
                                                            ]
                                                        );
                                                    }}>
                                                        <Ionicons
                                                            style={{
                                                                height: 15,
                                                                width: 15,
                                                            }}
                                                            name={"trash-outline"} size={15} color={Variables.Black} />
                                                        <Text style={[style.editMeetingText]}>Delete</Text>
                                                    </TouchableOpacity>
                                                </View>
                                            )
                                        }

                                        {
                                            meetingDetail?.UserId != loggedData?.id && (
                                                meetingDetail?.Status == "pending" && (

                                                    <View style={{
                                                        flexDirection: "row",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        gap: 10,
                                                        position: "absolute",
                                                        top: 0,
                                                        right: 15,
                                                        zIndex: 1,
                                                    }}>
                                                        <TouchableOpacity style={style.editMeetingWrap} onPress={(e) => {
                                                            Alert.alert(
                                                                "Confirm Approve",
                                                                "Are you sure you want to approve this item?",
                                                                [
                                                                    { text: "Cancel", style: "cancel" },
                                                                    { text: "OK", onPress: () => MeetingStatus("approved") },
                                                                ]
                                                            );
                                                        }}>
                                                            <Ionicons
                                                            style={{
                                                                height: 15,
                                                                width: 15,
                                                            }}
                                                            name={"checkmark-outline"} size={15} color={Variables.Black} />
                                                        <Text style={[style.editMeetingText]}>Approve</Text>
                                                        </TouchableOpacity>

                                                        <TouchableOpacity style={style.editMeetingWrap} onPress={(e) => {
                                                            Alert.alert(
                                                                "Confirm Reject",
                                                                "Are you sure you want to reject this item?",
                                                                [
                                                                    { text: "Cancel", style: "cancel" },
                                                                    { text: "OK", onPress: () => MeetingStatus("rejected") },
                                                                ]
                                                            );
                                                        }}>
                                                              <Ionicons
                                                            style={{
                                                                height: 15,
                                                                width: 15,
                                                            }}
                                                            name={"close-outline"} size={15} color={Variables.Black} />
                                                        <Text style={[style.editMeetingText]}>Reject</Text>
                                                        </TouchableOpacity>
                                                    </View>
                                                )
                                            )
                                        }

                                        <View>
                                            <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>Date</Text>
                                            <Text style={[style.PartnerDetailValue, { marginBottom: 15, paddingBottom: 15, borderBottomWidth: 1, borderColor: Variables.TextFieldColor }]}>{agendaFilters?.Days.find((f => f.ItemID.toString() == meetingDetail?.Date))?.Name}</Text>
                                        </View>

                                        <View>
                                            <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>Time</Text>
                                            {
                                                meetingDetail && (
                                                    <Text style={[style.PartnerDetailValue, { marginBottom: 10 }]}>{Helpers.formatTime(meetingDetail.StartTime)} - {Helpers.formatTime(meetingDetail.EndTime)}</Text>
                                                )
                                            }
                                        </View>

                                        <View>
                                            <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>Duration</Text>
                                            <Text style={[style.PartnerDetailValue, { marginBottom: 15, paddingBottom: 15, borderBottomWidth: 1, borderColor: Variables.TextFieldColor }]}>{meetingDetail.Difference}</Text>
                                        </View>

                                        <View>
                                            <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>Meeting Agenda</Text>
                                            <Text style={[style.PartnerDetailValue, { marginBottom: 15, paddingBottom: 15, borderBottomWidth: 1, borderColor: Variables.TextFieldColor }]}>{meetingDetail.Title}</Text>
                                        </View>

                                        <View>
                                            <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>Location</Text>
                                            <Text style={[style.PartnerDetailValue, { marginBottom: 15, paddingBottom: 15, borderBottomWidth: 1, borderColor: Variables.TextFieldColor }]}>{meetingDetail?.Location}</Text>
                                        </View>

                                        <View>
                                            <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>Status</Text>
                                            <Text style={[style.PartnerDetailValue, { marginBottom: 15, paddingBottom: 15, borderBottomWidth: 1, borderColor: Variables.TextFieldColor }]}>{statusLabel}</Text>
                                        </View>

                                        <View>
                                            <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>Details</Text>
                                            <Text style={[style.PartnerDetailValue, { marginBottom: 15, paddingBottom: 15, borderBottomWidth: 1, borderColor: Variables.TextFieldColor }]}>{meetingDetail?.Description}</Text>
                                        </View>

                                        <View>
                                            <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>Host</Text>
                                            {
                                                meetingDetail?.host && (
                                                    <TouchableOpacity onPress={(e) => {
                                                        if (meetingDetail.UserId != loggedData?.id) {
                                                            navigation.navigate("AttendeesDetail", { id: meetingDetail.host.RegisterFormID.toString() })
                                                        }
                                                    }}>
                                                        <View style={[style.partnerWrap, { backgroundColor: loggedData?.event.PrimaryColorOpacity }]}>
                                                            {
                                                                RoundImage(meetingDetail.host.ProfilePicture, `${meetingDetail.host.FirstName} ${meetingDetail.host.LastName}`, 75)
                                                            }
                                                            <View style={style.partnerContent}>
                                                                <Text style={style.partnerContentName}>{meetingDetail.host.FirstName} {meetingDetail.host.LastName}</Text>
                                                                <Text
                                                                    numberOfLines={1}
                                                                    ellipsizeMode="tail"
                                                                    style={[style.partnerContentSubName, { width: "100%" }]}>{meetingDetail.host.JobTitle}</Text>
                                                                <Text
                                                                    numberOfLines={1}
                                                                    ellipsizeMode="tail"
                                                                    style={[style.partnerContentSubName, { width: "100%" }]}>{meetingDetail.host.Company}</Text>
                                                            </View>

                                                            {
                                                                meetingDetail.UserId != loggedData?.id && (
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
                                                                            name={"arrow-forward-outline"} size={25} color={loggedData?.event.PrimaryColor} />
                                                                    </View>
                                                                )
                                                            }

                                                        </View>
                                                    </TouchableOpacity>
                                                )
                                            }


                                        </View>

                                        <View>
                                            <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>Attendee</Text>
                                            {
                                                meetingDetail?.attendee && (
                                                    <TouchableOpacity onPress={(e) => {
                                                        if (meetingDetail.MeetingWith != loggedData?.id) {
                                                            navigation.navigate("AttendeesDetail", { id: meetingDetail.attendee.RegisterFormID.toString() })
                                                        }
                                                    }
                                                    }>
                                                        <View style={[style.partnerWrap, { backgroundColor: loggedData?.event.PrimaryColorOpacity }]}>
                                                            {
                                                                RoundImage(meetingDetail.attendee.ProfilePicture, `${meetingDetail.attendee.FirstName} ${meetingDetail.attendee.LastName}`, 75)
                                                            }
                                                            <View style={style.partnerContent}>
                                                                <Text style={style.partnerContentName}>{meetingDetail.attendee.FirstName} {meetingDetail.attendee.LastName}</Text>
                                                                <Text
                                                                    numberOfLines={1}
                                                                    ellipsizeMode="tail"
                                                                    style={[style.partnerContentSubName, { width: "100%" }]}>{meetingDetail.attendee.JobTitle}</Text>
                                                                <Text
                                                                    numberOfLines={1}
                                                                    ellipsizeMode="tail"
                                                                    style={[style.partnerContentSubName, { width: "100%" }]}>{meetingDetail.attendee.Company}</Text>
                                                            </View>

                                                            {
                                                                meetingDetail.MeetingWith != loggedData?.id && (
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
                                                                            name={"arrow-forward-outline"} size={25} color={loggedData?.event.PrimaryColor} />
                                                                    </View>
                                                                )
                                                            }

                                                        </View>
                                                    </TouchableOpacity>
                                                )
                                            }
                                        </View>

                                    </View>
                                ) : (
                                    <View style={[style.PartnerDetailContentWrap, { marginTop: 50 }]}>
                                        <Text style={style.PartnerDetailHeading}>Meeting not found.</Text>
                                    </View>
                                )
                            }
                        </View>
                    </View>
                </ScrollView>
                <FooterComponent activeTab={"Home"} />
            </View>

        )
    )
}