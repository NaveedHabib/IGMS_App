import { useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, Image, Linking, Modal, ScrollView, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, useWindowDimensions, View } from "react-native"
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
import { ExhibitorModel } from "../../../sysmodels/ExhibitorModel";
import { RoundImage } from "../../components/ImageComponent";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import RenderHTML from "react-native-render-html";

type NavigationProp = StackNavigationProp<RootStackParamList, 'ExhibitorsDetail'>;

export default function ExhibitorsDetail() {

    const navigation = useNavigation<NavigationProp>();

    const [isLoaded, setIsLoaded] = useState(false);

    const [uniqueId, setUniqueId] = useState("");

    const [ActiveEvent, setActiveEvent] = useState<ActiveEventModel>();

    const route = useRoute();
    const { id } = route.params as { id: string };

    const [partner, setPartne] = useState<ExhibitorModel>();

    const [userId, setUserId] = useState("");

    const previousRoute = { name: "Exhibitors", params: {} };

    const { width } = useWindowDimensions();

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
        axios.get(`${Globals.Exhibitors_API_URL}website/getexhibitor?id=${id}`).then((r: any) => {
            const response: ExhibitorModel = r.data;
            setPartne(response);
            setIsLoaded(true);
        })
    }, []);

    return (
        <View style={style.PageWrap}>
            <HeaderComponent heading="Exhibitors" previousRoute={previousRoute} primaryColor={ActiveEvent?.PrimaryColor} />

            <View style={{ marginTop: 50, flex: 1 }}>
                <ScrollView>

                    <View style={[style.PartnerDetailContentWrap]}>
                        {
                            RoundImage(partner?.company_logo, `${partner?.company_name}`)
                        }

                        <Text style={style.PartnerDetailHeading}>{partner?.company_name}</Text>

                        {
                            partner?.stand_no && (
                                <View>
                                    <Text style={[style.PartnerDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Location</Text>
                                    <Text style={style.PartnerDetailValue}>{partner?.stand_no}</Text>
                                </View>
                            )
                        }

                        {
                            partner?.company_website && (
                                <View>
                                    <Text style={[style.PartnerDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Website</Text>
                                    <TouchableOpacity onPress={() => Linking.openURL(partner?.company_website)}>
                                        <Text style={style.PartnerDetailValue}>{partner?.company_website}</Text>
                                    </TouchableOpacity>
                                </View>
                            )
                        }

                        {
                            partner?.company_brief && (
                                <View>
                                    <Text style={[style.PartnerDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Details</Text>
                                    <RenderHTML
                                        contentWidth={width}
                                        source={{ html: partner?.company_brief || "" }}
                                    />
                                </View>
                            )
                        }

                    </View>

                </ScrollView>
            </View>

            <FooterComponent userId={userId} activeEvent={ActiveEvent} />

            {
                !isLoaded && (
                    <LoaderComponent />
                )
            }
        </View>
    )
}