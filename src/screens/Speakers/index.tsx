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
import SpeakerAPIViewModel from "../../../sysmodels/SpeakerModel";
import GenericModel from "../../../sysmodels/GenericModel";
import modalstyle from "../../assets/styles/modal";
import { BoxImage } from "../../components/ImageComponent";
import ActiveEventModel from "../../../sysmodels/activeEventModel";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Speakers'>;

export default function Speakers() {

    const navigation = useNavigation<NavigationProp>();

    const [partners, setPartnes] = useState<Array<SpeakerAPIViewModel>>();

    const [keySearch, setKeySearch] = useState("");

    const [isLoaded, setIsLoaded] = useState(false);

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
            SearchSpeakers();
        }
    }, [ActiveEvent]);

    function SearchSpeakers() {
        axios.get(`${Globals.Speakers_API_URL}website/GetApprovedSpeakers?eventid=${ActiveEvent?.EventId}&keyword=${keySearch}`).then((r: any) => {
            const response: Array<SpeakerAPIViewModel> = r.data;
            setPartnes(response);
            setIsLoaded(true);
        })
    }

    return (
        <View style={style.PageWrap}>

            <HeaderComponent heading={"Speakers"} previousRoute={previousRoute} primaryColor={ActiveEvent?.PrimaryColor} />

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
                            SearchSpeakers()
                        }}>
                            <Text style={[style.PageFilterButtonText, { backgroundColor: ActiveEvent?.PrimaryColor }]}>Search</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={style.partnerContentWrap}>
                        {
                            partners?.map((p: any, index: number) => {
                                var item: SpeakerAPIViewModel = p;
                                return (
                                    <TouchableOpacity key={`speaker-${index}`} onPress={(e) => navigation.replace("SpeakersDetail", { id: item.RegistrationID })}>
                                        <View style={[style.partnerWrap, { backgroundColor: ActiveEvent?.PrimaryColorOpacity }]}>
                                            {
                                                BoxImage(item.Image, `${item.FirstName} ${item.LastName}`)
                                            }
                                            <View style={style.partnerContent}>
                                                <Text style={style.partnerContentName}>{item.FirstName} {item.LastName}</Text>
                                                <Text style={style.partnerContentSubName}>{item.Designation}</Text>
                                                <Text style={style.partnerContentSubName}>{item.Company}</Text>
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