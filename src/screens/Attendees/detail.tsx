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
import { RegistrantViewModel } from "../../../sysmodels/AttendeesModel";
import { MeetingViewModel, MyMeetingsViewModel } from "../../../sysmodels/MeetingModel";
import Variables from "../../../modules/Variables";
import { RoundImage } from "../../components/ImageComponent";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import { AgendaFiltersModel } from "../../../sysmodels/AgendaModel";
import loginModel from "../../../sysmodels/loginModel";
import AttendeesListSkeleton from "./listskeleton";
import genericStyle from "../../assets/styles/generic";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useDispatch } from "react-redux";
import { setCurrentChatId, setUnseenChat } from "../../../redux/chatSlice";
import Translation from "../../../modules/Translation";

type NavigationProp = StackNavigationProp<RootStackParamList, 'AttendeesDetail'>;

export default function AttendeesDetail() {

    const navigation = useNavigation<NavigationProp>();

    const route = useRoute();
    const { id } = route.params as { id: string };

    const [loggedData, setLoggedinData] = useState<loginModel>();

    const [loading, setLoading] = useState(true);

    const [businessContact, setBusinessContact] = useState(true);

    const [refreshCount, setRefreshCount] = useState(0);

    const [profile, setProfile] = useState<RegistrantViewModel>();
    const [meetings, setMeetings] = useState<Array<MyMeetingsViewModel>>();

    const [agendaFilters, setAgendaFiltersData] = useState<AgendaFiltersModel>();
    const [isTop, setIsTop] = useState(true);

    const dispatch = useDispatch();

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
            GetMyMeetings();
            GetBusinessContact();
            GetProfile();
        }
    }, [loggedData]);

    useEffect(() => {
        if (loggedData) {
            GetMyMeetings();
            ChatUnseenCount();
            dispatch(setCurrentChatId(""));
        }
    }, [refreshCount]);

    function ChatUnseenCount() {
        axios.get(`${Globals.API_URL}Chat/ChatUnSeenCount?userid=${loggedData?.id}`).then((r: any) => {
            const response: number = r.data;
            dispatch(setUnseenChat(response));
        })
    }

    function GetAgendaFilters() {
        axios.get(`${Globals.Speakers_API_URL}website/AgendaFilters?EventId=${loggedData?.event?.EventId}`).then((r: any) => {
            const response: AgendaFiltersModel = r.data;
            setAgendaFiltersData(response);
        })
    }

    function GetMyMeetings() {
        axios.get(`${Globals.API_URL}Meeting/MyMeetings?user_id=${loggedData?.id}&meeting_with=${id}`).then((r: any) => {
            const response: Array<MyMeetingsViewModel> = r.data;
            setMeetings(response);
        })
    }

    function GetProfile() {
        axios.get(`${Globals.API_URL}Registration/Profile?userid=${id}`).then((r: any) => {
            const response: RegistrantViewModel = r.data.data;
            setProfile(response);
            setLoading(false);
        });
    }

    function GetBusinessContact() {
        axios.get(`${Globals.API_URL}Registration/GetContact?userid=${loggedData?.id}&contactid=${id}&eventid=${loggedData?.event.EventId}`).then((r: any) => {
            const response: boolean = r.data;
            setBusinessContact(response);
        });
    }

    function AddContact() {
        setLoading(true);
        axios.get(`${Globals.API_URL}Registration/AddContact?userid=${loggedData?.id}&contactid=${id}&eventid=${loggedData?.event.EventId}`).then((r: any) => {
            const response: boolean = r.data;
            setBusinessContact(response);
            GetProfile();
        });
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

                                <Text style={{ color: loggedData?.event.PageBannerHeadingColor, fontSize: Variables.PrimaryTextSize }}>{Translation.getText("Contact Profile", translations, language)}</Text>
                            </View>

                            <View style={{ paddingHorizontal: 15 }}>
                                <View style={{
                                    marginTop: 90,
                                }}></View>
                            </View>

                        </ImageBackground>

                        <View style={style.PageWrap}>

                            <View style={[style.PartnerDetailContentWrap]}>
                                {
                                    RoundImage(profile?.ProfilePicture, `${profile?.FirstName} ${profile?.LastName}`)
                                }

                                <Text style={style.PartnerDetailHeading}>{profile?.FirstName} {profile?.LastName}</Text>

                                <View style={{ flexDirection: "row", marginTop: 5, gap: 10, justifyContent: "center", alignItems: "center" }}>
                                    <TouchableOpacity
                                        onPress={(e) => {
                                            navigation.navigate("ChatMessage", { id: id });
                                        }}
                                        style={[style.editMeetingWrap, { gap: 5 }]}
                                    >
                                        <Ionicons
                                            style={{
                                                height: 15,
                                                width: 15,
                                            }}
                                            name={"chatbubble-outline"} size={15} color={Variables.Black} />
                                        <Text style={[style.editMeetingText]}>{Translation.getText("Chat", translations, language)}</Text>
                                    </TouchableOpacity>

                                    {
                                        !businessContact && (
                                            <TouchableOpacity
                                                onPress={(e) => {
                                                    Alert.alert(
                                                        Translation.getText("Add Business Contact", translations, language),
                                                        Translation.getText("Are you sure you want to add this contact?", translations, language),
                                                        [
                                                            { text: Translation.getText("Cancel", translations, language), style: "cancel" },
                                                            { text: Translation.getText("OK", translations, language), onPress: () => AddContact() },
                                                        ]
                                                    );
                                                }}
                                                style={[style.editMeetingWrap, { gap: 5 }]}
                                            >
                                                <Ionicons
                                                    style={{
                                                        height: 15,
                                                        width: 15,
                                                    }}
                                                    name={"person-add-outline"} size={15} color={Variables.Black} />
                                                <Text style={[style.editMeetingText]}>{Translation.getText("Add Business Contact", translations, language)}</Text>
                                            </TouchableOpacity>
                                        )
                                    }

                                </View>

                                <View style={{ backgroundColor: Variables.BoxColor, borderWidth: 1, borderColor: Variables.TextFieldColor, padding: 15, marginVertical: 20, borderRadius: 15 }}>
                                    {
                                        profile?.Company && (
                                            <View style={{ borderBottomWidth: 1, borderBottomColor: Variables.TextFieldColor, marginBottom: 20 }}>
                                                <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>{Translation.getText("Organization", translations, language)}</Text>
                                                <Text style={style.PartnerDetailValue}>{profile?.Company}</Text>
                                            </View>
                                        )
                                    }

                                    {
                                        profile?.JobTitle && (
                                            <View style={{ borderBottomWidth: 1, borderBottomColor: Variables.TextFieldColor, marginBottom: 20 }}>
                                                <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>{Translation.getText("Job Title", translations, language)}</Text>
                                                <Text style={style.PartnerDetailValue}>{profile?.JobTitle}</Text>
                                            </View>
                                        )
                                    }

                                    {
                                        profile?.Country && (
                                            <View style={{ borderBottomWidth: 1, borderBottomColor: Variables.TextFieldColor, marginBottom: 20 }}>
                                                <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>{Translation.getText("Country", translations, language)}</Text>
                                                <Text style={style.PartnerDetailValue}>{profile?.Country}</Text>
                                            </View>
                                        )
                                    }

                                    {
                                        profile?.BusinessNature && (
                                            <View style={{ borderBottomWidth: 1, borderBottomColor: Variables.TextFieldColor, marginBottom: 20 }}>
                                                <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>{Translation.getText("Nature of your business", translations, language)}</Text>
                                                <Text style={style.PartnerDetailValue}>{profile?.BusinessNature?.replaceAll(",", "\n")}</Text>
                                            </View>
                                        )
                                    }

                                    {
                                        profile?.InterestedIn && (
                                            <View style={{ borderBottomWidth: 1, borderBottomColor: Variables.TextFieldColor, marginBottom: 20 }}>
                                                <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>{Translation.getText("Interested in", translations, language)}</Text>
                                                <Text style={style.PartnerDetailValue}>{profile?.InterestedIn?.replaceAll(",", "\n")}</Text>
                                            </View>
                                        )
                                    }

                                    {
                                        profile?.AccessPackage && (
                                            <View>
                                                <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>{Translation.getText("Package", translations, language)}</Text>
                                                <Text style={[style.PartnerDetailValue, { marginBottom: 0 }]}>{profile?.AccessPackage}</Text>
                                            </View>
                                        )
                                    }
                                </View>

                                <View style={style.MeetingButtonWrap}>
                                    <TouchableOpacity style={[style.MeetingButton, { backgroundColor: loggedData?.event?.PrimaryColor }]} onPress={(e) => navigation.navigate("CreateMeeting", { id: id })}>
                                        <Text style={[style.MeetingButtonText]}>{Translation.getText("Create Meeting Request", translations, language)}</Text>
                                    </TouchableOpacity>
                                </View>

                                {
                                    meetings?.map((p: any, index: number) => {
                                        var date: MyMeetingsViewModel = p;
                                        var dateLabel;
                                        if(language == "en-US"){
                                            dateLabel = agendaFilters?.Days.find((f => f.ItemID.toString() == date.Date))?.Name;
                                        }
                                        else{
                                            dateLabel = agendaFilters?.Days.find((f => f.ItemID.toString() == date.Date))?.ArabicName;
                                        }
                                        
                                        return (
                                            <View style={style.partnerCategoryWrap} key={index}>
                                                <Text style={[style.partnerCategoryText]}>{dateLabel}</Text>

                                                {
                                                    date.Meetings.map((p: any, index: number) => {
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
                                        )
                                    })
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