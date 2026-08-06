import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { ActivityIndicator, Button, Image, ImageBackground, Keyboard, Modal, Platform, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import style from "../../assets/styles/partners";
import React, { useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import HeaderComponent from "../../components/HeaderComponent";
import modalstyle from "../../assets/styles/modal";
import GenericModel, { GenericDataModel } from "../../../sysmodels/GenericModel";
import axios from "axios";
import Globals from "../../../modules/Globals";
import { AgendaDaysModel, AgendaFiltersModel, AgendaModel, AgendaSessionTypesModel } from "../../../sysmodels/AgendaModel";
import loginModel from "../../../sysmodels/loginModel";
import genericStyle from "../../assets/styles/generic";
import Variables from "../../../modules/Variables";
import Ionicons from "react-native-vector-icons/Ionicons";
import AgendaSkeleton from "./skeleton";
import Translation from "../../../modules/Translation";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Agenda'>;

export default function Agenda() {

    const navigation = useNavigation<NavigationProp>();

    const [loggedData, setLoggedinData] = useState<loginModel>();

    const [loading, setLoading] = useState(true);
    const [btnLoading, setBtnLoading] = useState(false);

    const [keySearch, setKeySearch] = useState("");

    const [agendaFilters, setAgendaFiltersData] = useState<AgendaFiltersModel>();
    const [AgendaData, setAgendaData] = useState<Array<AgendaModel>>();
    const [filterAgendaData, setFilterAgendaData] = useState<Array<AgendaModel>>();

    const [tracks, setTracks] = useState<Array<string>>();
    const [filterTracks, setFilterTracks] = useState<string[]>([]);

    const [sessionTypes, setSessionTypes] = useState<Array<string>>();
    const [filterSessionTypes, setFilterSessionTypes] = useState<string[]>([]);

    const [bookmarkSessions, setBookmarkSessions] = useState(Array<string>);

    const [filterDay, setFilterDay] = useState("");

    const [filterDayModalVisible, setFilterDayModalVisible] = useState(false);
    const [filterModalVisible, setFilterModalVisible] = useState(false);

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

    useEffect(() => {
        if (loggedData) {
            GetAgendaFilters();
            MyBookmarks();
        }
    }, [loggedData]);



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
        if (filterDay && language) {
            GetAgendaData();
        }
    }, [filterDay, language]);

    function GetAgendaFilters() {
        if (loggedData) {
            axios.get(`${Globals.Speakers_API_URL}website/AgendaFilters?EventId=${loggedData.event?.EventId}`).then((r: any) => {
                const response: AgendaFiltersModel = r.data;
                setAgendaFiltersData(response);
                setFilterDay(response.Days[0]?.ItemID.toString());
            })
        }
    }

    function MyBookmarks() {
        if (loggedData?.id) {
            axios.get(`${Globals.API_URL}website/MySessions?userId=${loggedData?.id}`).then((r: any) => {
                const response: Array<string> = r.data;
                setBookmarkSessions(response);
            })
        }
    }

    function SessionBookmark(sessionid: string) {
        setLoading(true);
        axios.get(`${Globals.API_URL}website/SessionBookmark?userId=${loggedData?.id}&sessionid=${sessionid}&sessionDay=${filterDay}`).then((r: any) => {
            const response: Array<boolean> = r.data;

            MyBookmarks();
            setLoading(false);
        })
    }

    function GetAgendaData() {
        axios.get(`${Globals.Speakers_API_URL}website/agenda?EventId=${loggedData?.event?.EventId}&language=${language}&DayId=${filterDay}&KeySearch=&RoomId=&SessionTypeId=&AgendaTrackId=&SessionPartnerId=`).then((r: any) => {
            var response: Array<AgendaModel> = r.data;

            setFilterTracks([]);
            setFilterSessionTypes([]);
            setAgendaData(response);
            setFilterAgendaData(response);

            setFilterModalVisible(false);

            setLoading(false);
        })
    }

    useEffect(() => {
        if (AgendaData && AgendaData.length > 0) {
            const uniqueList = [
                ...new Set(
                    AgendaData
                        .map(p => p.Track)
                        .filter(Boolean) // remove null/empty
                )
            ];

            uniqueList.sort((a, b) =>
                a.toLowerCase().localeCompare(b.toLowerCase())
            );

            setTracks(uniqueList);
        }

        if (AgendaData && AgendaData.length > 0) {
            const uniqueList = [
                ...new Set(
                    AgendaData
                        .map(p => p.SessionType)
                        .filter(Boolean) // remove null/empty
                )
            ];

            uniqueList.sort((a, b) =>
                a.toLowerCase().localeCompare(b.toLowerCase())
            );

            setSessionTypes(uniqueList);
        }
    }, [AgendaData]);

    function filterAgenda() {
        setLoading(true);
        setFilterModalVisible(false);

        let list = AgendaData || [];

        // filter by search key
        if (keySearch) {
            const searchLower = keySearch.toLowerCase();
            list = list.filter(f => f.SessionName.toLowerCase().includes(searchLower));
        }

        if (filterTracks.length > 0) {
            list = list.filter(f => filterTracks.includes(f.Track));
        }

        if (filterSessionTypes.length > 0) {
            list = list.filter(f => filterSessionTypes.includes(f.SessionType));
        }

        setLoading(false);

        // set filtered partners
        setFilterAgendaData(list);
        setTimeout(() => {
            setBtnLoading(false);
        }, 500);
    }

    return (
        loading ? (
            <AgendaSkeleton />
        ) : (
            <View style={genericStyle.screenWrapper}>

                <StatusBar barStyle="light-content" backgroundColor={isTop ? "transparent" : Variables.Black} translucent />

                <ScrollView
                    onScroll={handleScroll}
                    contentContainerStyle={{ flexGrow: 1 }}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={[genericStyle.screenHeader, { paddingTop: 0 }]}>

                        <ImageBackground
                            source={{ uri: loggedData?.event.PageBackground }}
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

                                <Text style={{ color: loggedData?.event.PageBannerHeadingColor, fontSize: Variables.PrimaryTextSize }}>{Translation.getText("Agenda", translations, language)}</Text>
                            </View>

                            <View style={{ paddingHorizontal: 15 }}>
                                <View style={{
                                    marginTop: 75,
                                    marginBottom: 20,
                                    borderTopWidth: 1,
                                    borderColor: Variables.White,
                                }}></View>
                            </View>

                            <View style={[style.PageFilterWrap]}>
                                <View style={{
                                    backgroundColor: Variables.White,
                                    flex: 1,
                                    borderRadius: 50,
                                    flexDirection: "row",
                                    alignItems: "center",
                                    paddingLeft: 15,
                                    overflow: "hidden"
                                }}>

                                    <Ionicons
                                        style={{
                                            height: 25,
                                            width: 25,
                                        }}
                                        name={"search-outline"} size={25} color={Variables.PlaceHolderColor} />

                                    <TextInput
                                        value={keySearch}
                                        onChangeText={setKeySearch}
                                        style={style.PageFilterField}
                                        placeholder={`${Translation.getText("Search", translations, language)}...`}
                                        placeholderTextColor={Variables.PlaceHolderColor}
                                    />

                                    <TouchableOpacity style={[style.PageFilterButtonWrap, { backgroundColor: loggedData?.event?.PrimaryColor, opacity: loading ? 0.7 : 1 }]}
                                        disabled={btnLoading}
                                        onPress={() => {
                                            setBtnLoading(true);
                                            Keyboard.dismiss();
                                            filterAgenda()
                                        }}>
                                        {btnLoading ? <ActivityIndicator color={Variables.White} /> : <Text style={{ color: Variables.White, textAlign: "center" }}>{Translation.getText("Search", translations, language)}</Text>}
                                    </TouchableOpacity>
                                </View>

                                <TouchableOpacity onPress={(e) => {
                                    setFilterModalVisible(true);
                                }}>
                                    <View style={{ backgroundColor: Variables.White, borderRadius: "50%", padding: 5 }}>
                                        <Ionicons
                                            style={{
                                                height: 25,
                                                width: 25,
                                            }}
                                            name={"options-outline"} size={25} color={loggedData?.event.PrimaryColor} />
                                    </View>
                                </TouchableOpacity>

                            </View>
                        </ImageBackground>


                        <View style={style.PageWrap}>

                            <View style={{ paddingHorizontal: 15 }}>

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
                                                            if (d.ItemID.toString() != filterDay) {
                                                                setLoading(true);
                                                                setFilterDay(d.ItemID.toString());
                                                            }
                                                        }}
                                                    >
                                                        <Text
                                                            style={[genericStyle.tab, {
                                                                backgroundColor: filterDay == d.ItemID.toString() ? loggedData?.event.PrimaryColor : "#f5f5f5",
                                                                color: filterDay == d.ItemID.toString() ? "#fff" : "#666",
                                                            }]}
                                                        >{language == "en-US" ? d.Name : d.ArabicName}</Text>
                                                    </TouchableOpacity>
                                                )
                                            })
                                        }
                                    </ScrollView>
                                </View>

                                {
                                    filterAgendaData?.map((a: any, index: number) => {
                                        var item: AgendaModel = a;
                                        var findBookmark = bookmarkSessions.find((f => f == item.ItemID.toString()));

                                        return (
                                            <TouchableOpacity key={`session-${index}`} onPress={(e) => navigation.navigate("AgendaDetail", { id: item.ItemID.toString() })}>
                                                <View style={style.AgendaContentWrap}>
                                                    <View>
                                                        <Text
                                                            numberOfLines={1}
                                                            ellipsizeMode="tail"
                                                            style={[style.AgendaContentType, { width: "100%" }]}>{Helpers.dateFormat(item.Date.toString(), language)}</Text>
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
                                                        SessionBookmark(item.ItemID.toString());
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
                                        )
                                    })
                                }
                            </View>

                            <Modal
                                transparent={true} // Makes background transparent
                                visible={filterModalVisible}
                                onRequestClose={() => setFilterModalVisible(false)} // Close on back button (Android)
                                animationType='slide'
                                presentationStyle='pageSheet'
                            >
                                <View style={modalstyle.modalBackground}>
                                    <View style={[modalstyle.modalContainer, { maxHeight: "90%" }]}>
                                        <View style={modalstyle.modelCloseWrap}>
                                            <Text style={modalstyle.modelFilterHeading}>{Translation.getText("Filter", translations, language)}</Text>

                                            <TouchableOpacity style={modalstyle.modelClose} onPress={(e) => {
                                                setFilterModalVisible(false)
                                            }}>
                                                <Ionicons
                                                    style={{
                                                        height: 25,
                                                        width: 25,
                                                    }}
                                                    name={"close-sharp"} size={25} color={Variables.Black} />
                                            </TouchableOpacity>
                                        </View>
                                        <ScrollView style={{ flex: 1 }}>

                                            <View style={{ marginBottom: 20 }}>
                                                <Text style={{ color: loggedData?.event.PrimaryColor, fontSize: Variables.PrimaryTextSize, fontWeight: 600 }}>{Translation.getText("Tracks", translations, language)}</Text>
                                                {
                                                    tracks?.map((c: string, index: number) => {
                                                        return (
                                                            <TouchableOpacity
                                                                key={index}
                                                                onPress={(e) => {
                                                                    setFilterTracks(prev => {
                                                                        if (prev.includes(c)) {
                                                                            // remove category
                                                                            return prev.filter(item => item !== c);
                                                                        } else {
                                                                            // add category
                                                                            return [...prev, c];
                                                                        }
                                                                    });
                                                                }}
                                                            >
                                                                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: Variables.TextFieldColor }} key={index}>

                                                                    {
                                                                        filterTracks?.includes(c) ? (
                                                                            <Ionicons
                                                                                style={{
                                                                                    height: 20,
                                                                                    width: 20,
                                                                                }}
                                                                                name={"checkbox-outline"} size={20} color={loggedData?.event.PrimaryColor} />
                                                                        ) : (
                                                                            <Ionicons
                                                                                style={{
                                                                                    height: 20,
                                                                                    width: 20,
                                                                                }}
                                                                                name={"square-outline"} size={20} color={Variables.PlaceHolderColor} />
                                                                        )
                                                                    }

                                                                    <Text style={{ color: Variables.PlaceHolderColor, fontSize: Variables.SecondaryTextSize, flex: 1 }}>{c}</Text>
                                                                </View>
                                                            </TouchableOpacity>
                                                        )
                                                    })
                                                }
                                            </View>

                                            <View style={{ marginBottom: 20 }}>
                                                <Text style={{ color: loggedData?.event.PrimaryColor, fontSize: Variables.PrimaryTextSize, fontWeight: 600 }}>{Translation.getText("Session Types", translations, language)}</Text>
                                                {
                                                    sessionTypes?.map((c: string, index: number) => {
                                                        return (
                                                            <TouchableOpacity
                                                                key={index}
                                                                onPress={(e) => {
                                                                    setFilterSessionTypes(prev => {
                                                                        if (prev.includes(c)) {
                                                                            // remove category
                                                                            return prev.filter(item => item !== c);
                                                                        } else {
                                                                            // add category
                                                                            return [...prev, c];
                                                                        }
                                                                    });
                                                                }}
                                                            >
                                                                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: Variables.TextFieldColor }} key={index}>

                                                                    {
                                                                        filterSessionTypes?.includes(c) ? (
                                                                            <Ionicons
                                                                                style={{
                                                                                    height: 20,
                                                                                    width: 20,
                                                                                }}
                                                                                name={"checkbox-outline"} size={20} color={loggedData?.event.PrimaryColor} />
                                                                        ) : (
                                                                            <Ionicons
                                                                                style={{
                                                                                    height: 20,
                                                                                    width: 20,
                                                                                }}
                                                                                name={"square-outline"} size={20} color={Variables.PlaceHolderColor} />
                                                                        )
                                                                    }

                                                                    <Text style={{ color: Variables.PlaceHolderColor, fontSize: Variables.SecondaryTextSize, flex: 1 }}>{c}</Text>
                                                                </View>
                                                            </TouchableOpacity>
                                                        )
                                                    })
                                                }
                                            </View>
                                        </ScrollView>

                                        <TouchableOpacity style={modalstyle.ApplyButtonWrap}
                                            onPress={(e) => {
                                                filterAgenda();
                                            }}
                                        >
                                            <Text style={[modalstyle.ApplyButton, { color: loggedData?.event.PrimaryColor, borderColor: loggedData?.event.PrimaryColor }]}>{Translation.getText("Apply Filter", translations, language)}</Text>
                                        </TouchableOpacity>

                                    </View>
                                </View>
                            </Modal>
                        </View>
                    </View>
                </ScrollView>
                <FooterComponent activeTab={"Agenda"} translations={translations} language={language} />
            </View>
        )
    )
}