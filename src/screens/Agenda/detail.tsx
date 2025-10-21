import { useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, Image, Modal, ScrollView, Text, TouchableOpacity, TouchableWithoutFeedback, useWindowDimensions, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import style from "../../assets/styles/agenda";
import React, { useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import HeaderComponent from "../../components/HeaderComponent";
import axios from "axios";
import Globals from "../../../modules/Globals";
import LoaderComponent from "../../components/LoaderComponent";
import { AgendaModel, AgendaSpeakerModel } from "../../../sysmodels/AgendaModel";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import RenderHTML from "react-native-render-html";

type NavigationProp = StackNavigationProp<RootStackParamList, 'AgendaDetail'>;

export default function AgendaDetail() {

    const navigation = useNavigation<NavigationProp>();

    const route = useRoute();
    const { id } = route.params as { id: string };

    const [isLoaded, setIsLoaded] = useState(false);

    // const [eventId, setEventId] = useState("");
    const [uniqueId, setUniqueId] = useState("");

    const [userId, setUserId] = useState("");

    const [ActiveEvent, setActiveEvent] = useState<ActiveEventModel>();

    const [sessionData, setSession] = useState<AgendaModel>();

    const previousRoute = { name: "Agenda", params: {} };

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
        if (id) {
            axios.get(`${Globals.Speakers_API_URL}website/Session?SessionId=${id}`).then((r: any) => {
                const response: AgendaModel = r.data;
                setSession(response);
                setIsLoaded(true);
            })
        }
    }, [id]);


    return (
        <View style={style.PageWrap}>
            <HeaderComponent heading={"Agenda"} previousRoute={previousRoute} primaryColor={ActiveEvent?.PrimaryColor} />
   
   <View style={{ marginTop: 50, flex: 1 }}>
            <ScrollView>

                {
                    sessionData ? (
                        <View style={[style.AgendaDetailWrap]}>
                            <Text style={style.AgendaDetailHeading}>{sessionData?.SessionName}</Text>

                            <Text style={[style.AgendaDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Time</Text>
                            <Text style={style.AgendaDetailValue}>{sessionData?.StartTime} - {sessionData.EndTime}</Text>

                            {
                                sessionData?.SessionType && (
                                    <View>
                                        <Text style={[style.AgendaDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Session Type</Text>
                                        <Text style={style.AgendaDetailValue}>{sessionData?.SessionType}</Text>
                                    </View>
                                )
                            }

                            {
                                sessionData?.Track && (
                                    <View>
                                        <Text style={[style.AgendaDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Track</Text>
                                        <Text style={style.AgendaDetailValue}>{sessionData?.Track}</Text>
                                    </View>
                                )
                            }

                            {
                                sessionData?.Room && (
                                    <View>
                                        <Text style={[style.AgendaDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Location</Text>
                                        <Text style={style.AgendaDetailValue}>{sessionData?.Room}</Text>
                                    </View>
                                )
                            }

                            {
                                sessionData?.Speakers && (
                                    sessionData.Speakers.length > 0 && (
                                        <View style={{ marginBottom: 10 }}>
                                            <Text style={[style.AgendaDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Speakers</Text>

                                            {
                                                sessionData.Speakers.map((s: any, index: number) => {
                                                    var item: AgendaSpeakerModel = s;
                                                    return (
                                                        <TouchableOpacity key={`speaker-${index}`} onPress={(e) =>
                                                            item.RegisterFormId && (
                                                                navigation.replace("SpeakersDetail", { id: item.RegisterFormId })
                                                            )
                                                        }>
                                                            <View style={[style.speakerWrap, { backgroundColor: ActiveEvent?.PrimaryColorOpacity }]}>
                                                                <View style={style.speakerImageWrap}>
                                                                    {item?.Image && (
                                                                        <Image
                                                                            source={{ uri: item.Image }}
                                                                            style={style.speakerImage}
                                                                        />
                                                                    )}
                                                                </View>

                                                                <View style={style.speakerContentWrap}>
                                                                    <Text style={style.speakerContentName}>{item.Name}</Text>
                                                                    <Text style={style.speakerContentDesignation}>{item.JobTitle}</Text>
                                                                    <Text style={style.speakerContentDesignation}>{item.Organization}</Text>
                                                                </View>
                                                            </View>
                                                        </TouchableOpacity>

                                                    )
                                                })
                                            }

                                        </View>
                                    )
                                )
                            }

                            {
                                sessionData?.Description && (
                                    <View>
                                        <Text style={[style.AgendaDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Details</Text>
                                        <RenderHTML
                                            contentWidth={width}
                                            source={{ html: sessionData?.Description || "" }}
                                        />
                                    </View>
                                )
                            }


                        </View>
                    ) : (
                        <View style={style.AgendaDetailWrap}>
                            <Text style={style.AgendaDetailHeading}>Session not found.</Text>
                        </View>
                    )
                }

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