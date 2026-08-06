import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Alert, Button, Image, ImageBackground, Linking, Modal, Platform, ScrollView, StatusBar, Text, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import style from "../../assets/styles/partners";
import modalstyle from "../../assets/styles/modal";
import { useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import HeaderComponent from "../../components/HeaderComponent";
import axios from "axios";
import Globals from "../../../modules/Globals";
import React from "react";
import { RoundImage } from "../../components/ImageComponent";
import ActiveEventModel, { EventItemModel } from "../../../sysmodels/activeEventModel";
import genericStyle from "../../assets/styles/generic";
import loginModel from "../../../sysmodels/loginModel";
import Variables from "../../../modules/Variables";
import Ionicons from "react-native-vector-icons/Ionicons";
import AttendeesListSkeleton from "../Attendees/listskeleton";
import Translation from "../../../modules/Translation";
import ExhibitorListSkeleton from "../Exhibitors/listskeleton";
import SpeakerListSkeleton from "../Speakers/listskeleton";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Profile'>;

export default function Profile() {

    const navigation = useNavigation<NavigationProp>();

    const [loggedData, setLoggedinData] = useState<loginModel>();

    const [modalVisible, setModalVisible] = useState(false);

    const [socialMediaModalVisible, setSocialMediaModalVisible] = useState(false);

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
    }, [loggedData]);

    const [isArabicApp, setIsArabicApp] = useState<boolean>(false);
    useEffect(() => {
        axios.get(`${Globals.API_URL}Generic/IsArabic?codename=${Globals.App_Name}`).then((r: any) => {
            const response: boolean = r.data;
            setIsArabicApp(response);
            setLoading(false)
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

    function SignOut() {
        // Remove the previous stored data

        axios.post(`${Globals.API_URL}Notification/UpdateUserToken`, {
            Token: "",
            RegisterFormId: loggedData?.id,
            OS: Platform.OS
        }).catch(error => console.log("FCM Token Update Error:", error));

        AsyncStorage.removeItem(Globals.COOKIE_ID);

        navigation.reset({
            index: 0,
            routes: [
                { name: "Events" }
            ],
        });

    }

    return (
           loading ? (
            <SpeakerListSkeleton />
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
                        source={{ uri: loggedData?.event.Background }}
                        style={{ flex: 1 }}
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
                            {/* <View style={{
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
                                        name={"arrow-back-outline"} size={25} color={Variables.Black} />
                                </TouchableOpacity>
                            </View> */}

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

                        <View style={{ paddingHorizontal: 15, marginTop: 75, marginBottom: 10 }}>
                            {
                                RoundImage(loggedData?.userdata.ProfilePicture, `${loggedData?.userdata.FirstName} ${loggedData?.userdata.LastName}`)
                            }
                        </View>

                        <Text style={[style.PartnerDetailHeading, { color: Variables.White, marginBottom: 10 }]}>{loggedData?.userdata.FirstName} {loggedData?.userdata.LastName}</Text>

                        <View style={{ flexDirection: "row", alignItems: "stretch", gap: 5, marginBottom: 20 }}>
                            <View style={{ flex: 1, flexDirection: "row", alignItems: "flex-end", justifyContent: "flex-end", gap: 5 }}>
                                <Text
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                    style={{
                                        color: Variables.White,
                                        fontSize: Variables.SmallTextSize,
                                        textAlign: "right",
                                        width: 150
                                    }}>{loggedData?.userdata.JobTitle}</Text>
                            </View>

                            <View
                                style={{
                                    width: 1,
                                    backgroundColor: Variables.White,
                                    marginHorizontal: 8,
                                }}
                            />

                            <View style={{ flex: 1, flexDirection: "row", alignItems: "flex-start", justifyContent: "flex-start", gap: 5 }}>

                                <Text numberOfLines={1}
                                    ellipsizeMode="tail"
                                    style={{
                                        color: Variables.White,
                                        fontSize: Variables.SmallTextSize,
                                        textAlign: "left",
                                        width: 150
                                    }}>{loggedData?.userdata.Company}</Text>
                            </View>
                        </View>

                        <View style={{ paddingHorizontal: 15 }}>
                            <View style={{
                                marginBottom: 10,
                                borderTopWidth: 1,
                                borderColor: Variables.White,
                            }}></View>
                        </View>

                        <View style={{ flexDirection: "row", alignItems: "stretch", gap: 5, marginBottom: 5 }}>
                            <View style={{ flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: 5 }}>
                                <Ionicons
                                    style={{
                                        height: 20,
                                        width: 20,
                                    }}
                                    name={"mail-open-outline"} size={20} color={Variables.White} />

                                <Text
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                    style={{
                                        color: Variables.White,
                                        fontSize: Variables.SmallTextSize,
                                        width: 150
                                    }}>{loggedData?.userdata.Email}</Text>
                            </View>

                            <View
                                style={{
                                    width: 1,
                                    backgroundColor: Variables.White,
                                    marginHorizontal: 8,
                                }}
                            />

                            <View style={{ flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "flex-start", gap: 5 }}>
                                <Ionicons
                                    style={{
                                        height: 20,
                                        width: 20,
                                    }}
                                    name={"call-outline"} size={20} color={Variables.White} />

                                <Text numberOfLines={1}
                                    ellipsizeMode="tail"
                                    style={{
                                        color: Variables.White,
                                        fontSize: Variables.SmallTextSize,
                                        width: 150
                                    }}>{loggedData?.userdata.MobileNumber}</Text>
                            </View>
                        </View>


                        <View style={style.PageWrap}>

                            <View style={{ backgroundColor: Variables.White, borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingHorizontal: 15, paddingVertical: 25 }}>
                                <TouchableOpacity
                                    onPress={(e) => {
                                        setModalVisible(true);
                                    }}
                                >
                                    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                                        <Ionicons
                                            style={{
                                                height: 25,
                                                width: 25,
                                            }}
                                            name={"qr-code-outline"} size={25} color={loggedData?.event.PrimaryColor} />

                                        <Text style={{
                                            color: Variables.Black,
                                            fontSize: Variables.SecondaryTextSize,
                                            width: 150
                                        }}>{Translation.getText("Badge QR Code", translations, language)}</Text>
                                    </View>
                                </TouchableOpacity>

                                <View style={{
                                    borderBottomWidth: 1,
                                    borderColor: Variables.TextFieldColor,
                                    marginVertical: 15
                                }} />

                                <TouchableOpacity
                                    onPress={(e) => {
                                        navigation.navigate("Chat");
                                    }}
                                >
                                    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                                        <Ionicons
                                            style={{
                                                height: 25,
                                                width: 25,
                                            }}
                                            name={"chatbubbles-outline"} size={25} color={loggedData?.event.PrimaryColor} />

                                        <Text style={{
                                            color: Variables.Black,
                                            fontSize: Variables.SecondaryTextSize,
                                            width: 150
                                        }}>{Translation.getText("Connect with Us", translations, language)}</Text>
                                    </View>
                                </TouchableOpacity>

                                <View style={{
                                    borderBottomWidth: 1,
                                    borderColor: Variables.TextFieldColor,
                                    marginVertical: 15
                                }} />


                                {
                                    loggedData?.event.Items.map((m: any, index: number) => {
                                        var item: EventItemModel = m;
                                        if (item.footer == false) {
                                            return (
                                                <View key={`tabs-${index}`}>
                                                    <TouchableOpacity
                                                        onPress={(e) => {
                                                            if (item.external) {
                                                                Linking.openURL(item.Link)
                                                            }
                                                            else if (item.iframe) {
                                                                navigation.navigate("IframeScreen", { id: item.Id });
                                                            }
                                                            else {
                                                                navigation.navigate(item.Link);
                                                            }
                                                        }}
                                                    >
                                                        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                                                            {
                                                                item.Icon.includes("http") ? (
                                                                    <Image
                                                                        source={{ uri: item.Icon }}
                                                                        style={{ width: 25, height: 25 }}
                                                                    />
                                                                ) : (
                                                                    <Ionicons
                                                                        style={{
                                                                            height: 25,
                                                                            width: 25,
                                                                        }}
                                                                        name={`${item.Icon}`} size={25} color={loggedData?.event.PrimaryColor} />
                                                                )
                                                            }


                                                            <Text style={{
                                                                color: Variables.Black,
                                                                fontSize: Variables.SecondaryTextSize,
                                                                width: 150,
                                                                flex: 1,
                                                            }}>{Translation.getText(item.Name, translations, language)}</Text>
                                                        </View>
                                                    </TouchableOpacity>

                                                    <View style={{
                                                        borderBottomWidth: 1,
                                                        borderColor: Variables.TextFieldColor,
                                                        marginVertical: 15
                                                    }} />
                                                </View>
                                            )
                                        }
                                    })
                                }

                                <TouchableOpacity
                                    onPress={(e) => {
                                        setSocialMediaModalVisible(true)
                                    }}
                                >
                                    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                                        <Ionicons
                                            style={{
                                                height: 25,
                                                width: 25,
                                            }}
                                            name={"share-social-outline"} size={25} color={loggedData?.event.PrimaryColor} />

                                        <Text style={{
                                            color: Variables.Black,
                                            fontSize: Variables.SecondaryTextSize,
                                            width: 150
                                        }}>{Translation.getText("Follow Us", translations, language)}</Text>
                                    </View>
                                </TouchableOpacity>

                                <View style={{
                                    borderBottomWidth: 1,
                                    borderColor: Variables.TextFieldColor,
                                    marginVertical: 15
                                }} />

                                <TouchableOpacity
                                    onPress={(e) => {
                                        Alert.alert(
                                            Translation.getText("Sign Out", translations, language),
                                            Translation.getText("Are you sure you want to sign out of your account?", translations, language),
                                            [
                                                { text: Translation.getText("Cancel", translations, language), style: "cancel" },
                                                {
                                                    text: Translation.getText("Sign Out", translations, language), onPress: () => {
                                                        SignOut()
                                                    }
                                                },
                                            ]
                                        );
                                    }}
                                >
                                    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                                        <Ionicons
                                            style={{
                                                height: 25,
                                                width: 25,
                                            }}
                                            name={"log-out-outline"} size={25} color={loggedData?.event.PrimaryColor} />

                                        <Text style={{
                                            color: Variables.Black,
                                            fontSize: Variables.SecondaryTextSize,
                                            width: 150
                                        }}>{Translation.getText("Sign Out", translations, language)}</Text>
                                    </View>
                                </TouchableOpacity>

                            </View>
                        </View>
                    </ImageBackground>

                    <Modal
                        transparent={true} // Makes background transparent
                        visible={modalVisible}
                        onRequestClose={() => setModalVisible(false)} // Close on back button (Android)
                        animationType='slide'
                        presentationStyle='pageSheet'
                    >
                        <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
                            <View style={modalstyle.modalBackground}>
                                <View style={modalstyle.modalContainer}>
                                    <View style={modalstyle.modelCloseWrap}>
                                        <Text style={modalstyle.modelFilterHeading}>{Translation.getText("Badge QR Code", translations, language)}</Text>

                                        <TouchableOpacity style={modalstyle.modelClose} onPress={(e) => {
                                            setModalVisible(false)
                                        }}>
                                            <Ionicons
                                                style={{
                                                    height: 25,
                                                    width: 25,
                                                }}
                                                name={"close-sharp"} size={25} color={Variables.Black} />
                                        </TouchableOpacity>
                                    </View>

                                    <Text style={{ textAlign: "center", fontWeight: 600, fontSize: Variables.PrimaryTextSize }}>{Translation.getText("Present This QR To Print Your Badge", translations, language)}</Text>

                                    {loggedData?.userdata.QrCode && (
                                        <Image
                                            source={{ uri: loggedData?.userdata.QrCode }}
                                            style={{ width: 250, height: 250, margin: "auto" }}
                                        />
                                    )}
                                </View>
                            </View>
                        </TouchableWithoutFeedback>
                    </Modal>

                    <Modal
                        transparent={true} // Makes background transparent
                        visible={socialMediaModalVisible}
                        onRequestClose={() => setSocialMediaModalVisible(false)} // Close on back button (Android)
                        animationType='slide'
                        presentationStyle='pageSheet'
                    >
                        <TouchableWithoutFeedback onPress={() => setSocialMediaModalVisible(false)}>
                            <View style={modalstyle.modalBackground}>
                                <View style={modalstyle.modalContainer}>
                                    <View style={modalstyle.modelCloseWrap}>
                                        <Text style={modalstyle.modelFilterHeading}>{Translation.getText("Follow Us On", translations, language)}</Text>

                                        <TouchableOpacity style={modalstyle.modelClose} onPress={(e) => {
                                            setSocialMediaModalVisible(false)
                                        }}>
                                            <Ionicons
                                                style={{
                                                    height: 25,
                                                    width: 25,
                                                }}
                                                name={"close-sharp"} size={25} color={Variables.Black} />
                                        </TouchableOpacity>
                                    </View>


                                    <View style={{ flexDirection: "row", gap: 15, marginVertical: 20 }}>

                                        {loggedData?.event.Facebook && (
                                            <TouchableOpacity onPress={(e) => {
                                                Linking.openURL(loggedData.event.Facebook);
                                            }}>
                                                <Image
                                                    source={{ uri: `${Globals.Server_API_URL}Assets/SocialMedia/Facebook.png` }}
                                                    style={{ width: 35, height: 35 }}
                                                />
                                            </TouchableOpacity>
                                        )}

                                        {loggedData?.event.Whatsapp && (
                                            <TouchableOpacity onPress={(e) => {
                                                Linking.openURL(loggedData.event.Whatsapp);
                                            }}>
                                                <Image
                                                    source={{ uri: `${Globals.Server_API_URL}Assets/SocialMedia/Whatsapp.png` }}
                                                    style={{ width: 35, height: 35 }}
                                                />
                                            </TouchableOpacity>
                                        )}

                                        {loggedData?.event.Linkedin && (
                                            <TouchableOpacity onPress={(e) => {
                                                Linking.openURL(loggedData.event.Linkedin);
                                            }}>
                                                <Image
                                                    source={{ uri: `${Globals.Server_API_URL}Assets/SocialMedia/Linkedin.png` }}
                                                    style={{ width: 35, height: 35 }}
                                                />
                                            </TouchableOpacity>
                                        )}

                                        {loggedData?.event.Instagram && (
                                            <TouchableOpacity onPress={(e) => {
                                                Linking.openURL(loggedData.event.Instagram);
                                            }}>
                                                <Image
                                                    source={{ uri: `${Globals.Server_API_URL}Assets/SocialMedia/Instagram.png` }}
                                                    style={{ width: 35, height: 35 }}
                                                />
                                            </TouchableOpacity>
                                        )}

                                        {loggedData?.event.Twitter && (
                                            <TouchableOpacity onPress={(e) => {
                                                Linking.openURL(loggedData.event.Twitter);
                                            }}>
                                                <Image
                                                    source={{ uri: `${Globals.Server_API_URL}Assets/SocialMedia/Twitter.png` }}
                                                    style={{ width: 35, height: 35 }}
                                                />
                                            </TouchableOpacity>
                                        )}

                                        {loggedData?.event.YouTube && (
                                            <TouchableOpacity onPress={(e) => {
                                                Linking.openURL(loggedData.event.YouTube);
                                            }}>
                                                <Image
                                                    source={{ uri: `${Globals.Server_API_URL}Assets/SocialMedia/YouTube.png` }}
                                                    style={{ width: 35, height: 35 }}
                                                />
                                            </TouchableOpacity>
                                        )}

                                        {loggedData?.event.TikTok && (
                                            <TouchableOpacity onPress={(e) => {
                                                Linking.openURL(loggedData.event.TikTok);
                                            }}>
                                                <Image
                                                    source={{ uri: `${Globals.Server_API_URL}Assets/SocialMedia/TikTok.png` }}
                                                    style={{ width: 35, height: 35 }}
                                                />
                                            </TouchableOpacity>
                                        )}

                                    </View>
                                </View>
                            </View>
                        </TouchableWithoutFeedback>
                    </Modal>
                </View>
            </ScrollView>

            <FooterComponent activeTab={"Account"} translations={translations} language={language} />

            {/* {
                !isLoaded && (
                    <LoaderComponent />
                )
            } */}
        </View>
        )
    )
}