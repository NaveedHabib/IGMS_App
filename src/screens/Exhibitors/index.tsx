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
import { ExhibitorModel } from "../../../sysmodels/ExhibitorModel";
import { BoxImage } from "../../components/ImageComponent";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import loginModel from "../../../sysmodels/loginModel";
import genericStyle from "../../assets/styles/generic";
import ExhibitorListSkeleton from "./listskeleton";
import Variables from "../../../modules/Variables";
import Ionicons from "react-native-vector-icons/Ionicons";
import Translation from "../../../modules/Translation";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Exhibitors'>;

export default function Exhibitors() {

    const navigation = useNavigation<NavigationProp>();

    const [loggedData, setLoggedinData] = useState<loginModel>();

    const [exhibitors, setExhibitors] = useState<Array<ExhibitorModel>>();
    const [filterExhibitors, setFilterExhibitors] = useState<Array<ExhibitorModel>>();

    const [loading, setLoading] = useState(true);
    const [btnLoading, setBtnLoading] = useState(false);

    const [keySearch, setKeySearch] = useState("");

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
            SearchExhibitors();
        }
    }, [loggedData]);


    function SearchExhibitors() {
        axios.get(`${Globals.Exhibitors_API_URL}website/getexhibitors?eventid=${loggedData?.event.ExhibitorId}`).then((r: any) => {
            const response: Array<ExhibitorModel> = r.data;
            setExhibitors(response);
            setFilterExhibitors(response);
            setLoading(false)
        })
    }

    function filterList() {
        setLoading(true);

        let list = exhibitors || [];

        // filter by search key
        if (keySearch) {
            const searchLower = keySearch.toLowerCase();
            list = list.filter(f => f.company_name.toLowerCase().includes(searchLower));
        }

        // set filtered partners
        setFilterExhibitors(list);
        setLoading(false);
        setTimeout(() => {
            setBtnLoading(false);
        }, 500);
    }

    return (
        loading ? (
            <ExhibitorListSkeleton />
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

                                <Text style={{ color: loggedData?.event.PageBannerHeadingColor, fontSize: Variables.PrimaryTextSize }}>{Translation.getText("Exhibitors", translations, language)}</Text>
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
                            </View>
                        </ImageBackground>


                        <View style={[style.PageWrap, { paddingHorizontal: 15 }]}>
                            <View style={{ backgroundColor: loggedData?.event.PrimaryColorOpacity, borderRadius: 10, paddingVertical: 20, paddingHorizontal: 15, flexDirection: "row", alignItems: "flex-start", justifyContent: "flex-start", flexWrap: "wrap" }}>
                                {
                                    filterExhibitors && filterExhibitors.map((p: any, index: number) => {
                                        var item: ExhibitorModel = p;
                                        return (
                                            <View key={`partner-${index}`} style={{ width: "50%", padding: 5 }}>
                                                <TouchableOpacity onPress={(e) => {
                                                    navigation.navigate("ExhibitorsDetail", { id: item.id })
                                                }}>
                                                    <View style={{ backgroundColor: Variables.White, borderRadius: 10, borderWidth: 1, borderColor: Variables.TextFieldColor, padding: 10 }}>

                                                        <Image
                                                            source={{ uri: item.company_logo }}
                                                            style={{ height: 120, width: "100%", resizeMode: "contain" }}
                                                        />
                                                    </View>
                                                    <Text
                                                        numberOfLines={2}
                                                        ellipsizeMode="tail"
                                                        style={{
                                                            textAlign: "center",
                                                            marginTop: 10,
                                                            width: "100%"
                                                        }}
                                                    >
                                                        {item.company_name}
                                                    </Text>
                                                </TouchableOpacity>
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