import { useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, Image, Modal, ScrollView, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native"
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
import { BoxImage } from "../../components/ImageComponent";
import ActiveEventModel from "../../../sysmodels/activeEventModel";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Exhibitors'>;

export default function Exhibitors() {

    const navigation = useNavigation<NavigationProp>();

    const [partners, setPartnes] = useState<Array<ExhibitorModel>>();

    const [keySearch, setKeySearch] = useState("");

   const [uniqueId, setUniqueId] = useState("");

    const [userId, setUserId] = useState("");

    const [ActiveEvent, setActiveEvent] = useState<ActiveEventModel>();

    const [isLoaded, setIsLoaded] = useState(false);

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
            SearchPartners();
        }
    }, [ActiveEvent]);


    function SearchPartners() {
        axios.get(`${Globals.Exhibitors_API_URL}website/getexhibitors?eventid=${ActiveEvent?.ExhibitorId}&keyword=${keySearch}`).then((r: any) => {
            const response: Array<ExhibitorModel> = r.data;
            setPartnes(response);
            setIsLoaded(true);
        })
    }

    return (
        <View style={style.PageWrap}>
            <HeaderComponent heading="Exhibitors" previousRoute={previousRoute} primaryColor={ActiveEvent?.PrimaryColor} />

            <View style={{ marginTop: 50, flex: 1 }}>
                <ScrollView>

                    <View style={[style.PageFilterWrap]}>
                        <TextInput
                            value={keySearch}
                            onChangeText={setKeySearch}
                            style={style.PageFilterField}
                            placeholder="Search..."
                            placeholderTextColor="#888"
                        />

                        <TouchableOpacity style={style.PageFilterButtonWrap} onPress={() => {
                            setIsLoaded(false);
                            SearchPartners()
                        }}>
                            <Text style={[style.PageFilterButtonText, { backgroundColor: ActiveEvent?.PrimaryColor }]}>Search</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={style.partnerContentWrap}>
                        {
                            partners?.map((p: any, index: number) => {
                                var item: ExhibitorModel = p;
                                return (
                                    <TouchableOpacity key={`exhibitor-${index}`} onPress={(e) => navigation.replace("ExhibitorsDetail", { id: item.id })}>
                                        <View style={[style.partnerWrap, { backgroundColor: ActiveEvent?.PrimaryColorOpacity }]}>
                                            {
                                                BoxImage(item.company_logo, `${item.company_name}`)
                                            }
                                            <View style={style.partnerContent}>
                                                <Text style={style.partnerContentName}>{item.company_name}</Text>
                                            </View>
                                        </View>
                                    </TouchableOpacity>
                                )
                            })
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