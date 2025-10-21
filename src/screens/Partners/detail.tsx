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
import PartnerModel, { Category, DetailPartnerItem, PartnerItem } from "../../../sysmodels/partnerModel";
import { RoundImage } from "../../components/ImageComponent";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import RenderHTML from "react-native-render-html";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Partners'>;

export default function PartnersDetail() {

    const navigation = useNavigation<NavigationProp>();

    const [isLoaded, setIsLoaded] = useState(false);

    const route = useRoute();
    const { id } = route.params as { id: string };

    const [partner, setPartne] = useState<DetailPartnerItem>();

    const [uniqueId, setUniqueId] = useState("");

    const [ActiveEvent, setActiveEvent] = useState<ActiveEventModel>();

    const [userId, setUserId] = useState("");

    const previousRoute = { name: "Partners", params: {} };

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
        if (ActiveEvent) {
            axios.get(`${Globals.API_URL}Website/GetPartnerDetail?eventname=${ActiveEvent?.Name}&id=${id}`).then((r: any) => {
                const response: DetailPartnerItem = r.data;
                setPartne(response);
                setIsLoaded(true);
            })
        }
    }, [ActiveEvent]);

    return (
        <View style={style.PageWrap}>
            <HeaderComponent heading="Partners" previousRoute={previousRoute} primaryColor={ActiveEvent?.PrimaryColor} />

            <View style={{ marginTop: 65, flex: 1 }}>
                <ScrollView>

                    <View style={[style.PartnerDetailContentWrap]}>
                        {
                            RoundImage(partner?.logo.url, `${partner?.name}`)
                        }

                        {
                            partner && (
                                partner.category.length > 0 && (
                                    <Text style={style.PartnerDetailCategory}>{partner?.category[0].name}</Text>
                                )
                            )
                        }

                        <Text style={style.PartnerDetailHeading}>{partner?.name}</Text>

                        {
                            partner?.website && (
                                <View>
                                    <Text style={[style.PartnerDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Website</Text>
                                    <TouchableOpacity onPress={() => Linking.openURL(partner?.website)}>
                                        <Text style={style.PartnerDetailValue}>Visit Website</Text>
                                    </TouchableOpacity>
                                </View>
                            )
                        }

                        {
                            partner?.content && (
                                <View>
                                    <Text style={[style.PartnerDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>About</Text>
                                    <RenderHTML
                                        contentWidth={width}
                                        source={{ html: partner?.content || "" }}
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