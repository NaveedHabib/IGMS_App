import { useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, Image, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native"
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
import { InterestSectorsViewModel, RegistrantsListViewModel, RegistrantViewModel } from "../../../sysmodels/AttendeesModel";
import { GenericDataModel } from "../../../sysmodels/GenericModel";
import modalstyle from "../../assets/styles/modal";
import { BoxImage } from "../../components/ImageComponent";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import CheckBox from "@react-native-community/checkbox";
import Variables from "../../../modules/Variables";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Attendees'>;

export default function Attendees() {

    const navigation = useNavigation<NavigationProp>();

    const [partners, setPartnes] = useState<RegistrantsListViewModel>();

    const [keySearch, setKeySearch] = useState("");

    const [pageNo, setPageNo] = useState(1);

    const [filterModalVisible, setFilterModalVisible] = useState(false);

    const [interestedSectors, setInterestedSectors] = useState<string[]>([]);

    const [selectedSectors, setSelectedSectors] = useState<string[]>([]);
    const toggleCheckbox = (id: string) => {
        if (selectedSectors.includes(id)) {
            // remove if already selected
            setSelectedSectors(selectedSectors.filter((item) => item !== id));
        } else {
            // add new
            setSelectedSectors([...selectedSectors, id]);
        }
    };

    const [packages, setPackages] = useState<GenericDataModel[]>();
    const [filterPackage, setFilterPackage] = useState("All Packages");
    const [filterPackageModalVisible, setFilterPackageModalVisible] = useState(false);

    const [isLoaded, setIsLoaded] = useState(false);

    const [isSelectedInterestExecuted, setSelectedInterestExecuted] = useState(false);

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
            axios.get(`${Globals.API_URL}Registration/GetPackages?eventid=${ActiveEvent.EventId}`).then((r: any) => {
                const response: Array<GenericDataModel> = r.data;
                setPackages(response);
            })
        }
    }, [ActiveEvent]);

    useEffect(() => {
        if (userId) {
            axios.get(`${Globals.API_URL}Registration/InterestedSectors?user_id=${userId}`).then((r: any) => {
                const response: Array<string> = r.data;
                setInterestedSectors(response);
            })

            axios.get(`${Globals.API_URL}Registration/MyInterestedSectors?user_id=${userId}`).then((r: any) => {
                const response: Array<string> = r.data;
                setSelectedSectors(response);
                setSelectedInterestExecuted(true);
            })
        }
    }, [userId]);

    useEffect(() => {
        if (uniqueId && isSelectedInterestExecuted) {
            searchAttendees();
        }
    }, [pageNo, filterPackage, uniqueId, isSelectedInterestExecuted]);

    function searchAttendees() {
        axios.post(`${Globals.API_URL}Registration/FilterAttendees?user_id=${userId}&package=${filterPackage}&page=${pageNo}&keysearch=${keySearch}`, {
            "sectors": selectedSectors,
        })
            .then((response: any) => {
                var data: RegistrantsListViewModel = response.data;
                setPartnes(data);
                setIsLoaded(true);
            })
    }

    function FilterSectors() {
        searchAttendees();
    }

    return (
        <View style={style.PageWrap}>
            <HeaderComponent heading={"Matchmaking/Meetings"} previousRoute={previousRoute} primaryColor={ActiveEvent?.PrimaryColor} />

            <View style={{ marginTop: 65, flex: 1 }}>
                <ScrollView>

                    <View style={[style.PageFilterCategoryWrap, { paddingRight: 10, flexDirection: 'row', alignItems: 'center' }]}>
                        <TouchableOpacity style={{ width: selectedSectors == null ? "100%" : "80%" }} onPress={() => setFilterPackageModalVisible(true)}>
                            <Text style={[style.PageFilterCategoryButtonText, { flex: 1, textAlignVertical: "center" }]}>{filterPackage}</Text>
                        </TouchableOpacity>

                        {
                            selectedSectors != null && (
                                <TouchableOpacity style={{ width: "20%", paddingLeft: 15, paddingRight: 10 }} onPress={() => {
                                    setFilterModalVisible(true);
                                }}>
                                    <View style={style.filterBookmarkWrap}>
                                        <Image style={style.filterBookmark} source={require("../../assets/imgs/icons/filter.png")} />
                                    </View>
                                </TouchableOpacity>
                            )
                        }

                    </View>

                    <View style={style.PageFilterWrap}>

                        <TextInput
                            value={keySearch}
                            onChangeText={setKeySearch}
                            style={style.PageFilterField}
                            placeholder="Search..."
                            placeholderTextColor="#888"
                        />

                        <TouchableOpacity style={style.PageFilterButtonWrap} onPress={() => {
                            setIsLoaded(false);
                            if (pageNo == 1) {
                                searchAttendees();
                            }
                            else {
                                setPageNo(1);
                            }
                        }}>
                            <Text style={[style.PageFilterButtonText, { backgroundColor: ActiveEvent?.PrimaryColor }]}>Search</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={style.partnerContentWrap}>
                        {
                            partners?.data.map((p: any, index: number) => {
                                var item: RegistrantViewModel = p;
                                return (
                                    <TouchableOpacity key={`attendee-${index}`} onPress={(e) => navigation.replace("AttendeesDetail", { id: item.RegisterFormID.toString() })}>
                                        <View style={[style.partnerWrap, { backgroundColor: ActiveEvent?.PrimaryColorOpacity }]}>
                                            {
                                                BoxImage(item.ProfilePicture, `${item.FirstName} ${item.LastName}`)
                                            }
                                            <View style={style.partnerContent}>
                                                <Text style={style.partnerContentName}>{item.FirstName} {item.LastName}</Text>
                                                <Text style={style.partnerContentSubName}>{item.JobTitle}</Text>
                                                <Text style={style.partnerContentSubName}>{item.Company}</Text>
                                                {
                                                    selectedSectors != null && (
                                                        <Text style={[style.partnerContentSubName,
                                                        {
                                                            color: "white",
                                                            backgroundColor: Variables.BlackOpacity,
                                                            fontSize: 12,
                                                            paddingLeft: 10,
                                                            paddingRight: 10,
                                                            borderRadius: 5,
                                                            marginTop: 5,
                                                            alignSelf: "flex-start",
                                                        }
                                                        ]}>Match Score: {item.MatchingScore}</Text>
                                                    )
                                                }

                                            </View>
                                            <Text style={style.partnerContentLabel}>{item.AccessPackage}</Text>
                                        </View>
                                    </TouchableOpacity>
                                )
                            })
                        }
                    </View>

                    <View style={style.PaginationWrap}>
                        {
                            partners?.pagination && (
                                partners.pagination.current_page <= 1 ? (
                                    <View style={style.disableArrowrap}>
                                        <Image style={style.disableArrow} source={require("../../assets/imgs/icons/back-angle.png")} />
                                    </View>
                                ) : (
                                    <TouchableOpacity onPress={(e) => {
                                        setIsLoaded(false);
                                        setPageNo(pageNo - 1);
                                    }}>
                                        <View style={[style.enableArrowrap, { backgroundColor: ActiveEvent?.PrimaryColor }]}>
                                            <Image style={style.enableArrow} source={require("../../assets/imgs/icons/back-angle.png")} />
                                        </View>
                                    </TouchableOpacity>
                                )
                            )
                        }

                        <Text style={style.paginationPageNo}>
                            {partners?.pagination.current_page}
                        </Text>

                        {
                            partners?.pagination && (
                                partners.pagination.current_page >= partners.pagination.total_pages ? (
                                    <View style={style.disableArrowrap}>
                                        <Image style={style.disableArrow} source={require("../../assets/imgs/icons/next-angle.png")} />
                                    </View>
                                ) : (
                                    <TouchableOpacity onPress={(e) => {
                                        setIsLoaded(false);
                                        setPageNo(pageNo + 1);
                                    }}>
                                        <View style={[style.enableArrowrap, { backgroundColor: ActiveEvent?.PrimaryColor }]}>

                                            <Image style={style.enableArrow} source={require("../../assets/imgs/icons/next-angle.png")} />
                                        </View>
                                    </TouchableOpacity>
                                )
                            )
                        }

                    </View>

                </ScrollView>
            </View>
            <FooterComponent userId={userId} activeEvent={ActiveEvent} />

            {/* Filter Day Popup Modal */}
            <Modal
                animationType="fade" // Options: "slide", "fade", "none"
                transparent={true} // Makes background transparent
                visible={filterPackageModalVisible}
                onRequestClose={() => setFilterPackageModalVisible(false)} // Close on back button (Android)
            >
                <TouchableWithoutFeedback onPress={() => setFilterPackageModalVisible(false)}>
                    <View style={modalstyle.modalBackground}>
                        <View style={modalstyle.modalContainer}>
                            <View style={modalstyle.modelFilterWrap}>
                                <ScrollView>

                                    <Text style={{ fontWeight: "600", fontSize: 18, marginBottom: 5 }}>Select Package:</Text>

                                    {
                                        packages?.map((d: any, index: number) => {
                                            var item: GenericDataModel = d;
                                            return (
                                                <TouchableOpacity key={index} onPress={() => {
                                                    if (item.Value != filterPackage) {
                                                        setIsLoaded(false);
                                                        setFilterPackage(item.Value);
                                                        setPageNo(1);
                                                    }
                                                    setFilterPackageModalVisible(false);
                                                }}>
                                                    <Text style={modalstyle.modelFilterItemWrap}>{item.Label}</Text>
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
                            <Text style={{ fontWeight: "600", fontSize: 18, marginBottom: 5 }}>Filter by sectors:</Text>

                            <ScrollView
                                nestedScrollEnabled={true}
                                style={{ height: 300, marginBottom: 10 }}
                                keyboardShouldPersistTaps="handled"
                            >

                                <View>
                                    {
                                        interestedSectors?.map((m: any, index: number) => {
                                            var item: string = m;
                                            var isChecked = false;

                                            if (selectedSectors) {
                                                isChecked = selectedSectors.includes(item);
                                            }
                                            return (
                                                <View key={index} style={{ flexDirection: "row", alignItems: "flex-start", marginBottom: 5 }}>
                                                    <CheckBox
                                                        value={isChecked}
                                                        onValueChange={() => toggleCheckbox(item)}
                                                        tintColors={{ true: '#007AFF', false: '#999' }}
                                                        style={{
                                                            transform: Platform.OS === 'ios' ? [{ scaleX: 0.8 }, { scaleY: 0.8 }] : [],
                                                            marginRight: 5,
                                                        }}
                                                    />
                                                    <Text style={{ fontSize: 12, marginTop: 5 }}>{item}</Text>
                                                </View>
                                            )
                                        })
                                    }

                                </View>

                            </ScrollView>

                            <TouchableOpacity
                                onPress={(e) => {
                                    setIsLoaded(false);
                                    setFilterModalVisible(false)
                                    FilterSectors();
                                }}
                            >
                                <Text style={{ textAlign: "right", color: ActiveEvent?.PrimaryColor }}>Apply filter</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {
                !isLoaded && (
                    <LoaderComponent />
                )
            }
        </View>
    )
}