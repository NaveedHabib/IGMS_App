import { Button, Text, View, TouchableOpacity, Image, TextInput, Alert, Linking, Platform, KeyboardAvoidingView, TouchableWithoutFeedback, Keyboard, ScrollView, SafeAreaView, StatusBar } from "react-native";
import styles from "../../assets/styles/login";
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import Globals from "../../../modules/Globals";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../AppNavigator";
import Helpers from "../../../modules/Helpers";
import genericStyle from "../../assets/styles/generic";
import Variables from "../../../modules/Variables";
import { BoxImage } from "../../components/ImageComponent";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Translation from "../../../modules/Translation";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Events'>;

export default function Events() {
    const navigation = useNavigation<NavigationProp>();

    const [AtiveEvents, setAtiveEvents] = useState<Array<ActiveEventModel>>();
    const [isLoaded, setIsLoaded] = useState(false);

    //     useFocusEffect(
    //         useCallback(() => {
    //             const checkLoggedIn = async () => {
    //                 const loggedData = await Helpers.GetLoggedData();
    // debugger
    //                 if (loggedData) {
    //                     navigation.replace("Dashboard");
    //                 }
    //             };

    //             checkLoggedIn();
    //         }, [])
    //     );

    //     useEffect(() => {
    //         axios.get(`${Globals.API_URL}Generic/Events?name=${Globals.App_Name}`).then((r: any) => {
    //             const response: Array<ActiveEventModel> = r.data;
    //             if (response.length == 1) {
    // debugger
    //                 navigation.navigate("Splash", { event: response[0] });
    //             }
    //             else {
    //                 setAtiveEvents(response);
    //                 setIsLoaded(true);
    //             }
    //         })
    //     }, [])

    useEffect(() => {
        const init = async () => {
            const loggedData = await Helpers.GetLoggedData();

            const r = await axios.get(`${Globals.API_URL}Generic/Events?name=${Globals.App_Name}`);
            const response: Array<ActiveEventModel> = r.data;

            if (loggedData) {
                navigation.reset({
                    index: 0,
                    routes: [
                        { name: "Dashboard" }
                    ],
                });
                // navigation.replace("Dashboard");
                return; // ✅ STOP further navigation
            }

            if (response.length == 1) {
                // navigation.replace("Splash", { event: response[0] });
                navigation.reset({
                    index: 0,
                    routes: [
                        {
                            name: "Splash",
                            params: { event: response[0] }
                        }
                    ],
                });
            } else {
                setAtiveEvents(response);
                setIsLoaded(true);
            }
        };

        init();
    }, []);

    const [isArabicApp, setIsArabicApp] = useState<boolean>(false);
    useEffect(() => {
        axios.get(`${Globals.API_URL}Generic/IsArabic?codename=${Globals.App_Name}`).then((r: any) => {
            const response: boolean = r.data;
            setIsArabicApp(response);
        })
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

    return (
        isLoaded && (
            <>
                <View style={genericStyle.screenWrapper}>

                    <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

                    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>

                        <View style={[styles.topHeader, genericStyle.screenHeader, { marginBottom: 20, flexDirection: "row", justifyContent: "space-between" }]}>
                            <Text style={{ color: Variables.White }}>{Translation.getText("Active Events", translations, language)}</Text>
                        {
                            isArabicApp && (
                                <TouchableOpacity
                                    onPress={(e) => {
                                        Translation.changeLanguage(language == "en-US" ? "ar-AE" : "en-US");
                                    }}
                                >
                                    {
                                        language && (
                                            <Text style={{ color: Variables.White, borderWidth: 1, borderColor: Variables.White, paddingHorizontal: 8, paddingVertical: 5, borderRadius: 5, fontSize: Variables.SecondaryTextSize }}>{language == "en-US" ? "العربية" : "English"}</Text>
                                        )
                                    }
                                </TouchableOpacity>
                            )
                        }
                        </View>

                        <View style={[styles.container]}>

                            <ScrollView>

                                {
                                    AtiveEvents?.map((m: any, index: number) => {
                                        var item: ActiveEventModel = m;

                                        return (
                                            <TouchableOpacity key={`exhibitor-${index}`} onPress={(e) => navigation.navigate("Splash", { event: item })}>

                                                <View style={styles.partnerWrap}>
                                                    {
                                                        BoxImage(item.Thumbnail, item.Name)
                                                    }
                                                    <View style={styles.partnerContent}>
                                                        <Text style={styles.partnerContentName}>{Translation.getText(item.Name, translations, language)}</Text>
                                                        {
                                                            item.Time && (
                                                                <Text style={styles.partnerContentSubName}>{Translation.getText(item.Time, translations, language).replace(/\r\n|\r|\n/g, " ")}</Text>
                                                            )
                                                        }
                                                        {
                                                            item.Location && (
                                                                <Text style={styles.partnerContentSubName}>{Translation.getText(item.Location, translations, language).replace(/\r\n|\r|\n/g, " ")}</Text>
                                                            )
                                                        }

                                                        <View style={{
                                                            flexDirection: 'row',
                                                            marginTop: 5
                                                        }}>
                                                            {
                                                                item.WebsiteLink && (
                                                                    <TouchableOpacity
                                                                        onPress={(e) => {
                                                                            Linking.openURL(item.WebsiteLink)
                                                                        }}
                                                                    >
                                                                        <View
                                                                            style={{
                                                                                backgroundColor: "#ff8521",
                                                                                marginRight: 5,
                                                                                borderRadius: 4,
                                                                                padding: 5,
                                                                                paddingLeft: 10,
                                                                                paddingRight: 10
                                                                            }}
                                                                        >
                                                                            <Text style={{ color: "white", fontSize: 12, }}>{Translation.getText("Website", translations, language)}</Text>
                                                                        </View>
                                                                    </TouchableOpacity>
                                                                )
                                                            }

                                                            {
                                                                item.RegistrationLink && (
                                                                    <TouchableOpacity
                                                                        onPress={(e) => {
                                                                            Linking.openURL(item.RegistrationLink)
                                                                        }}
                                                                    >
                                                                        <View
                                                                            style={{
                                                                                backgroundColor: "#408cbe",
                                                                                marginRight: 5,
                                                                                borderRadius: 4,
                                                                                padding: 5,
                                                                                paddingLeft: 10,
                                                                                paddingRight: 10
                                                                            }}
                                                                        >
                                                                            <Text style={{ color: "white", fontSize: 12, }}>{Translation.getText("Register Now", translations, language)}</Text>
                                                                        </View>
                                                                    </TouchableOpacity>
                                                                )
                                                            }

                                                            {
                                                                item.EventId && (
                                                                    <TouchableOpacity
                                                                        onPress={(e) => {
                                                                            navigation.navigate("Splash", { event: item })
                                                                        }}
                                                                    >
                                                                        <View
                                                                            style={{
                                                                                backgroundColor: "#3c9c6e",
                                                                                marginRight: 5,
                                                                                borderRadius: 4,
                                                                                padding: 5,
                                                                                paddingLeft: 10,
                                                                                paddingRight: 10
                                                                            }}
                                                                        >
                                                                            <Text style={{ color: "white", fontSize: 12, }}>{Translation.getText("Mobile App", translations, language)}</Text>
                                                                        </View>
                                                                    </TouchableOpacity>
                                                                )
                                                            }

                                                        </View>


                                                    </View>
                                                </View>

                                            </TouchableOpacity>
                                        )
                                    })
                                }


                            </ScrollView>

                        </View>
                    </ScrollView>
                </View>
            </>
        )



    )
}