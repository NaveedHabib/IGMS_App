import { useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { ActivityIndicator, Button, Image, ImageBackground, Keyboard, KeyboardAvoidingView, Modal, Platform, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import style from "../../assets/styles/partners";
import React, { useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import HeaderComponent from "../../components/HeaderComponent";
import axios from "axios";
import Globals from "../../../modules/Globals";
import { InterestSectorsViewModel, RegistrantsListViewModel, RegistrantViewModel } from "../../../sysmodels/AttendeesModel";
import { GenericDataModel } from "../../../sysmodels/GenericModel";
import modalstyle from "../../assets/styles/modal";
import { BoxImage, RoundImage } from "../../components/ImageComponent";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import CheckBox from "@react-native-community/checkbox";
import Variables from "../../../modules/Variables";
import loginModel from "../../../sysmodels/loginModel";
import genericStyle from "../../assets/styles/generic";
import Ionicons from "react-native-vector-icons/Ionicons";
import AttendeesListSkeleton from "./listskeleton";
import Translation from "../../../modules/Translation";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Attendees'>;

export default function Attendees() {

    const navigation = useNavigation<NavigationProp>();

    const [loggedData, setLoggedinData] = useState<loginModel>();

    const [loading, setLoading] = useState(true);
    const [btnLoading, setBtnLoading] = useState(false);

    const [registrants, setRegistrants] = useState<RegistrantsListViewModel>();

    const [keySearch, setKeySearch] = useState("");

    const [pageNo, setPageNo] = useState(1);

    const [filterModalVisible, setFilterModalVisible] = useState(false);

    const [interestedSectors, setInterestedSectors] = useState<string[]>([]);

    const [selectedSectors, setSelectedSectors] = useState<string[]>([]);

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

    useEffect(() => {
        if (loggedData) {
            const interestedIn = loggedData.userdata?.InterestedIn
                ? loggedData.userdata.InterestedIn.split(',').map(item => item.trim())
                : [];
            setSelectedSectors(interestedIn);
            GetInterestedSectors();
        }
    }, [loggedData]);

    useEffect(() => {
        if (interestedSectors) {
            filterList();
        }
    }, [interestedSectors, pageNo]);


    function GetInterestedSectors() {
        axios.get(`${Globals.API_URL}Registration/InterestedSectors?user_id=${loggedData?.id}`).then((r: any) => {
            const response: Array<string> = r.data;
            if (response && response.length > 0) {
                setInterestedSectors(response);
            }
            else {
                filterList();
            }
        })
    }

    function filterList() {
        axios.post(`${Globals.API_URL}Registration/GetAttendees?user_id=${loggedData?.id}&eventid=${loggedData?.event.EventId}&page=${pageNo}&keysearch=${keySearch}`, {
            "sectors": selectedSectors,
        })
            .then((response: any) => {
                var data: RegistrantsListViewModel = response.data;
                setRegistrants(data);
                setBtnLoading(false);
                setLoading(false);
            })
    }

    return (
        loading ? (
            <AttendeesListSkeleton />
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

                                <Text style={{ color: loggedData?.event.PageBannerHeadingColor, fontSize: Variables.PrimaryTextSize }}>{Translation.getText("Matchmaking", translations, language)}</Text>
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

                                    {/* <TouchableOpacity style={style.PageFilterButtonWrap} onPress={() => {
                                        setLoading(true);
                                        if (pageNo == 1) {
                                            filterList();
                                        }
                                        else {
                                            setPageNo(1);
                                        }
                                    }}>
                                        <Text style={[style.PageFilterButtonText, { backgroundColor: loggedData?.event.PrimaryColor }]}>Search</Text>
                                    </TouchableOpacity> */}
                                    <TouchableOpacity style={[style.PageFilterButtonWrap, { backgroundColor: loggedData?.event?.PrimaryColor, opacity: loading ? 0.7 : 1 }]}
                                        disabled={btnLoading}
                                        onPress={() => {
                                            // setLoading(true);
                                            setBtnLoading(true);
                                            Keyboard.dismiss();
                                            if (pageNo == 1) {
                                                filterList();
                                            }
                                            else {
                                                setPageNo(1);
                                            }
                                        }}>
                                        {btnLoading ? <ActivityIndicator color={Variables.White} /> : <Text style={{ color: Variables.White, textAlign: "center" }}>Search</Text>}
                                    </TouchableOpacity>
                                </View>

                                {
                                    interestedSectors.length > 0 && (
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
                                    )
                                }


                            </View>
                        </ImageBackground>


                        <View style={style.PageWrap}>
                            <View style={style.partnerContentWrap}>
                                {
                                    registrants?.data.map((p: any, index: number) => {
                                        var item: RegistrantViewModel = p;

                                        var matchCount = 0;
                                        if (item.BusinessNature) {
                                            const businessNatureList = item.BusinessNature.split(",").map(x => x.trim().toLowerCase());

                                            const matches = selectedSectors.filter(x =>
                                                businessNatureList.includes(x.toLowerCase())
                                            );

                                            matchCount = matches.length;
                                        }

                                        return (
                                            <TouchableOpacity key={`registrant-${index}`} onPress={(e) => navigation.navigate("AttendeesDetail", { id: item.RegisterFormID.toString() })}>
                                                <View style={[style.partnerWrap, { paddingVertical: 20, backgroundColor: loggedData?.event.PrimaryColorOpacity }]}>
                                                    {
                                                        RoundImage(item.ProfilePicture, `${item.FirstName} ${item.LastName}`, 75)
                                                    }
                                                    <View style={style.partnerContent}>
                                                        <Text style={style.partnerContentName}>{item.FirstName} {item.LastName}</Text>
                                                        <Text
                                                            numberOfLines={1}
                                                            ellipsizeMode="tail"
                                                            style={[style.partnerContentSubName, { width: "100%" }]}>{item.JobTitle}</Text>
                                                        <Text
                                                            numberOfLines={1}
                                                            ellipsizeMode="tail"
                                                            style={[style.partnerContentSubName, { width: "100%" }]}>{item.Company}</Text>

                                                        {
                                                            matchCount > 0 && (
                                                                <Text style={{
                                                                    backgroundColor: loggedData?.event.PrimaryColor,
                                                                    fontSize: Variables.SmallTextSize,
                                                                    fontWeight: 600,
                                                                    color: Variables.White,
                                                                    paddingHorizontal: 10,
                                                                    paddingVertical: 2,
                                                                    borderRadius: 5,
                                                                    marginTop: 5,
                                                                    alignSelf: "flex-start"
                                                                }}>Match Score: {matchCount}</Text>
                                                            )
                                                        }
                                                    </View>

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
                                                           name={language == "en-US" ? "arrow-forward-outline" : "arrow-back-outline"}
                                                            size={25} color={loggedData?.event.PrimaryColor} />
                                                    </View>
                                                </View>

                                                <Text style={{
                                                    fontSize: Variables.SmallTextSize,
                                                    color: Variables.White,
                                                    backgroundColor: loggedData?.event.PrimaryColor,
                                                    borderTopLeftRadius: 2,
                                                    borderBottomLeftRadius: 15,
                                                    borderTopRightRadius: 10,
                                                    borderBottomRightRadius: 2,
                                                    paddingHorizontal: 20,
                                                    paddingVertical: 3,
                                                    position: "absolute",
                                                    top: 0,
                                                    right: 0

                                                }}>{item.AccessPackage}</Text>
                                            </TouchableOpacity>
                                        )
                                    })
                                }
                            </View>

                            <View style={style.PaginationWrap}>
                                {
                                    registrants?.pagination && (
                                        registrants.pagination.current_page <= 1 ? (
                                            <View style={style.disableArrowrap}>
                                                <Ionicons
                                                    style={{
                                                        height: 25,
                                                        width: 25,
                                                    }}
                                                    name={language == "en-US" ? "chevron-back-outline" : "chevron-forward-outline"}
                                                    size={25} color={Variables.White} />
                                            </View>
                                        ) : (
                                            <TouchableOpacity onPress={(e) => {
                                                setLoading(true);
                                                setPageNo(pageNo - 1);
                                            }}>
                                                <View style={[style.enableArrowrap, { backgroundColor: loggedData?.event?.PrimaryColor }]}>
                                                    <Ionicons
                                                        style={{
                                                            height: 25,
                                                            width: 25,
                                                        }}
                                                         name={language == "en-US" ? "chevron-back-outline" : "chevron-forward-outline"} size={25} color={Variables.White} />
                                                </View>
                                            </TouchableOpacity>
                                        )
                                    )
                                }

                                <Text style={style.paginationPageNo}>
                                    {registrants?.pagination.current_page.toLocaleString(language)}
                                </Text>

                                {
                                    registrants?.pagination && (
                                        registrants.pagination.current_page >= registrants.pagination.total_pages ? (
                                            <View style={style.disableArrowrap}>
                                                <Ionicons
                                                    style={{
                                                        height: 25,
                                                        width: 25,
                                                    }}
                                                     name={language == "en-US" ? "chevron-forward-outline" : "chevron-back-outline"}
                                                     size={25} color={Variables.White} />
                                            </View>
                                        ) : (
                                            <TouchableOpacity onPress={(e) => {
                                                setLoading(true);
                                                setPageNo(pageNo + 1);
                                            }}>
                                                <View style={[style.enableArrowrap, { backgroundColor: loggedData?.event?.PrimaryColor }]}>

                                                    <Ionicons
                                                        style={{
                                                            height: 25,
                                                            width: 25,
                                                        }}
                                                         name={language == "en-US" ? "chevron-forward-outline" : "chevron-back-outline"}
                                                         size={25} color={Variables.White} />
                                                </View>
                                            </TouchableOpacity>
                                        )
                                    )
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
                                    <View style={modalstyle.modalContainer}>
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
                                            {
                                                interestedSectors?.map((c: string, index: number) => {
                                                    return (
                                                        <TouchableOpacity
                                                            key={index}
                                                            onPress={(e) => {
                                                                setSelectedSectors(prev => {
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
                                                                    selectedSectors?.includes(c) ? (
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

                                        </ScrollView>

                                        <TouchableOpacity style={modalstyle.ApplyButtonWrap}
                                            onPress={(e) => {
                                                setLoading(true);
                                                setFilterModalVisible(false);
                                                if (pageNo == 1) {
                                                    filterList();
                                                }
                                                else {
                                                    setPageNo(1);
                                                }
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
                <FooterComponent activeTab={"Home"} translations={translations} language={language} />
            </View>
        )
    )
}