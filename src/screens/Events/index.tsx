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

    return (
        isLoaded && (
            <>
                <View style={genericStyle.screenWrapper}>

                    <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

                    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>

                        <View style={[styles.topHeader, genericStyle.screenHeader, { marginBottom: 20 }]}>
                            <Text style={{ color: Variables.White }}>Active Events</Text>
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
                                                        <Text style={styles.partnerContentName}>{item.Name}</Text>
                                                        {
                                                            item.Time && (
                                                                <Text style={styles.partnerContentSubName}>{item.Time.replace(/\n/g, " ")}</Text>
                                                            )
                                                        }
                                                        {
                                                            item.Location && (
                                                                <Text style={styles.partnerContentSubName}>{item.Location.replace(/\n/g, " ")}</Text>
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
                                                                            <Text style={{ color: "white", fontSize: 12, }}>Website</Text>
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
                                                                            <Text style={{ color: "white", fontSize: 12, }}>Register Now</Text>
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
                                                                            <Text style={{ color: "white", fontSize: 12, }}>Mobile App</Text>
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