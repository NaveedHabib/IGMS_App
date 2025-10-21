import { useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Alert, Button, Dimensions, Image, Linking, Modal, PermissionsAndroid, Platform, Pressable, ScrollView, Text, TouchableOpacity, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import React, { useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import HeaderComponent from "../../components/HeaderComponent";
import axios from "axios";
import Globals from "../../../modules/Globals";
import style from "../../assets/styles/partners";
import LoaderComponent from "../../components/LoaderComponent";
import ActiveEventModel, { EventItemModel } from "../../../sysmodels/activeEventModel";
import { Camera, useCameraDevice, useCameraDevices, useCameraPermission, useCodeScanner } from "react-native-vision-camera";
import { RegistrantViewModel } from "../../../sysmodels/AttendeesModel";
import { BoxImage, RoundImage } from "../../components/ImageComponent";
import Variables from "../../../modules/Variables";
import modalstyle from "../../assets/styles/modal";
import { check, openSettings, PERMISSIONS, request, RESULTS } from "react-native-permissions";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Contacts'>;

export default function Contacts() {

    const navigation = useNavigation<NavigationProp>();

    const [uniqueId, setUniqueId] = useState("");

    const [userId, setUserId] = useState("");

    const [ActiveEvent, setActiveEvent] = useState<ActiveEventModel>();

    const [isQrCodeLoaded, setIsQrCodeLoaded] = useState(false);
    const [isLoaded, setIsLoaded] = useState(false);

    const previousRoute = { name: "Dashboard", params: {} };

    const [contacts, setContacts] = useState<Array<RegistrantViewModel>>();
    const [selectcontact, setSelectContact] = useState<RegistrantViewModel>();
    const [isProfileLoaded, setIsProfileLoaded] = useState(false);

    const [hasPermission, setHasPermission] = useState(false);
    const [scannedData, setScannedData] = useState<string | null>(null);
    const device = useCameraDevice('back');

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
        if (Platform.OS == "android") {
            requestCameraPermission();
        }
        else {
            requestCameraPermissionIOS();
        }

    }, []);

    async function requestCameraPermission() {
        
        try {
            const granted = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.CAMERA,
                {
                    title: "Camera Permission",
                    message: "App needs camera access to scan QR codes",
                    buttonNeutral: "Ask Me Later",
                    buttonNegative: "Cancel",
                    buttonPositive: "OK"
                }
            );

            if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                setHasPermission(true);

            } else if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
                Alert.alert(
                    "Permission Required",
                    "Camera access was permanently denied. Please enable it in app settings.",
                    [
                        { text: "Cancel", style: "cancel" },
                        { text: "Open Settings", onPress: () => Linking.openSettings() }
                    ]
                );
            } else {
                console.log("❌ Camera permission denied");
            }
        } catch (err) {
            console.warn(err);
        }
    }

 async function requestCameraPermissionIOS() {
    
  const permission = PERMISSIONS.IOS.CAMERA;
  // First check existing status
  const currentStatus = await check(permission);
  
  if (currentStatus === RESULTS.GRANTED) {
    setHasPermission(true);
    return;
  }

  if (currentStatus === RESULTS.BLOCKED) {
    Alert.alert(
      'Permission Required',
      'Camera access was blocked. Please enable it in Settings.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Settings', onPress: () => openSettings() },
      ]
    );
    return;
  }

  // Request permission if not granted yet
  const result = await request(permission);

  switch (result) {
    case RESULTS.GRANTED:
      setHasPermission(true);
      break;
    case RESULTS.BLOCKED:
      Alert.alert(
        'Permission Required',
        'Camera access was blocked. Please enable it in Settings.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => openSettings() },
        ]
      );
      break;
    default:
      console.log('Camera permission denied or not determined:', result);
      break;
  }
}

    useEffect(() => {
        if (userId) {
            getContacts();
        }
    }, [userId]);

    function getContacts() {
        axios.get(`${Globals.API_URL}Registration/GetContacts?user_id=${userId}`).then((r: any) => {
            const response: Array<RegistrantViewModel> = r.data;
            setContacts(response);
            setIsLoaded(true);
        });
    }

    function DeleteContact(id: any) {
        axios.get(`${Globals.API_URL}Registration/DeleteBusinessContacts?user_id=${userId}&eventId=${ActiveEvent?.EventId}&contact_id=${id}`).then((r: any) => {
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

                    axios.get(`${Globals.API_URL}Registration/CreateBusinessContacts?user_id=${userId}&eventId=${ActiveEvent?.EventId}&contact_id=${data}`).then((r: any) => {
                        const response: string = r.data;

                        Alert.alert(
                            'QR code scanned successfully.',
                            response,
                            [
                                {
                                    text: 'OK', onPress: () => {
                                        setScannedData(null),
                                            setIsQrCodeLoaded(false),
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
                                    padding: 10,
                                    alignItems: "center",
                                }}>
                                <Text style={{ color: 'white' }}>Close Scanner</Text>
                            </TouchableOpacity>
                        </>
                    ) : (
                        !hasPermission ? (
                            <View style={style.PageWrap}>

                                <HeaderComponent heading={"Business Contacts"} previousRoute={previousRoute} primaryColor={ActiveEvent?.PrimaryColor} />
                                <View style={{ marginTop: 50, flex: 1 }}>
                                    <ScrollView>
                                        <View style={{ padding: 15 }}>
                                            <Text>No camera permission</Text>
                                        </View>
                                    </ScrollView>

                                </View>
                            </View>

                        ) : "Loading camera..."
                    )
                ) : (
                    <View style={style.PageWrap}>

                        <HeaderComponent heading={"Business Contacts"} previousRoute={previousRoute} primaryColor={ActiveEvent?.PrimaryColor} />
                        <View style={{ marginTop: 50, flex: 1 }}>
                            <ScrollView>

                                <View style={{ flexDirection: 'row', justifyContent: "flex-end", padding: 15 }}>
                                    <TouchableOpacity onPress={(e) => {
                                        setIsQrCodeLoaded(true);
                                    }}>
                                        <Text style={{
                                            backgroundColor: ActiveEvent?.PrimaryColor,
                                            color: "white",
                                            paddingHorizontal: 15,
                                            paddingVertical: 5,
                                            borderRadius: 8,
                                            alignItems: "center"
                                        }}>Scan the badge</Text>
                                    </TouchableOpacity>
                                </View>

                                <View style={style.partnerContentWrap}>
                                    {
                                        contacts?.map((p: any, index: number) => {
                                            var item: RegistrantViewModel = p;
                                            return (
                                                <TouchableOpacity key={`attendee-${index}`} onPress={() => { setSelectContact(item), setIsProfileLoaded(true) }
                                                }>
                                                    <View style={[style.partnerWrap, { backgroundColor: ActiveEvent?.PrimaryColorOpacity }]}>
                                                        {
                                                            BoxImage(item.ProfilePicture, `${item.FirstName} ${item.LastName}`)
                                                        }
                                                        <View style={style.partnerContent}>
                                                            <Text style={style.partnerContentName}>{item.FirstName} {item.LastName}</Text>
                                                            <Text style={style.partnerContentSubName}>{item.JobTitle}</Text>
                                                            <Text style={style.partnerContentSubName}>{item.Company}</Text>
                                                        </View>
                                                        <Text style={style.partnerContentLabel}>{item.AccessPackage}</Text>
                                                    </View>
                                                </TouchableOpacity>
                                            )
                                        })
                                    }
                                </View>

                            </ScrollView>
                        </View>
                        <Modal
                            animationType="fade" // Options: "slide", "fade", "none"
                            transparent={true} // Makes background transparent
                            visible={isProfileLoaded}
                            onRequestClose={() => setIsProfileLoaded(false)} // Close on back button (Android)
                        >
                            <View style={modalstyle.modalBackground}>
                                <View style={modalstyle.modalContainer}>
                                    <TouchableOpacity
                                        onPress={() => {
                                            setIsProfileLoaded(false),
                                                setSelectContact(new RegistrantViewModel())
                                        }
                                        }
                                        style={modalstyle.close}
                                    >
                                        <Text style={{ fontSize: 12, fontWeight: "bold" }}>✕</Text>
                                    </TouchableOpacity>
                                    <View style={style.agendaFilterWrap}>
                                        <ScrollView
                                            nestedScrollEnabled={true}
                                            style={{ height: 300, marginBottom: 10 }}
                                            keyboardShouldPersistTaps="handled"
                                        >

                                            <View style={[style.PartnerDetailContentWrap]}>

                                                <View>
                                                    <Text style={[style.PartnerDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Name</Text>
                                                    <Text style={style.PartnerDetailValue}>{selectcontact?.FirstName} {selectcontact?.LastName}</Text>
                                                </View>
                                                {
                                                    selectcontact?.Company && (
                                                        <View>
                                                            <Text style={[style.PartnerDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Organization</Text>
                                                            <Text style={style.PartnerDetailValue}>{selectcontact?.Company}</Text>
                                                        </View>
                                                    )
                                                }

                                                {
                                                    selectcontact?.JobTitle && (
                                                        <View>
                                                            <Text style={[style.PartnerDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Job Title</Text>
                                                            <Text style={style.PartnerDetailValue}>{selectcontact?.JobTitle}</Text>
                                                        </View>
                                                    )
                                                }

                                                {
                                                    selectcontact?.Country && (
                                                        <View>
                                                            <Text style={[style.PartnerDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Country</Text>
                                                            <Text style={style.PartnerDetailValue}>{selectcontact?.Country}</Text>
                                                        </View>
                                                    )
                                                }

                                                {
                                                    selectcontact?.MyProfile && (
                                                        <View>
                                                            <Text style={[style.PartnerDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Nature of your business</Text>
                                                            <Text style={style.PartnerDetailValue}>{selectcontact?.MyProfile}</Text>
                                                        </View>
                                                    )
                                                }

                                                {
                                                    selectcontact?.MyInterest && (
                                                        <View>
                                                            <Text style={[style.PartnerDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Interested in</Text>
                                                            <Text style={style.PartnerDetailValue}>{selectcontact?.MyInterest}</Text>
                                                        </View>
                                                    )
                                                }

                                                {
                                                    selectcontact?.Linkedin && (
                                                        <View>
                                                            <Text style={[style.PartnerDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Linkedin</Text>
                                                            <TouchableOpacity onPress={() => {
                                                                Linking.openURL(selectcontact.Linkedin)
                                                            }}>
                                                                <Text style={style.PartnerDetailValue}>Click to open profile</Text>
                                                            </TouchableOpacity>
                                                        </View>
                                                    )
                                                }

                                                {
                                                    selectcontact?.AccessPackage && (
                                                        <View>
                                                            <Text style={[style.PartnerDetailLabel, { color: ActiveEvent?.PrimaryColor }]}>Package</Text>
                                                            <Text style={style.PartnerDetailValue}>{selectcontact?.AccessPackage}</Text>
                                                        </View>
                                                    )
                                                }

                                            </View>
                                        </ScrollView>

                                        <View style={{ flexDirection: 'row', alignItems: "flex-start" }}>
                                            <TouchableOpacity
                                                style={{ width: "50%", paddingRight: 5 }}
                                                onPress={(e) => {
                                                    navigation.replace("AttendeesDetail", { id: selectcontact?.RegisterFormID.toString() })
                                                }}
                                            >
                                                <Text style={{
                                                    textAlign: "center",
                                                    backgroundColor: ActiveEvent?.PrimaryColor,
                                                    color: "white",
                                                    borderRadius: 8,
                                                    paddingVertical: 5,
                                                }}
                                                >Visit Profile</Text>
                                            </TouchableOpacity>

                                            <TouchableOpacity
                                                style={{ width: "50%", paddingLeft: 5 }}
                                                onPress={(e) => {
                                                    Alert.alert(
                                                        'Delete Contact!',
                                                        'Are you sure you want to delete this contact?',
                                                        [
                                                            {
                                                                text: 'Yes', onPress: () => {
                                                                    DeleteContact(selectcontact?.RegisterFormID.toString()),
                                                                        setIsProfileLoaded(false),
                                                                        setSelectContact(new RegistrantViewModel())
                                                                },
                                                                style: 'destructive'
                                                            },
                                                            {
                                                                text: 'No', onPress: () => {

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
                                                    borderRadius: 8,
                                                    paddingVertical: 5,
                                                }}>Delete Contact</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                </View>
                            </View>
                        </Modal>

                        <FooterComponent userId={userId} activeEvent={ActiveEvent} />

                        {
                            !isLoaded && (
                                <LoaderComponent />
                            )
                        }
                    </View>
                )
            }

        </>
    )
}