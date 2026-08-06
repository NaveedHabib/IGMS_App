import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Alert, Button, Dimensions, Image, ImageBackground, Keyboard, KeyboardAvoidingView, Linking, Modal, PermissionsAndroid, Platform, Pressable, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import React, { useCallback, useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import HeaderComponent from "../../components/HeaderComponent";
import axios from "axios";
import Globals from "../../../modules/Globals";
import style from "../../assets/styles/partners";
import { Camera, useCameraDevice, useCameraDevices, useCameraPermission, useCodeScanner } from "react-native-vision-camera";
import { RegistrantViewModel } from "../../../sysmodels/AttendeesModel";
import { BoxImage, RoundImage } from "../../components/ImageComponent";
import Variables from "../../../modules/Variables";
import modalstyle from "../../assets/styles/modal";
import { check, openSettings, PERMISSIONS, request, RESULTS } from "react-native-permissions";
import Permissions from "../../../modules/Permissions";
import genericStyle from "../../assets/styles/generic";
import loginModel from "../../../sysmodels/loginModel";
import PartnerListSkeleton from "../Partners/skeleton";
import Ionicons from "react-native-vector-icons/Ionicons";
import AttendeesListSkeleton from "../Attendees/listskeleton";
import { useDispatch } from "react-redux";
import { setCurrentChatId, setUnseenChat } from "../../../redux/chatSlice";
import Translation from "../../../modules/Translation";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Contacts'>;

export default function Contacts() {

    const navigation = useNavigation<NavigationProp>();

    const dispatch = useDispatch();
    
    const [loggedData, setLoggedinData] = useState<loginModel>();

    const [refreshKey, setRefreshKey] = useState(0);

    const [loading, setLoading] = useState(true);

    const [isQrCodeLoaded, setIsQrCodeLoaded] = useState(false);

    const [contacts, setContacts] = useState<Array<RegistrantViewModel>>();
    const [selectcontact, setSelectContact] = useState<RegistrantViewModel>();
    const [isProfileLoaded, setIsProfileLoaded] = useState(false);

    const [hasPermission, setHasPermission] = useState(false);
    const [scannedData, setScannedData] = useState<string | null>(null);
    const device = useCameraDevice('back');

    const [isTop, setIsTop] = useState(true);

    const handleScroll = (event: { nativeEvent: { contentOffset: { y: any; }; }; }) => {
        const offsetY = event.nativeEvent.contentOffset.y;
        setIsTop(offsetY <= 30);
    };

    useFocusEffect(
        useCallback(() => {
            ChatUnseenCount();
            dispatch(setCurrentChatId(""));
        }, [])
    );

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
        const checkPermission = async () => {
            if (Platform.OS === "android") {
                const granted = await Permissions.requestCameraPermissionAndroid();
                setHasPermission(granted);
            } else {
                const granted = await Permissions.requestCameraPermissionIOS();
                setHasPermission(granted);
            }
        };

        checkPermission();
    }, [refreshKey]);

    useEffect(() => {
        if (loggedData) {
            getContacts();
        }
    }, [loggedData]);

    function ChatUnseenCount() {
        axios.get(`${Globals.API_URL}Chat/ChatUnSeenCount?userid=${loggedData?.id}`).then((r: any) => {
            const response: number = r.data;
            dispatch(setUnseenChat(response));
        })
    }

    function getContacts() {
        axios.get(`${Globals.API_URL}Registration/GetContacts?user_id=${loggedData?.id}`).then((r: any) => {
            const response: Array<RegistrantViewModel> = r.data;
            setContacts(response);
            setLoading(false);
        });
    }

    function DeleteContact(id: any) {
        setLoading(true);

        axios.get(`${Globals.API_URL}Registration/DeleteBusinessContacts?user_id=${loggedData?.id}&eventId=${loggedData?.event?.EventId}&contact_id=${id}`).then((r: any) => {
            const response: boolean = r.data;
            getContacts();
        });
    }

    const codeScanner = useCodeScanner({
        codeTypes: ['qr'], // Only scan for QR codes
        onCodeScanned: (codes) => {
            // Process the first scanned code
            if (codes.length > 0 && scannedData === null) {
                const data = codes[0].value;
                if (data) {
                    setScannedData(data); // Store the data to stop continuous scanning

                    axios.get(`${Globals.API_URL}Registration/CreateBusinessContacts?user_id=${loggedData?.id}&eventId=${loggedData?.event?.EventId}&contact_id=${data}`).then((r: any) => {
                        const response: string = r.data;

                        Alert.alert(
                            Translation.getText("QR code scanned successfully.", translations, language),
                            response,
                            [
                                {
                                    text: Translation.getText("OK", translations, language), onPress: () => {
                                        setScannedData(null),
                                            setIsQrCodeLoaded(false),
                                            setLoading(true);
                                        getContacts()
                                    }
                                }, // Re-enable scanning
                            ],
                            { cancelable: false }
                        );
                    });
                }


            }
        },
    });

    return (
        <>
            {
                isQrCodeLoaded ? (
                    hasPermission && device ? (
                        <>
                            <Camera
                                style={{ flex: 1, zIndex: 100 }}
                                device={device}
                                isActive={isQrCodeLoaded}
                                codeScanner={codeScanner} // ✅ uncomment this
                            />

                            <TouchableOpacity
                                onPress={() => setIsQrCodeLoaded(false)} // 👈 turn camera off
                                style={{
                                    backgroundColor: 'red',
                                    paddingVertical: 15,
                                    alignItems: "center",
                                }}>
                                <Text style={{ color: 'white' }}>{Translation.getText("Close Scanner", translations, language)}</Text>
                            </TouchableOpacity>
                        </>
                    ) : (
                        !hasPermission ? (
                            <View style={genericStyle.screenWrapper}>

                                <StatusBar barStyle="light-content" backgroundColor={isTop ? "transparent" : Variables.Black} translucent />

                                <ScrollView onScroll={handleScroll} contentContainerStyle={{ flexGrow: 1 }}>
                                    <View style={[genericStyle.screenHeader, { paddingTop: 0 }]}>

                                        <ImageBackground
                                            source={{ uri: loggedData?.event.PageShortBackground }}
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

                                                <Text style={{ color: loggedData?.event.PageBannerHeadingColor, fontSize: Variables.PrimaryTextSize }}>{Translation.getText("Business Contacts", translations, language)}</Text>
                                            </View>

                                            <View style={{ paddingHorizontal: 15 }}>
                                                <View style={{
                                                    marginTop: 90,
                                                }}></View>
                                            </View>
                                        </ImageBackground>

                                        <View style={style.PageWrap}>
                                            <ScrollView>
                                                <View style={{ paddingHorizontal: 15 }}>
                                                    <Text style={{ marginBottom: 15 }}>
                                                        {Translation.getText("Camera access is disabled. Tap below to open Settings and enable permission.", translations, language)}
                                                    </Text>

                                                    <View style={{ flexDirection: "row", gap: 10 }}>
                                                        <TouchableOpacity style={style.editMeetingWrap} onPress={(e) => {
                                                            Linking.openSettings()
                                                        }}>
                                                            <Ionicons
                                                                style={{
                                                                    height: 15,
                                                                    width: 15,
                                                                }}
                                                                name={"settings-outline"} size={15} color={Variables.Black} />

                                                            <Text style={[style.editMeetingText]}>{Translation.getText("Open Settings", translations, language)}</Text>
                                                        </TouchableOpacity>

                                                        <TouchableOpacity style={style.editMeetingWrap} onPress={(e) => {
                                                            setRefreshKey((prev) => prev + 1)
                                                        }}>
                                                            <Ionicons
                                                                style={{
                                                                    height: 15,
                                                                    width: 15,
                                                                }}
                                                                name={"refresh-outline"} size={15} color={Variables.Black} />

                                                            <Text style={[style.editMeetingText]}>{Translation.getText("Refresh", translations, language)}</Text>
                                                        </TouchableOpacity>
                                                    </View>
                                                </View>
                                            </ScrollView>
                                        </View>

                                    </View>
                                </ScrollView>
                                <FooterComponent activeTab={"Home"} translations={translations} language={language} />
                            </View>

                        ) : "Loading camera..."
                    )
                ) : (
                    loading ? (
                        <AttendeesListSkeleton />
                    ) : (
                        <View style={genericStyle.screenWrapper}>

                            <StatusBar barStyle="light-content" backgroundColor={isTop ? "transparent" : Variables.Black} translucent />

                            <ScrollView onScroll={handleScroll} contentContainerStyle={{ flexGrow: 1 }}>
                                <View style={[genericStyle.screenHeader, { paddingTop: 0 }]}>

                                    <ImageBackground
                                        source={{ uri: loggedData?.event.PageShortBackground }}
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

                                            <Text style={{ color: loggedData?.event.PageBannerHeadingColor, fontSize: Variables.PrimaryTextSize }}>{Translation.getText("Business Contacts", translations, language)}</Text>
                                        </View>

                                        <View style={{ paddingHorizontal: 15 }}>
                                            <View style={{
                                                marginTop: 90,
                                            }}></View>
                                        </View>
                                    </ImageBackground>

                                    <View style={style.PageWrap}>
                                        <View style={style.partnerContentWrap}>
                                            <View style={{ flexDirection: 'row', justifyContent: "flex-end", marginBottom: 15 }}>
                                                <TouchableOpacity style={style.editMeetingWrap} onPress={(e) => {
                                                    setIsQrCodeLoaded(true);
                                                }}>
                                                    <Ionicons
                                                        style={{
                                                            height: 15,
                                                            width: 15,
                                                        }}
                                                        name={"qr-code-outline"} size={15} color={Variables.Black} />

                                                    <Text style={[style.editMeetingText]}>{Translation.getText("Scan the badge", translations, language)}</Text>
                                                </TouchableOpacity>
                                            </View>

                                            {
                                                contacts?.map((p: any, index: number) => {
                                                    var item: RegistrantViewModel = p;
                                                    return (
                                                        <TouchableOpacity key={`registrant-${index}`} onPress={(e) => {
                                                            setSelectContact(item);
                                                            setIsProfileLoaded(true);
                                                        }}>
                                                            <View style={[style.partnerWrap, { paddingVertical: 20, backgroundColor: loggedData?.event.PrimaryColorOpacity }]}>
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

                                                                {/* <View style={{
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
                                                                        name={"arrow-forward-outline"} size={25} color={loggedData?.event.PrimaryColor} />
                                                                </View> */}
                                                            </View>

                                                            <Text style={{
                                                                fontSize: Variables.SmallTextSize,
                                                                color: Variables.White,
                                                                backgroundColor: loggedData?.event.PrimaryColor,
                                                                borderTopLeftRadius: 2,
                                                                borderBottomLeftRadius: 15,
                                                                borderTopRightRadius: 10,
                                                                borderBottomRightRadius: 2,
                                                                paddingHorizontal: 20,
                                                                paddingVertical: 3,
                                                                position: "absolute",
                                                                top: 0,
                                                                right: 0

                                                            }}>{item.AccessPackage}</Text>
                                                        </TouchableOpacity>
                                                    )
                                                })
                                            }
                                        </View>
                                    </View>
                                    <Modal
                                        transparent={true} // Makes background transparent
                                        visible={isProfileLoaded}
                                        onRequestClose={() => setIsProfileLoaded(false)} // Close on back button (Android)
                                        animationType='slide'
                                        presentationStyle='pageSheet'
                                    >
                                        <View style={modalstyle.modalBackground}>
                                            <View style={modalstyle.modalContainer}>
                                                <View style={modalstyle.modelCloseWrap}>
                                                    <Text style={modalstyle.modelFilterHeading}>{Translation.getText("Contact Details", translations, language)}</Text>

                                                    <TouchableOpacity style={modalstyle.modelClose} onPress={(e) => {
                                                        setIsProfileLoaded(false)
                                                    }}>
                                                        <Ionicons
                                                            style={{
                                                                height: 25,
                                                                width: 25,
                                                            }}
                                                            name={"close-sharp"} size={25} color={Variables.Black} />
                                                    </TouchableOpacity>
                                                </View>
                                                <ScrollView style={{ flex: 1 }}>
                                                    <View style={{ marginBottom: 15 }}>
                                                        {
                                                            selectcontact?.FirstName && (
                                                                <View style={{ borderBottomWidth: 1, borderBottomColor: Variables.TextFieldColor, marginBottom: 20 }}>
                                                                    <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>{Translation.getText("Name", translations, language)}</Text>
                                                                    <Text style={style.PartnerDetailValue}>{selectcontact?.FirstName} {selectcontact.LastName}</Text>
                                                                </View>
                                                            )
                                                        }

                                                        {
                                                            selectcontact?.Company && (
                                                                <View style={{ borderBottomWidth: 1, borderBottomColor: Variables.TextFieldColor, marginBottom: 20 }}>
                                                                    <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>{Translation.getText("Organization", translations, language)}</Text>
                                                                    <Text style={style.PartnerDetailValue}>{selectcontact?.Company}</Text>
                                                                </View>
                                                            )
                                                        }

                                                        {
                                                            selectcontact?.JobTitle && (
                                                                <View style={{ borderBottomWidth: 1, borderBottomColor: Variables.TextFieldColor, marginBottom: 20 }}>
                                                                    <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>{Translation.getText("Job Title", translations, language)}</Text>
                                                                    <Text style={style.PartnerDetailValue}>{selectcontact?.JobTitle}</Text>
                                                                </View>
                                                            )
                                                        }

                                                        {
                                                            selectcontact?.Country && (
                                                                <View style={{ borderBottomWidth: 1, borderBottomColor: Variables.TextFieldColor, marginBottom: 20 }}>
                                                                    <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>{Translation.getText("Country", translations, language)}</Text>
                                                                    <Text style={style.PartnerDetailValue}>{selectcontact?.Country}</Text>
                                                                </View>
                                                            )
                                                        }

                                                        {
                                                            selectcontact?.BusinessNature && (
                                                                <View style={{ borderBottomWidth: 1, borderBottomColor: Variables.TextFieldColor, marginBottom: 20 }}>
                                                                    <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>{Translation.getText("Nature of your business", translations, language)}</Text>
                                                                    <Text style={style.PartnerDetailValue}>{selectcontact?.BusinessNature?.replaceAll(",", "\n")}</Text>
                                                                </View>
                                                            )
                                                        }

                                                        {
                                                            selectcontact?.InterestedIn && (
                                                                <View style={{ borderBottomWidth: 1, borderBottomColor: Variables.TextFieldColor, marginBottom: 20 }}>
                                                                    <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>{Translation.getText("Interested in", translations, language)}</Text>
                                                                    <Text style={style.PartnerDetailValue}>{selectcontact?.InterestedIn?.replaceAll(",", "\n")}</Text>
                                                                </View>
                                                            )
                                                        }

                                                        {
                                                            selectcontact?.AccessPackage && (
                                                                <View>
                                                                    <Text style={[style.PartnerDetailLabel, { color: loggedData?.event?.PrimaryColor }]}>{Translation.getText("Package", translations, language)}</Text>
                                                                    <Text style={[style.PartnerDetailValue, { marginBottom: 0 }]}>{selectcontact?.AccessPackage}</Text>
                                                                </View>
                                                            )
                                                        }
                                                    </View>
                                                </ScrollView>

                                                <View style={{ flexDirection: 'row', gap: 5, backgroundColor: Variables.White, paddingTop: 10, }}>
                                                    <TouchableOpacity
                                                        style={{ flex: 1, paddingRight: 5 }}
                                                        onPress={(e) => {
                                                            navigation.navigate("ChatMessage", { id: selectcontact?.RegisterFormID.toString() });
                                                        }}
                                                    >
                                                        <Text style={{
                                                            textAlign: "center",
                                                            backgroundColor: loggedData?.event?.PrimaryColor,
                                                            color: "white",
                                                            borderRadius: 25,
                                                            paddingVertical: 5,
                                                        }}
                                                        >{Translation.getText("Chat", translations, language)}</Text>
                                                    </TouchableOpacity>

                                                    <TouchableOpacity
                                                        style={{ flex: 1, paddingRight: 5 }}
                                                        onPress={(e) => {
                                                            navigation.navigate("AttendeesDetail", { id: selectcontact?.RegisterFormID.toString() })
                                                        }}
                                                    >
                                                        <Text style={{
                                                            textAlign: "center",
                                                            backgroundColor: loggedData?.event?.PrimaryColor,
                                                            color: "white",
                                                            borderRadius: 25,
                                                            paddingVertical: 5,
                                                        }}
                                                        >{Translation.getText("Profile", translations, language)}</Text>
                                                    </TouchableOpacity>

                                                    <TouchableOpacity
                                                        style={{ flex: 1, paddingLeft: 5 }}
                                                        onPress={(e) => {
                                                            Alert.alert(
                                                                `${Translation.getText("Delete Contact", translations, language)}!`,
                                                                Translation.getText("Are you sure you want to delete this contact?", translations, language),
                                                                [
                                                                    {
                                                                        text: Translation.getText("Yes", translations, language), onPress: () => {
                                                                            DeleteContact(selectcontact?.RegisterFormID.toString()),
                                                                                setIsProfileLoaded(false),
                                                                                setSelectContact(new RegistrantViewModel())
                                                                        },
                                                                        style: 'destructive'
                                                                    },
                                                                    {
                                                                        text: Translation.getText("No", translations, language), onPress: () => {

                                                                        },
                                                                        style: 'cancel'
                                                                    },
                                                                ],
                                                                { cancelable: false }
                                                            );
                                                        }}
                                                    >
                                                        <Text style={{
                                                            textAlign: "center",
                                                            backgroundColor: Variables.DangerColor,
                                                            color: "white",
                                                            borderRadius: 25,
                                                            paddingVertical: 5,
                                                        }}>{Translation.getText("Delete", translations, language)}</Text>
                                                    </TouchableOpacity>
                                                </View>
                                            </View>
                                        </View>
                                    </Modal>


                                </View>
                            </ScrollView>
                            <FooterComponent activeTab={"Home"} translations={translations} language={language} />
                        </View>
                    )
                )
            }

        </>
    )
}