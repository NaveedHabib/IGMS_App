import { useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, Image, ImageBackground, Linking, Modal, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, useWindowDimensions, View } from "react-native"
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
import { BoxImage, RoundImage } from "../../components/ImageComponent";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import RenderHTML from "react-native-render-html";
import genericStyle from "../../assets/styles/generic";
import loginModel from "../../../sysmodels/loginModel";
import ExhibitorDetailSkeleton from "./detailskeleton";
import Variables from "../../../modules/Variables";
import Ionicons from "react-native-vector-icons/Ionicons";
import { RegistrantViewModel } from "../../../sysmodels/AttendeesModel";
import Translation from "../../../modules/Translation";

type NavigationProp = StackNavigationProp<RootStackParamList, 'ExhibitorsDetail'>;

export default function ExhibitorsDetail() {

    const navigation = useNavigation<NavigationProp>();

    const route = useRoute();

    const { id } = route.params as { id: string };

    const [loggedData, setLoggedinData] = useState<loginModel>();

    const [exhibitor, setExhibitor] = useState<ExhibitorModel>();
    const [contactPersons, setContactPersons] = useState<Array<RegistrantViewModel>>();
    const [loading, setLoading] = useState(true);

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
            GetExhibitor();
        }
    }, [loggedData]);

    function GetExhibitor() {
        axios.get(`${Globals.Exhibitors_API_URL}website/getexhibitor?id=${id}`).then((r: any) => {
            const response: ExhibitorModel = r.data;
            setExhibitor(response);
            if (response.ExhibitorReferenceCode) {
                GetContactPersons(response.ExhibitorReferenceCode)
            }
            else {
                setLoading(false);
            }
        })
    }

    function GetContactPersons(ref_code: string) {
        axios.get(`${Globals.API_URL}Registration/GetExhibitorsContacts?ref_code=${ref_code}&eventid=${loggedData?.event.EventId}`).then((r: any) => {
            const response: Array<RegistrantViewModel> = r.data;
            setContactPersons(response);
            setLoading(false);
        })
    }

    return (
        loading ? (
            <ExhibitorDetailSkeleton />
        ) : (
            <View style={genericStyle.screenWrapper}>

                <StatusBar barStyle="dark-content" backgroundColor={isTop ? "transparent" : Variables.White} translucent />

                <ScrollView onScroll={handleScroll} contentContainerStyle={{ flexGrow: 1 }}>
                    <View style={[genericStyle.screenHeader, { paddingTop: 0 }]}>

                        <ImageBackground
                            source={{ uri: loggedData?.event.DetailPageBackground }}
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

                            </View>


                            <View style={{ paddingHorizontal: 15, marginTop: 60, marginBottom: 30 }}>
                                {
                                    BoxImage(exhibitor?.company_logo, `${exhibitor?.company_name}`, 150, 120)
                                }
                                <Text style={[style.PartnerDetailHeading, { color: loggedData?.event.DetailPageHeadingColor, marginTop: 10, }]}>{exhibitor?.company_name}</Text>
                            </View>
                        </ImageBackground>

                        <View style={style.PageWrap}>
                            <View style={{ paddingHorizontal: 15 }}>
                                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 15, }}>
                                    {
                                        exhibitor?.company_website && (
                                            <View style={{
                                                flex: 1, backgroundColor: Variables.TextFieldColor, borderRadius: 10, padding: 15,
                                                flexDirection: "row", gap: 5, justifyContent: "center", alignItems: "center"
                                            }}>
                                                <Ionicons
                                                    style={{
                                                        height: 25,
                                                        width: 25,
                                                    }}
                                                    name={"globe-outline"} size={25} color={loggedData?.event.PrimaryColor} />
                                                <TouchableOpacity onPress={(e) => {
                                                    {
                                                        exhibitor?.company_website && (
                                                            Linking.openURL(exhibitor?.company_website)
                                                        )
                                                    }
                                                }}>
                                                    <Text
                                                        numberOfLines={1}
                                                        ellipsizeMode="tail"
                                                        style={{ width: exhibitor.stand_no ? 125 : "100%" }}>{exhibitor?.company_website}</Text>
                                                </TouchableOpacity>
                                            </View>
                                        )
                                    }


                                    {
                                        exhibitor?.stand_no && (
                                            <View style={{
                                                flex: 1, backgroundColor: Variables.TextFieldColor, borderRadius: 10, padding: 15,
                                                flexDirection: "row", gap: 5, justifyContent: "center", alignItems: "center"
                                            }}>
                                                <Ionicons
                                                    style={{
                                                        height: 25,
                                                        width: 25,
                                                    }}
                                                    name={"cube-outline"} size={25} color={loggedData?.event.PrimaryColor} />

                                                <Text
                                                    numberOfLines={1}
                                                    ellipsizeMode="tail"
                                                    style={{ width: exhibitor.company_website ? 125 : "100%" }}>{exhibitor?.stand_no}</Text>
                                            </View>
                                        )
                                    }

                                </View>

                                {
                                    exhibitor?.company_brief && (
                                        <View style={{ marginBottom: 20 }}>
                                            <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>{Translation.getText("Details", translations, language)}</Text>
                                            <Text style={style.PartnerDetailValue}>{exhibitor?.company_brief}</Text>
                                        </View>
                                    )
                                }

                                {
                                    contactPersons && contactPersons?.length > 0 && (
                                        <View style={{ marginBottom: 20 }}>
                                            <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>{Translation.getText("Exhibitors", translations, language)}{Translation.getText("Contact Persons", translations, language)}</Text>


                                            {
                                                contactPersons?.map((p: any, index: number) => {
                                                    var item: RegistrantViewModel = p;
                                                    return (
                                                        <TouchableOpacity key={`speaker-${index}`} onPress={(e) => navigation.navigate("AttendeesDetail", { id: item.RegisterFormID.toString() })}>
                                                            <View style={[style.partnerWrap, { backgroundColor: loggedData?.event.PrimaryColorOpacity }]}>
                                                                {
                                                                    RoundImage(item.ProfilePicture, `${item.FirstName} ${item.LastName}`, 75)
                                                                }
                                                                <View style={style.partnerContent}>
                                                                    <Text style={style.partnerContentName}>{item.FirstName} {item.LastName}</Text>
                                                                    <Text
                                                                        numberOfLines={1}
                                                                        ellipsizeMode="tail"
                                                                        style={[style.partnerContentSubName, { width: "100%" }]}>{item.JobTitle}</Text>
                                                                    <Text
                                                                        numberOfLines={1}
                                                                        ellipsizeMode="tail"
                                                                        style={[style.partnerContentSubName, { width: "100%" }]}>{item.Company}</Text>
                                                                </View>

                                                                <View style={{
                                                                    borderColor: loggedData?.event.PrimaryColor,
                                                                    borderRadius: 50,
                                                                    borderWidth: 1,
                                                                    padding: 2
                                                                }}>
                                                                    <Ionicons
                                                                        style={{
                                                                            height: 25,
                                                                            width: 25,
                                                                        }}
                                                                         name={language == "en-US" ? "arrow-forward-outline" : "arrow-back-outline"}
                                                                        size={25} color={loggedData?.event.PrimaryColor} />
                                                                </View>
                                                            </View>
                                                        </TouchableOpacity>
                                                    )
                                                })
                                            }
                                        </View>
                                    )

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