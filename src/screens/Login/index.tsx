import { Button, Text, View, TouchableOpacity, Image, TextInput, Alert, Linking, Platform, KeyboardAvoidingView, TouchableWithoutFeedback, Keyboard } from "react-native";
import styles from "../../assets/styles/login";
import React, { useEffect, useState } from "react";
import axios from "axios";
import Globals from "../../../modules/Globals";
import { useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../AppNavigator";
import Helpers from "../../../modules/Helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import LoaderComponent from "../../components/LoaderComponent";
import { PermissionsAndroid } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import Variables from "../../../modules/Variables";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import HeaderComponent from "../../components/HeaderComponent";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Login'>;

export default function Login() {
    const navigation = useNavigation<NavigationProp>();

    const [email, setEmail] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const [ActiveEvent, setActiveEvent] = useState<ActiveEventModel>();
    const [isLoaded, setIsLoaded] = useState(false);

    const route = useRoute();
    const { uniqueId } = route.params as { uniqueId: string };

    const previousRoute = { name: "Events", params: {} };

    useEffect(() => {
        if (AsyncStorage) {
            const checkLoggedIn = async () => {
                const loggedData = await Helpers.GetLoggedData(); // Await the async function
                if (loggedData) {
                    navigation.replace("Dashboard"); // Navigate if data exists
                }
            };
            checkLoggedIn();
        }
    }, [AsyncStorage]);

    useEffect(() => {
        if (uniqueId) {
            axios.get(`${Globals.API_URL}Generic/Events?name=${Globals.App_Name}`).then((r: any) => {
                const response: Array<ActiveEventModel> = r.data;

                var find = response.find(f => f.UniqueId == uniqueId);
                if (find) {
                    setActiveEvent(find);
                    setIsLoaded(true);
                }
                else {
                    navigation.replace("Events");
                }

            })
        }
        else {
            navigation.replace("Events");
        }

    }, [uniqueId]);

    function submitForm() {
        setIsLoaded(false);
        setErrorMessage("");
        if (email) {
            axios.get(`${Globals.API_URL}Auth/GenerateOTP?eventid=${ActiveEvent?.EventId}&email=${email}`).then((r: any) => {
                const response: any = r.data;
                if (response.status.code == 200) {
                    if (response.data.otp) {
                        navigation.replace('OTPVerfication', { code: response.data.otp, email, userid: response.data.userid, uniqueId: uniqueId });
                    }
                }
                else {
                    setErrorMessage(response.status.message);
                    setIsLoaded(true);

                }
            })
                .catch((err) => {
                    setErrorMessage('API Server Error.');
                    setIsLoaded(true);

                });
        }
        else {
            setErrorMessage("Please enter your registered email.");
            setIsLoaded(true);

        }
    }

    return (
        <>
            <View style={{ flex: 1 }}>

                <HeaderComponent heading={"Active Events"} previousRoute={previousRoute} primaryColor={ActiveEvent?.PrimaryColor} />

               <View style={{ marginTop: 50, flex: 1 }}>
                    {
                        ActiveEvent?.Logo && (
                            <Image
                                source={{ uri: ActiveEvent.Logo }}
                                style={styles.logo} />
                        )
                    }

                    <Text style={[styles.date, { color: ActiveEvent?.PrimaryColor }]}>{ActiveEvent?.Time}</Text>
                    <Text style={[styles.venue, { color: ActiveEvent?.PrimaryColor }]}>{ActiveEvent?.Location}</Text>
                </View>
                {
                    ActiveEvent?.Pattern && (
                        <Image
                            source={{ uri: ActiveEvent.Pattern }}
                            style={styles.pattern} />
                    )
                }

                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    style={{ flex: 1 }}
                >
                    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                        <View style={{ flex: 1 }}>
                            <View style={styles.loginFormWrapper}>
                                <Text style={styles.loginFormLabel}>Login with registered email</Text>
                                <TextInput
                                    value={email}
                                    onChangeText={setEmail}
                                    style={styles.loginFormInput}
                                    keyboardType="email-address"
                                    placeholder="Email address"
                                    autoCapitalize="none"
                                    placeholderTextColor="#888"
                                />
                                {errorMessage && (
                                    <>
                                        <Text id="email-error" style={styles.loginFormError}>{errorMessage}</Text>
                                        {
                                            ActiveEvent?.RegistrationLink && (
                                                <TouchableOpacity
                                                    onPress={(e) => {
                                                        Linking.openURL(ActiveEvent.RegistrationLink)
                                                    }}
                                                ><Text style={{ color: Variables.Blue }}>Click here to register.</Text>
                                                </TouchableOpacity>
                                            )
                                        }

                                    </>
                                )}
                                <TouchableOpacity onPress={() => { submitForm() }}>
                                    <Text style={[styles.loginFormSubmit, { backgroundColor: ActiveEvent?.PrimaryColor }]}>Continue</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </TouchableWithoutFeedback>
                </KeyboardAvoidingView>
                {
                    !isLoaded && (
                        <LoaderComponent />
                    )
                }
            </View>
        </>

    )
}