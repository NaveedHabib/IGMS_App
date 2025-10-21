import { Button, Text, View, TouchableOpacity, Image, TextInput, SafeAreaView, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard } from "react-native";
import styles from "../../assets/styles/otp";
import React, { useEffect, useState } from "react";
import axios from "axios";
import Globals from "../../../modules/Globals";
import { useNavigation, useRoute } from "@react-navigation/native";
import { RootStackParamList } from "../AppNavigator";
import { StackNavigationProp } from "@react-navigation/stack";
import AsyncStorage from '@react-native-async-storage/async-storage';
import Helpers from "../../../modules/Helpers";
import LoaderComponent from "../../components/LoaderComponent";
import messaging from '@react-native-firebase/messaging';
import HeaderComponent from "../../components/HeaderComponent";
import ActiveEventModel from "../../../sysmodels/activeEventModel";


type NavigationProp = StackNavigationProp<RootStackParamList, 'OTPVerfication'>;

export default function OTPVerfication() {
    const navigation = useNavigation<NavigationProp>();

    const [isLoaded, setIsLoaded] = useState(false);

    const route = useRoute();
    const { code, email, userid, uniqueId } = route.params as { code: string, email: string, userid: string, uniqueId: string };

    const [ActiveEvent, setActiveEvent] = useState<ActiveEventModel>();

    const [inputCode, setInputCode] = useState("");

    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const previousRoute = { name: "Login", params: { uniqueId: uniqueId} };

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

    function ResendOTP() {
        setIsLoaded(false);

        setErrorMessage("");
        setSuccessMessage("");

        axios.get(`${Globals.API_URL}Auth/ResendOTP?code=${code}&id=${userid}`).then((r: any) => {
            const response: any = r.data;
            if (response.status.code == 200) {
                setSuccessMessage(response.status.message);
                setIsLoaded(true);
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

    async function submitCode() {
        setIsLoaded(false);
        setErrorMessage("");
        setSuccessMessage("");
        if (inputCode) {
            if (inputCode == code) {
                // FCM Get User Token and store in Db Starts
                var token = await getToken();

                if (token) {
                    await axios.post(`${Globals.API_URL}Notification/UpdateUserToken`, {
                        Token: token,
                        RegisterFormId: userid,
                        OS: Platform.OS
                    }).catch(error => console.log("FCM Token Update Error:", error));
                }

                // FCM Get User Token and store in Db Ends

                const loggedInAccount = {
                    id: userid,
                    email: email,
                    eventId: ActiveEvent?.EventId,
                    uniqueId: uniqueId,
                };

                // Remove the previous stored data
                AsyncStorage.removeItem(Globals.COOKIE_ID);

                // Store the new data
                AsyncStorage.setItem(Globals.COOKIE_ID, JSON.stringify(loggedInAccount))
                    .then(() => {
                        navigation.replace("Dashboard");
                    })
                    .catch((error) => {
                        setIsLoaded(true);
                        setErrorMessage("Error saving logged-in data.");
                    });
            }
            else {
                setIsLoaded(true);
                setErrorMessage("OTP code is not correct.");
            }

        }
        else {
            setIsLoaded(true);
            setErrorMessage("Please enter OTP code.");
        }
    }

    // FCM User Token
    const getToken = async () => {
        try {
            const token = await messaging().getToken();
            return token;
        } catch (error) {
            console.log("FCM Token Error:", error);
            return null; // Return null instead of blocking execution
        }
    }

    return (
        <>
            <View style={styles.PageWrap}>

            <HeaderComponent heading={"Email Confirmation"} previousRoute={previousRoute} primaryColor={ActiveEvent?.PrimaryColor} />

                <View style={[styles.container,{marginTop: 50, flex: 1}]}>

                    <Text style={styles.description}>Please, enter the OTP code that was sent to <Text style={styles.emailLink}>{email}</Text></Text>

                    <TextInput
                        value={inputCode}
                        onChangeText={setInputCode}
                        style={styles.inputField}
                        placeholder="Code"
                        placeholderTextColor="#888"
                    />
                    {
                        errorMessage && (
                            <Text id="email-error" style={styles.FormError}>{errorMessage}</Text>
                        )
                    }

                    <Text style={styles.forgetCode}>Do not receive OTP code?</Text>

                    <TouchableOpacity onPress={(e) => {
                        ResendOTP();
                    }}>
                        <Text style={[styles.resendButton,{backgroundColor: ActiveEvent?.PrimaryColorOpacity, color: ActiveEvent?.PrimaryColor}]}>Resend OTP</Text>
                    </TouchableOpacity>

                    {
                        successMessage && (
                            <Text id="resend-success" style={styles.FormSuccess}>{successMessage}</Text>
                        )
                    }

                </View>

                <TouchableOpacity style={styles.resendButtonSubmit} onPress={(e) => {
                    submitCode()
                }}>
                    <Text style={[styles.resendButtonSubmitText, {backgroundColor: ActiveEvent?.PrimaryColor}]}>Continue</Text>
                </TouchableOpacity>

                {
                    !isLoaded && (
                        <LoaderComponent />
                    )
                }
            </View>
        </>

    )
}