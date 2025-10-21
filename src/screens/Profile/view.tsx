import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, Image, Modal, ScrollView, Text, TouchableOpacity, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import style from "../../assets/styles/profile";
import { useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import HeaderComponent from "../../components/HeaderComponent";
import axios from "axios";
import Globals from "../../../modules/Globals";
import Registrant from "../../../sysmodels/Registrant";
import LoaderComponent from "../../components/LoaderComponent";
import ActiveEventModel from "../../../sysmodels/activeEventModel";

type NavigationProp = StackNavigationProp<RootStackParamList, 'ProfileView'>;

export default function ProfileView() {

    const navigation = useNavigation<NavigationProp>();

    const [userId, setUserId] = useState("");

    const [profile, setProfile] = useState<Registrant>();

    const [isLoaded, setIsLoaded] = useState(false);

    const [uniqueId, setUniqueId] = useState("");

    const [ActiveEvent, setActiveEvent] = useState<ActiveEventModel>();

    const previousRoute = { name: "Profile", params: {} };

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
        if (userId) {
            axios.get(`${Globals.API_URL}registration/profile?userid=${userId}`).then((r: any) => {
                const response: any = r.data;
                if (response.status.code == 200) {
                    var data: Registrant = response.data;
                    setProfile(data);
                    setIsLoaded(true);
                }
            })
        }
    }, [userId]);

    return (
        <View style={style.ProfileWrap}>
            <HeaderComponent heading={"Profile"} previousRoute={previousRoute} primaryColor={ActiveEvent?.PrimaryColor} />

            <View style={{ marginTop: 50, flex: 1 }}>

                <ScrollView>

                    <View style={style.FormGroup}>

                        <Text style={style.FormLabel}>Full Name</Text>
                        <Text style={style.FormValue}>{profile?.FirstName} {profile?.LastName}</Text>

                    </View>

                    <View style={style.FormGroup}>

                        <Text style={style.FormLabel}>Organization Name</Text>
                        <Text style={style.FormValue}>{profile?.Company}</Text>

                    </View>

                    <View style={style.FormGroup}>

                        <Text style={style.FormLabel}>Job Title</Text>
                        <Text style={style.FormValue}>{profile?.JobTitle}</Text>

                    </View>

                    <View style={style.FormGroup}>

                        <Text style={style.FormLabel}>Email Address</Text>
                        <Text style={style.FormValue}>{profile?.Email}</Text>

                    </View>

                    <View style={style.FormGroup}>

                        <Text style={style.FormLabel}>Mobile Phone</Text>
                        <Text style={style.FormValue}>{profile?.MobileNumber}</Text>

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