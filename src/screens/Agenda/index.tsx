import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, Image, Modal, Platform, ScrollView, Text, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import style from "../../assets/styles/agenda";
import React, { useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import HeaderComponent from "../../components/HeaderComponent";
import modalstyle from "../../assets/styles/modal";
import GenericModel, { GenericDataModel } from "../../../sysmodels/GenericModel";
import axios from "axios";
import Globals from "../../../modules/Globals";
import { AgendaDaysModel, AgendaFiltersModel, AgendaModel, AgendaSessionTypesModel } from "../../../sysmodels/AgendaModel";
import LoaderComponent from "../../components/LoaderComponent";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import CheckBox from "@react-native-community/checkbox";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Agenda'>;

export default function Agenda() {

    const navigation = useNavigation<NavigationProp>();


    const [agendaFilters, setAgendaFiltersData] = useState<AgendaFiltersModel>();
    const [AgendaData, setAgendaData] = useState<Array<AgendaModel>>();

    const [selectedSessionTypes, setSelectedSessionTypes] = useState<number[]>([]);
    const toggleCheckbox = (id: number) => {
        if (selectedSessionTypes.includes(id)) {
            // remove if already selected
            setSelectedSessionTypes(selectedSessionTypes.filter((item) => item !== id));
        } else {
            // add new
            setSelectedSessionTypes([...selectedSessionTypes, id]);
        }
    };

    const [filterBookmark, setBookmark] = useState(false);

    const [bookmarkSessions, setBookmarkSessions] = useState(Array<string>);

    const [filterDay, setFilterDay] = useState("");

    const [filterDayModalVisible, setFilterDayModalVisible] = useState(false);
    const [filterModalVisible, setFilterModalVisible] = useState(false);

    const [isLoaded, setIsLoaded] = useState(false);

    // const [eventId, setEventId] = useState("");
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
                setFilterDay(response.Days[0]?.ItemID.toString());
            })
        }
    }, [ActiveEvent]);

    useEffect(() => {
        if (filterDay) {
            MyBookmarks();
            GetAgendaData();
        }
    }, [filterDay, filterBookmark]);

    function MyBookmarks() {
        if (userId) {
            axios.get(`${Globals.API_URL}website/MySessions?userId=${userId}`).then((r: any) => {
                const response: Array<string> = r.data;
                setBookmarkSessions(response);
            })
        }
    }

    function SessionBookmark(sessionid: string) {
        setIsLoaded(false);
        axios.get(`${Globals.API_URL}website/SessionBookmark?userId=${userId}&sessionid=${sessionid}&sessionDay=${filterDay}`).then((r: any) => {
            const response: Array<boolean> = r.data;

            MyBookmarks();
            setIsLoaded(true);
        })
    }

    function GetAgendaData() {
        axios.get(`${Globals.Speakers_API_URL}website/agenda?EventId=${ActiveEvent?.EventId}&DayId=${filterDay}&KeySearch=&RoomId=&SessionTypeId=&AgendaTrackId=&SessionPartnerId=`).then((r: any) => {
            var response: Array<AgendaModel> = r.data;

            if (filterBookmark) {
                response = response.filter((f => bookmarkSessions.includes(f.ItemID.toString())));
            }

            if (selectedSessionTypes.length > 0) {
                const find = response.filter((f) =>
                    selectedSessionTypes.includes(f.SessionTypeID)
                );

                setAgendaData(find);
                setIsLoaded(true);
            }
            else {
                setAgendaData(response);
                setIsLoaded(true);
            }

            setFilterModalVisible(false);
        })
    }

    function FilterSessions() {
        GetAgendaData();
    }

    return (
        <View style={style.PageWrap}>
            <HeaderComponent heading={"Agenda"} previousRoute={previousRoute} primaryColor={ActiveEvent?.PrimaryColor} />

            <View style={{ marginTop: 50, flex: 1 }}>
                <ScrollView>

                    <View style={[style.FilterContentWrap]}>

                        <TouchableOpacity style={{ width: "60%", paddingRight: 10, overflow: "hidden", height: 40 }} onPress={() => setFilterDayModalVisible(true)}>
                            <Text style={[style.filterField, { flex: 1, textAlignVertical: "center" }]}>{agendaFilters?.Days.find((f => f.ItemID.toString() == filterDay))?.Name}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={{ width: "20%", paddingRight: 10 }} onPress={() => {
                            if (filterBookmark) {
                                setIsLoaded(false);
                                setBookmark(false);
                            }
                            else {
                                setIsLoaded(false);
                                setBookmark(true);
                            }
                        }}>
                            {
                                filterBookmark ? (
                                    <View style={style.filterBookmarkWrap}>
                                        <Image style={style.filterBookmark} source={require("../../assets/imgs/icons/short-bookmark-active.png")} />
                                    </View>
                                ) : (
                                    <View style={style.filterBookmarkWrap}>
                                        <Image style={style.filterBookmark} source={require("../../assets/imgs/icons/short-bookmark.png")} />
                                    </View>
                                )
                            }
                        </TouchableOpacity>

                        <TouchableOpacity style={{ width: "20%", }} onPress={() => {
                            setFilterModalVisible(true);
                        }}>
                            <View style={style.filterBookmarkWrap}>
                                <Image style={style.filterBookmark} source={require("../../assets/imgs/icons/filter.png")} />
                            </View>
                        </TouchableOpacity>

                    </View>

                    {
                        AgendaData?.map((a: any, index: number) => {
                            var item: AgendaModel = a;
                            var findBookmark = bookmarkSessions.find((f => f == item.ItemID.toString()));

                            return (
                                <TouchableOpacity key={index} onPress={() => {
                                    navigation.replace("AgendaDetail", { id: item.ItemID.toString() })
                                }}>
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
                                            SessionBookmark(item.ItemID.toString());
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
                                <ScrollView>
                                    <Text style={{ fontWeight: "600", fontSize: 18, marginBottom: 5 }}>Select Day:</Text>

                                    {
                                        agendaFilters?.Days.map((d: any, index: number) => {
                                            var item: AgendaDaysModel = d;
                                            return (
                                                <TouchableOpacity key={index} onPress={() => {
                                                    setIsLoaded(false);
                                                    setFilterDay(item.ItemID.toString());
                                                    setFilterDayModalVisible(false);
                                                }}>
                                                    <Text style={style.agendaFilterItemWrap}>{item.Name}</Text>
                                                </TouchableOpacity>
                                            )
                                        })
                                    }
                                </ScrollView>
                            </View>
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            <Modal
                animationType="fade" // Options: "slide", "fade", "none"
                transparent={true} // Makes background transparent
                visible={filterModalVisible}
                onRequestClose={() => setFilterModalVisible(false)} // Close on back button (Android)
            >
                <View style={modalstyle.modalBackground}>
                    <View style={modalstyle.modalContainer}>
                        <TouchableOpacity
                            onPress={() => setFilterModalVisible(false)}
                            style={modalstyle.close}
                        >
                            <Text style={{ fontSize: 12, fontWeight: "bold" }}>✕</Text>
                        </TouchableOpacity>
                        <View style={style.agendaFilterWrap}>
                            <Text style={{ fontWeight: "600", fontSize: 18, marginBottom: 5 }}>Filter by session types:</Text>
                            <ScrollView
                                nestedScrollEnabled={true}
                                style={{ height: 300, marginBottom: 10 }}
                                keyboardShouldPersistTaps="handled"
                            >

                                <View>
                                    {
                                        agendaFilters?.SessionTypes.map((m: any) => {
                                            var item: AgendaSessionTypesModel = m;
                                            const isChecked = selectedSessionTypes.includes(item.ItemID);
                                            return (
                                                <View key={item.ItemID} style={{ flexDirection: "row", alignItems: "flex-start", marginBottom: 5 }}>
                                                    <CheckBox
                                                        value={isChecked}
                                                        onValueChange={() => toggleCheckbox(item.ItemID)}
                                                        tintColors={{ true: '#007AFF', false: '#999' }}
                                                        style={{
                                                            transform: Platform.OS === 'ios' ? [{ scaleX: 0.8 }, { scaleY: 0.8 }] : [],
                                                            marginRight: 5,
                                                        }}
                                                    />
                                                    <Text style={{ fontSize: 12, marginTop: 5 }}>{item.Name}</Text>
                                                </View>
                                            )
                                        })
                                    }

                                </View>

                            </ScrollView>

                            <TouchableOpacity
                                onPress={(e) => {
                                    setIsLoaded(false);
                                    FilterSessions();
                                }}
                            >
                                <Text style={{ textAlign: "right", color: ActiveEvent?.PrimaryColor }}>Apply filter</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    )
}