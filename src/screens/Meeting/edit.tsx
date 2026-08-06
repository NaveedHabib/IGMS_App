import { useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { ActivityIndicator, Alert, Button, Image, ImageBackground, Keyboard, KeyboardAvoidingView, Linking, Modal, Platform, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import style from "../../assets/styles/meeting";
import React, { useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import HeaderComponent from "../../components/HeaderComponent";
import axios from "axios";
import Globals from "../../../modules/Globals";
import { MeetingViewModel } from "../../../sysmodels/MeetingModel";
import GenericModel, { GenericDataModel } from "../../../sysmodels/GenericModel";
import modalstyle from "../../assets/styles/modal";
import DatePicker from 'react-native-date-picker'
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import { AgendaDaysModel, AgendaFiltersModel } from "../../../sysmodels/AgendaModel";
import genericStyle from "../../assets/styles/generic";
import * as RNLocalize from "react-native-localize";
import loginModel from "../../../sysmodels/loginModel";
import AttendeesListSkeleton from "../Attendees/listskeleton";
import Variables from "../../../modules/Variables";
import Ionicons from "react-native-vector-icons/Ionicons";
import Translation from "../../../modules/Translation";

type NavigationProp = StackNavigationProp<RootStackParamList, 'EditMeeting'>;

export default function EditMeeting() {

    const navigation = useNavigation<NavigationProp>();

    const route = useRoute();
    const { id } = route.params as { id: string };


    const deviceTimeZone = RNLocalize.getTimeZone();

    const [loggedData, setLoggedinData] = useState<loginModel>();

    const [loading, setLoading] = useState(true);
    const [btnLoading, setBtnLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState(false);


    const [partner, setPartner] = useState<MeetingViewModel>();

    const [filterDay, setFilterDay] = useState("");

    const [startDateTime, setStartDateTime] = useState(new Date());
    const [startDateTimeOpen, setStartDateTimeOpen] = useState(false);

    const endTime = new Date();
    endTime.setMinutes(endTime.getMinutes() + 30);

    const [endtDateTime, setEndDateTime] = useState(endTime);
    const [endDateTimeOpen, setEndDateTimeOpen] = useState(false);

    const [title, setTitle] = useState("");
    const [location, setLocation] = useState("");
    const [description, setDescription] = useState("");

    const [agendaFilters, setAgendaFiltersData] = useState<AgendaFiltersModel>();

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

    const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

    useEffect(() => {
        const showSubscription = Keyboard.addListener('keyboardDidShow', () => {
            setIsKeyboardOpen(true);
        });
        const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
            setIsKeyboardOpen(false);
        });

        return () => {
            showSubscription.remove();
            hideSubscription.remove();
        };
    }, []);

    useEffect(() => {
        if (loggedData) {
            GetAgendaFilters();
            GetMeetingDetails();
        }
    }, [loggedData]);

    function GetAgendaFilters() {
        axios.get(`${Globals.Speakers_API_URL}website/AgendaFilters?EventId=${loggedData?.event?.EventId}`).then((r: any) => {
            const response: AgendaFiltersModel = r.data;
            setAgendaFiltersData(response);
            setFilterDay(response.Days[0]?.ItemID.toString());
        })
    }

    function GetMeetingDetails() {
        axios.get(`${Globals.API_URL}Meeting/MeetingDetail?id=${id}`).then((r: any) => {
            var response: MeetingViewModel = r.data;
            if (response.StartTime.includes(",")) {
                var StartTime = Helpers.ConvertStringToDate(response.StartTime);
                var EndTime = Helpers.ConvertStringToDate(response.EndTime);

                setStartDateTime(StartTime);
                setEndDateTime(EndTime);
            }
            else {
                setStartDateTime(new Date(response.StartTime));
                setEndDateTime(new Date(response.EndTime));
            }

            setFilterDay(response.Date);
            // setStartDateTime(new Date(response.StartTime));
            // setEndDateTime(new Date(response.EndTime));
            setTitle(response.Title);
            setLocation(response.Location);
            setDescription(response.Description);

            setPartner(response);
            setLoading(false);
        })
    }


    function submitForm() {
        setBtnLoading(true);
        setErrorMessage(false);
        if (filterDay && startDateTime && endtDateTime && title && location && description) {

            axios.post(`${Globals.API_URL}Meeting/UpdateMeeting?id=${id}`,
                {
                    Date: filterDay,
                    StartTime: startDateTime,
                    EndTime: endtDateTime,
                    TimeZoneId: deviceTimeZone,
                    Title: title,
                    Location: location,
                    Description: description,
                }
            ).then((r: any) => {
                navigation.goBack();
            })
        }
        else {
            setBtnLoading(false);
            setErrorMessage(true);
        }
    }

    return (
        loading ? (
            <AttendeesListSkeleton />
        ) : (
            <View style={genericStyle.screenWrapper}>

                <StatusBar barStyle="light-content" backgroundColor={isTop ? "transparent" : Variables.Black} translucent />

                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : isKeyboardOpen ? "padding" : undefined}
                >
                    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                        <ScrollView
                            onScroll={handleScroll}
                            contentContainerStyle={{ flexGrow: 1 }}
                            keyboardShouldPersistTaps="handled"
                        >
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

                                        <Text style={{ color: loggedData?.event.PageBannerHeadingColor, fontSize: Variables.PrimaryTextSize }}>{Translation.getText("Meeting Request", translations, language)}</Text>
                                    </View>

                                    <View style={{ paddingHorizontal: 15 }}>
                                        <View style={{
                                            marginTop: 90,
                                        }}></View>
                                    </View>

                                </ImageBackground>

                                <View style={style.PageWrap}>

                                    <View style={[style.MeetingWrap]}>

                                        <Text style={style.label}>{Translation.getText("Date", translations, language)} *</Text>
                                        <View style={{ marginBottom: 20 }}>
                                            <ScrollView
                                                horizontal
                                                showsHorizontalScrollIndicator={false}
                                                contentContainerStyle={{ alignSelf: "flex-start" }}
                                            >
                                                {
                                                    agendaFilters?.Days.map((d: AgendaDaysModel, index: number) => {
                                                        return (

                                                            <TouchableOpacity key={index} style={{ marginRight: 5 }}
                                                                onPress={(e) => {
                                                                    setFilterDay(d.ItemID.toString());
                                                                }}
                                                            >
                                                                <Text style={[genericStyle.tab, {
                                                                    backgroundColor: filterDay == d.ItemID.toString() ? loggedData?.event.PrimaryColor : "#f5f5f5",
                                                                    color: filterDay == d.ItemID.toString() ? "#fff" : "#666",
                                                                }]}>{language == "en-US" ? d.Name : d.ArabicName}</Text>
                                                            </TouchableOpacity>
                                                        )
                                                    })
                                                }
                                            </ScrollView>
                                        </View>

                                        <View style={style.TimeFlex}>
                                            <View style={[style.TimeWrap, { paddingRight: 5 }]}>
                                                <Text style={style.label}>{Translation.getText("Start Time", translations, language)} *</Text>
                                                <TouchableOpacity onPress={() =>
                                                    setStartDateTimeOpen(true)
                                                }>
                                                    <Text style={[style.filterField, { paddingVertical: 7 }]}>{Helpers.formatTime(startDateTime.toLocaleString())}</Text>
                                                </TouchableOpacity>

                                                <DatePicker
                                                    modal
                                                    open={startDateTimeOpen}
                                                    mode="time"
                                                    date={startDateTime}
                                                    onConfirm={(date) => {
                                                        setStartDateTimeOpen(false)
                                                        setStartDateTime(date)
                                                    }}
                                                    onCancel={() => {
                                                        setStartDateTimeOpen(false)
                                                    }}
                                                />
                                            </View>

                                            <View style={[style.TimeWrap, { paddingLeft: 5 }]}>
                                                <Text style={style.label}>{Translation.getText("End Time", translations, language)} *</Text>
                                                <TouchableOpacity onPress={() =>
                                                    setEndDateTimeOpen(true)
                                                }>
                                                    <Text style={[style.filterField, { paddingVertical: 7 }]}>{Helpers.formatTime(endtDateTime.toLocaleString())}</Text>
                                                </TouchableOpacity>

                                                <DatePicker
                                                    modal
                                                    open={endDateTimeOpen}
                                                    mode="time"
                                                    date={endtDateTime}
                                                    onConfirm={(date) => {
                                                        setEndDateTimeOpen(false)
                                                        setEndDateTime(date)
                                                    }}
                                                    onCancel={() => {
                                                        setEndDateTimeOpen(false)
                                                    }}
                                                />
                                            </View>
                                        </View>

                                        <Text style={style.label}>{Translation.getText("Meeting Agenda", translations, language)} *</Text>
                                        <TextInput
                                            value={title}
                                            onChangeText={setTitle}
                                            style={style.filterField}
                                            placeholder={Translation.getText("What do you want to talk about?", translations, language)}
                                            placeholderTextColor={Variables.PlaceHolderColor}
                                        />

                                        <Text style={style.label}>{Translation.getText("Location", translations, language)} *</Text>
                                        <TextInput
                                            value={location}
                                            onChangeText={setLocation}
                                            style={style.filterField}
                                            placeholder={Translation.getText("Add location", translations, language)}
                                            placeholderTextColor={Variables.PlaceHolderColor}
                                        />

                                        <Text style={style.label}>{Translation.getText("Description", translations, language)} *</Text>
                                        <TextInput
                                            value={description}
                                            onChangeText={setDescription}
                                            style={[style.filterField, { height: 100, textAlignVertical: 'top' }]}
                                            placeholder={Translation.getText("Add description", translations, language)}
                                            placeholderTextColor={Variables.PlaceHolderColor}
                                            multiline={true}
                                            numberOfLines={4}
                                        />
                                        {
                                            errorMessage && (
                                                <Text style={style.errorMessage}>{Translation.getText("Please fill all fields.", translations, language)}</Text>
                                            )
                                        }


                                        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center" }}>
                                            <TouchableOpacity onPress={() => { submitForm() }}
                                                disabled={btnLoading}
                                                style={[style.meetingButton, { backgroundColor: loggedData?.event?.PrimaryColor, opacity: loading ? 0.7 : 1 }]}
                                            >
                                                {btnLoading ? <ActivityIndicator color={Variables.White} /> : <Text style={{ color: Variables.White, textAlign: "center" }}>{Translation.getText("Update Meeting", translations, language)}</Text>}
                                            </TouchableOpacity>
                                        </View>

                                    </View>
                                </View>
                            </View>
                        </ScrollView>
                    </TouchableWithoutFeedback>
                </KeyboardAvoidingView>
                <FooterComponent activeTab={"Home"} hideItems={true} />
            </View>
        )
    )
}