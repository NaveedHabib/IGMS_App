import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, Image, Modal, Platform, ScrollView, Text, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import style from "../../assets/styles/profile";
import modalstyle from "../../assets/styles/modal";
import { useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import HeaderComponent from "../../components/HeaderComponent";
import axios from "axios";
import Globals from "../../../modules/Globals";
import Registrant from "../../../sysmodels/Registrant";
import LoaderComponent from "../../components/LoaderComponent";
import React from "react";
import { RoundImage } from "../../components/ImageComponent";
import ActiveEventModel from "../../../sysmodels/activeEventModel";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Profile'>;

export default function Profile() {

    const navigation = useNavigation<NavigationProp>();

    const [userId, setUserId] = useState("");

    const [profile, setProfile] = useState<Registrant>();

    const [modalVisible, setModalVisible] = useState(false);

    const [isLoaded, setIsLoaded] = useState(false);

    const [uniqueId, setUniqueId] = useState("");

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
        if (!userId) return; // only run if eventId is set
        axios.get(`${Globals.API_URL}registration/profile?userid=${userId}`).then((r: any) => {
            const response: any = r.data;
            if (response.status.code == 200) {
                var data: Registrant = response.data;
                setProfile(data);
                setIsLoaded(true);
            }
        })
    }, [userId]);

    function SignOut() {
        // Remove the previous stored data

        axios.post(`${Globals.API_URL}Notification/UpdateUserToken`, {
            Token: "",
            RegisterFormId: userId,
            OS: Platform.OS
        }).catch(error => console.log("FCM Token Update Error:", error));

        AsyncStorage.removeItem(Globals.COOKIE_ID);

        navigation.reset({
            index: 0,
            routes: [
                { name: "Login", params: { uniqueId: uniqueId } }
            ],
        });

    }

    return (
        <View style={style.ProfileWrap}>
            <HeaderComponent heading={"Profile"} previousRoute={previousRoute} primaryColor={ActiveEvent?.PrimaryColor} />

            <View style={{ marginTop: 50 }}>
                <ScrollView>

                    <View style={style.ProfileContentWrap}>

                        {
                            RoundImage(profile?.ProfilePicture, `${profile?.FirstName} ${profile?.LastName}`)
                        }

                        <Text style={style.profileHeading}>{profile?.FirstName} {profile?.LastName}</Text>
                        <Text style={style.profileSubHeading}>{profile?.JobTitle}</Text>


                        <View style={style.profileTabRow}>

                            <TouchableOpacity style={style.profileTabItem} onPress={(e) => { navigation.navigate("ProfileView") }}>
                                <View style={[style.profileTabItemWrap]}>
                                    <Image style={style.profileTabIcon} source={require("../../assets/imgs/icons/profile.png")} />
                                </View>
                                <Text style={style.profileTabText}>View profile</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={style.profileTabItem} onPress={() => setModalVisible(true)}>
                                <View style={style.profileQrTabItemWrap}>
                                    <Image style={style.profileTabIcon} source={require("../../assets/imgs/icons/qr-code.png")} />
                                </View>
                                <Text style={style.profileTabText}>Badge QR Code</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={style.profileTabItem} onPress={(e) => {
                                SignOut();
                            }}>
                                <View style={style.profileTabItemWrapRed}>
                                    <Image style={style.profileTabIcon} source={require("../../assets/imgs/icons/sign-out-dark.png")} />
                                </View>
                                <Text style={style.profileTabText}>Sign out</Text>
                            </TouchableOpacity>

                        </View>

                    </View>

                </ScrollView>
            </View>

            <View style={modalstyle.container}>
                {/* Popup Modal */}
                <Modal
                    animationType="fade" // Options: "slide", "fade", "none"
                    transparent={true} // Makes background transparent
                    visible={modalVisible}
                    onRequestClose={() => setModalVisible(false)} // Close on back button (Android)
                >
                    <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
                        <View style={modalstyle.modalBackground}>
                            <View style={[modalstyle.modalContainer, { height: "auto" }]}>
                                <Text style={{ fontWeight: 600, fontSize: 18, textAlign: "center" }}>Present this QR to print your badge</Text>

                                {profile?.QrCode && (
                                    <Image
                                        source={{ uri: profile.QrCode }}
                                        style={{ width: 300, height: 300 }}
                                    />
                                )}

                                {/* Close Button */}
                                <TouchableOpacity
                                    style={modalstyle.closeButton}
                                    onPress={() => setModalVisible(false)}
                                >
                                    <Text style={modalstyle.closeButtonText}>Close</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </TouchableWithoutFeedback>
                </Modal>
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