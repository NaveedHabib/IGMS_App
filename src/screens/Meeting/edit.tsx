import { useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Alert, Button, Image, Linking, Modal, ScrollView, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import style from "../../assets/styles/meeting";
import React, { useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import HeaderComponent from "../../components/HeaderComponent";
import axios from "axios";
import Globals from "../../../modules/Globals";
import LoaderComponent from "../../components/LoaderComponent";
import { MeetingViewModel } from "../../../sysmodels/MeetingModel";
import GenericModel, { GenericDataModel } from "../../../sysmodels/GenericModel";
import modalstyle from "../../assets/styles/modal";
import DatePicker from 'react-native-date-picker'
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import { AgendaDaysModel, AgendaFiltersModel } from "../../../sysmodels/AgendaModel";

type NavigationProp = StackNavigationProp<RootStackParamList, 'EditMeeting'>;

export default function EditMeeting() {

    const navigation = useNavigation<NavigationProp>();

    const [isLoaded, setIsLoaded] = useState(false);

    const route = useRoute();
    const { id } = route.params as { id: string };

    const [errorMessage, setErrorMessage] = useState(false);

    const [partner, setPartner] = useState<MeetingViewModel>();

    const [filterDay, setFilterDay] = useState("");
    const [filterDayModalVisible, setFilterDayModalVisible] = useState(false);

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

    const [uniqueId, setUniqueId] = useState("");

    const [userId, setUserId] = useState("");

    const [ActiveEvent, setActiveEvent] = useState<ActiveEventModel>();

    const previousRoute = { name: "MeetingDetail", params: { id: id } };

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
                setFilterDay(response.Days[0]?.ItemID.toString());
            })
        }
    }, [ActiveEvent]);

    useEffect(() => {
        if (id) {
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
                setIsLoaded(true);
            })
        }
    }, [id]);

    function submitForm() {
        setErrorMessage(false);
        if (filterDay && startDateTime && endtDateTime && title && location && description) {

            axios.post(`${Globals.API_URL}Meeting/UpdateMeeting?id=${id}`,
                {
                    Date: filterDay,
                    StartTime: startDateTime.toLocaleString(),
                    EndTime: endtDateTime.toLocaleString(),
                    Title: title,
                    Location: location,
                    Description: description,
                }
            ).then((r: any) => {
                navigation.replace(previousRoute.name, previousRoute.params);
            })
        }
        else {
            setErrorMessage(true);
        }
    }

    return (
        <View style={style.PageWrap}>
            <HeaderComponent heading={"Meeting"} previousRoute={previousRoute} primaryColor={ActiveEvent?.PrimaryColor} />

            <View style={{ marginTop: 50, flex: 1 }}>
                <ScrollView>
                    <View style={[style.MeetingWrap]}>

                        <Text style={style.label}>Date *</Text>
                        <TouchableOpacity style={style.filterField} onPress={() => setFilterDayModalVisible(true)}>
                            <Text style={style.filterFieldText}>{agendaFilters?.Days.find((f => f.ItemID.toString() == filterDay))?.Name}</Text>
                        </TouchableOpacity>

                        <View style={style.TimeFlex}>
                            <View style={[style.TimeWrap, { paddingRight: 5 }]}>
                                <Text style={style.label}>Start Time *</Text>
                                <TouchableOpacity style={style.filterField} onPress={() =>
                                    setStartDateTimeOpen(true)
                                }>
                                    <Text style={style.filterFieldText}>{Helpers.formatTime(startDateTime.toLocaleString())}</Text>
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
                                <Text style={style.label}>End Time *</Text>
                                <TouchableOpacity style={style.filterField} onPress={() =>
                                    setEndDateTimeOpen(true)
                                }>
                                    <Text style={style.filterFieldText}>{Helpers.formatTime(endtDateTime.toLocaleString())}</Text>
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

                        <Text style={style.label}>Meeting Agenda *</Text>
                        <TextInput
                            value={title}
                            onChangeText={setTitle}
                            style={style.filterField}
                            placeholder="What do you want to talk about?"
                        />

                        <Text style={style.label}>Location *</Text>
                        <TextInput
                            value={location}
                            onChangeText={setLocation}
                            style={style.filterField}
                            placeholder="Add location"
                        />

                        <Text style={style.label}>Description *</Text>
                        <TextInput
                            value={description}
                            onChangeText={setDescription}
                            style={[style.filterField, { height: 100, textAlignVertical: 'top' }]}
                            placeholder="Add description"
                            multiline={true}
                            numberOfLines={4}
                        />
                        {
                            errorMessage && (
                                <Text style={style.errorMessage}>Please fill all fields.</Text>
                            )
                        }

                        <TouchableOpacity onPress={() => { submitForm() }}>
                            <Text style={[style.meetingButton, { backgroundColor: ActiveEvent?.PrimaryColor }]}>Update</Text>
                        </TouchableOpacity>

                    </View>
                </ScrollView>
            </View>
            <FooterComponent userId={userId} activeEvent={ActiveEvent} />

            {
                !isLoaded && (
                    <LoaderComponent />
                )
            }

            {/* Filter Day Popup Modal */}
            <Modal
                animationType="fade" // Options: "slide", "fade", "none"
                transparent={true} // Makes background transparent
                visible={filterDayModalVisible}
                onRequestClose={() => setFilterDayModalVisible(false)} // Close on back button (Android)
            >
                <TouchableWithoutFeedback onPress={() => setFilterDayModalVisible(false)}>
                    <View style={modalstyle.modalBackground}>
                        <View style={modalstyle.modalContainer}>
                            <View style={style.agendaFilterWrap}>

                                <Text style={{ fontWeight: "600", fontSize: 18, marginBottom: 5 }}>Select Day:</Text>

                                {
                                    agendaFilters?.Days.map((d: any, index: number) => {
                                        var item: AgendaDaysModel = d;
                                        return (
                                            <TouchableOpacity key={index} onPress={() => {
                                                setFilterDay(item.ItemID.toString());
                                                setFilterDayModalVisible(false);
                                            }}>
                                                <Text style={style.agendaFilterItemWrap}>{item.Name}</Text>
                                            </TouchableOpacity>
                                        )
                                    })
                                }

                            </View>
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </View>
    )
}