import { useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, Dimensions, Image, Modal, ScrollView, Text, TouchableOpacity, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import React, { useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import HeaderComponent from "../../components/HeaderComponent";
import axios from "axios";
import Globals from "../../../modules/Globals";
import style from "../../assets/styles/dashboard";
import WebView from "react-native-webview";
import LoaderComponent from "../../components/LoaderComponent";
import ActiveEventModel, { EventItemModel } from "../../../sysmodels/activeEventModel";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Dashboard'>;

export default function IframeScreen() {

    const navigation = useNavigation<NavigationProp>();

    const route = useRoute();
    const { id } = route.params as { id: number };

    const [uniqueId, setUniqueId] = useState("");

    const [userId, setUserId] = useState("");

    const [ActiveEvent, setActiveEvent] = useState<ActiveEventModel>();
    const [ActiveEventItem, setActiveEventItem] = useState<EventItemModel>();

    const [isLoaded, setIsLoaded] = useState(false);

    const { height } = Dimensions.get("window");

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

                    var item = find.Items.find((f => f.Id == id));
                    if (item) {
                        setActiveEventItem(item);
                        setIsLoaded(true);
                    }
                    else {
                        if (navigation.isFocused()) {
                            navigation.replace("Dashboard");
                        }
                    }
                } else {
                    if (navigation.isFocused()) {
                        navigation.replace("Events");
                    }
                }
            });
    }, [uniqueId]);

    return (
        <>
            <View style={{flex:1, backgroundColor: "white"}}>

                <HeaderComponent heading={ActiveEventItem?.Name} previousRoute={previousRoute} primaryColor={ActiveEvent?.PrimaryColor} />
                    {
                        isLoaded && (
                            <View style={{ flex:1, marginTop: 65 }}>
                                {
                                    ActiveEventItem?.Link && (
                                        <WebView
                                            source={{ uri: ActiveEventItem.Link }}
                                            style={{ flex: 1 }}
                                            javaScriptEnabled={true}
                                            domStorageEnabled={true}
                                        />
                                    )
                                }

                            </View>
                        )
                    }

                  <FooterComponent userId={userId} activeEvent={ActiveEvent} />

                {
                    !isLoaded && (
                        <LoaderComponent />
                    )
                }
            </View>
        </>
    )
}