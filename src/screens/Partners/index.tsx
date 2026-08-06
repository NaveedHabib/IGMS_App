import { useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { ActivityIndicator, Button, Image, ImageBackground, Keyboard, KeyboardAvoidingView, Linking, Modal, Platform, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import style from "../../assets/styles/partners";
import React, { useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import HeaderComponent from "../../components/HeaderComponent";
import axios from "axios";
import Globals from "../../../modules/Globals";
import PartnerModel, { AllPartnersModel, Category, PartnerItem } from "../../../sysmodels/partnerModel";
import modalstyle from "../../assets/styles/modal";
import { BoxImage } from "../../components/ImageComponent";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import loginModel from "../../../sysmodels/loginModel";
import genericStyle from "../../assets/styles/generic";
import Variables from "../../../modules/Variables";
import Ionicons from "react-native-vector-icons/Ionicons";
import PartnerListSkeleton from "./skeleton";
import Translation from "../../../modules/Translation";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Partners'>;

export default function Partners() {

    const navigation = useNavigation<NavigationProp>();

    const [loggedData, setLoggedinData] = useState<loginModel>();

    const [loading, setLoading] = useState(true);
    const [btnLoading, setBtnLoading] = useState(false);

    const [partners, setPartners] = useState<Array<AllPartnersModel>>();
    const [filterPartners, setFilterPartners] = useState<Array<AllPartnersModel>>();

    const [categories, setCategories] = useState<Array<string>>();
    const [filterCategories, setFilterCategories] = useState<string[]>([]);

    const [keySearch, setKeySearch] = useState("");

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
            SearchPartners();
        }
    }, [loggedData]);


    function SearchPartners() {
        axios.get(`${Globals.API_URL}Website/GetAllPartners?eventname=${loggedData?.event?.Name}`).then((r: any) => {
            const response: Array<AllPartnersModel> = r.data;
            setPartners(response);
            setFilterPartners(response);
            setLoading(false);
        })
    }

    function filterList() {
        setLoading(true);
        setFilterModalVisible(false);

        // start with all partners
        let list = partners || [];

        // filter by search key
        if (keySearch) {
            const searchLower = keySearch.toLowerCase();
            list = list.filter(f => f.name.toLowerCase().includes(searchLower));
        }

        // filter by selected categories
        if (filterCategories.length > 0) {
            list = list.filter(f => filterCategories.includes(f.category));
        }

        // set filtered partners
        setFilterPartners(list);
        setLoading(false);
        setTimeout(() => {
            setBtnLoading(false);
        }, 500);
    }

    useEffect(() => {
        if (partners && partners.length > 0) {
            const uniqueCategories = [
                ...new Set(
                    partners
                        .map(p => p.category)
                        .filter(Boolean) // remove null/empty
                )
            ];

            // uniqueCategories.sort((a, b) =>
            //     a.toLowerCase().localeCompare(b.toLowerCase())
            // );

            setCategories(uniqueCategories);
        }
    }, [partners]);

    return (
        loading ? (
            <PartnerListSkeleton />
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

                                <Text style={{ color: loggedData?.event.PageBannerHeadingColor, fontSize: Variables.PrimaryTextSize }}>{Translation.getText("Partners", translations, language)}</Text>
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
                                            filterList();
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
                            {
                                categories && categories.map((c: string, i: number) => {
                                    var pList = filterPartners?.filter((f => f.category == c));
                                    if (pList && pList?.length > 0) {
                                        return (
                                            <View key={i} style={{ paddingHorizontal: 15 }}>
                                                <Text style={{ color: loggedData?.event.PrimaryColor, fontWeight: 600, fontSize: Variables.PrimaryTextSize, marginBottom: 10 }}>{c}</Text>
                                                <View style={{ marginBottom: 20, backgroundColor: loggedData?.event.PrimaryColorOpacity, borderRadius: 10, paddingVertical: 20, paddingHorizontal: 15, flexDirection: "row", alignItems: "center", justifyContent: "center", flexWrap: "wrap" }}>
                                                    {pList.map((p: any, index: number) => {
                                                        var item: AllPartnersModel = p;
                                                        return (
                                                            <View key={`partner-${index}`} style={{ width: "50%", padding: 5 }}>
                                                                <TouchableOpacity onPress={(e) => {
                                                                    {
                                                                        item.website && (
                                                                            Linking.openURL(item.website)
                                                                        )
                                                                    }
                                                                }}>
                                                                    <View style={{ backgroundColor: Variables.White, borderRadius: 10, borderWidth: 1, borderColor: Variables.TextFieldColor, padding: 10 }}>

                                                                        <Image
                                                                            source={{ uri: item.logo }}
                                                                            style={{ height: 120, width: "100%", resizeMode: "contain" }}
                                                                        />
                                                                    </View>
                                                                </TouchableOpacity>

                                                            </View>
                                                        )
                                                    })}
                                                </View>
                                            </View>
                                        )
                                    }
                                })
                            }


                            {/* Filter Category Popup Modal */}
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
                                                categories?.map((c: string, index: number) => {
                                                    return (
                                                        <TouchableOpacity
                                                            key={index}
                                                            onPress={(e) => {
                                                                setFilterCategories(prev => {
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
                                                                    filterCategories?.includes(c) ? (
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
                                                filterList();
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