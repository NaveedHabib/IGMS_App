import { Button, Text, View, TouchableOpacity, Image, TextInput, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard, StatusBar, ImageBackground, ActivityIndicator } from "react-native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import styles from "../../assets/styles/login";
import Globals from "../../../modules/Globals";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { RootStackParamList } from "../AppNavigator";
import { StackNavigationProp } from "@react-navigation/stack";
import AsyncStorage from '@react-native-async-storage/async-storage';
import Helpers from "../../../modules/Helpers";
import messaging from '@react-native-firebase/messaging';
import HeaderComponent from "../../components/HeaderComponent";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import SplashContentComponent from "../../components/SplashContentComponent";
import Variables from "../../../modules/Variables";
import { RegistrantViewModel } from "../../../sysmodels/AttendeesModel";
import { useDispatch } from "react-redux";
import Notifications from "../../../modules/Notifications";
import { SafeAreaView } from "react-native-safe-area-context";

type NavigationProp = StackNavigationProp<RootStackParamList, 'OTPVerfication'>;

export default function OTPVerfication() {
    const navigation = useNavigation<NavigationProp>();

    const dispatch = useDispatch();


    const [loading, setLoading] = useState(false);

    const [resendOTP, setResendOTP] = useState(false);

    const route = useRoute();
    const { code, email, userid, userdata, event } = route.params as { code: string, email: string, userid: string, userdata: RegistrantViewModel, event: ActiveEventModel };

    const [otp, setOtp] = useState(["", "", "", "", ""]);
    const inputs = useRef<TextInput[]>([]);

    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    useFocusEffect(
        useCallback(() => {
            const checkLoggedIn = async () => {
                const loggedData = await Helpers.GetLoggedData();

                if (loggedData) {
                    navigation.reset({
                        index: 0,
                        routes: [
                            { name: "Dashboard" }
                        ],
                    });
                }
            };

            checkLoggedIn();
        }, [])
    );

     const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
    
        useEffect(() => {
            const showSubscription = Keyboard.addListener('keyboardDidShow', () => {
                setIsKeyboardOpen(true);
            });
            const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
                setIsKeyboardOpen(false);
            });
    
            return () => {
                showSubscription.remove();
                hideSubscription.remove();
            };
        }, []);

    function ResendOTP() {
        setErrorMessage("");
        setSuccessMessage("");

        axios.get(`${Globals.API_URL}Auth/ResendOTP?code=${code}&id=${userid}`).then((r: any) => {
            const response: any = r.data;
            if (response.status.code == 200) {
                setOtp(["", "", "", "", ""]);
                inputs.current[0].focus();
                setSuccessMessage(response.status.message);
                setResendOTP(false);
            }
            else {
                setErrorMessage(response.status.message);
                setResendOTP(true);
            }
        })
            .catch((err) => {
                setErrorMessage('API Server Error.');
                setResendOTP(true);
            });
    }

    async function submitCode() {
        setErrorMessage("");
        setSuccessMessage("");
        setLoading(true);

        const inputCode = otp.join("");
        if (inputCode) {
            if (inputCode == code) {

                await Notifications.unseenNotificationCount(userid, dispatch);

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
                    event: event,
                    userdata: userdata
                };

                // Remove the previous stored data
                AsyncStorage.removeItem(Globals.COOKIE_ID);

                // Store the new data
                AsyncStorage.setItem(Globals.COOKIE_ID, JSON.stringify(loggedInAccount))
                    .then(() => {
                        setLoading(false);
                        // navigation.replace("Dashboard");
                        navigation.reset({
                            index: 0,
                            routes: [
                                { name: "Dashboard" }
                            ],
                        });
                    })
                    .catch((error) => {
                        setLoading(false);
                        setErrorMessage("Error saving logged-in data.");
                    });
            }
            else {
                setLoading(false);
                setErrorMessage("OTP code is not correct.");
                setResendOTP(true);
            }

        }
        else {
            setLoading(false);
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

    const handleChange = (text: string, index: number) => {
        if (/^\d$/.test(text) || text === "") {
            const newOtp = [...otp];
            newOtp[index] = text;
            setOtp(newOtp);

            // Move to next input
            if (text && index < otp.length - 1) {
                inputs.current[index + 1].focus();
            }

            // Move to previous input if empty
            if (!text && index > 0) {
                inputs.current[index - 1].focus();
            }
        }
    };

    return (
        <>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
            <View style={{ flex: 1 }}>
                {/* <HeaderComponent heading={""} /> */}

                {
                    event.Background && (
                        <ImageBackground
                            source={{ uri: event.Background }}
                            style={{ flex: 1 }}
                            resizeMode="cover"
                        >

                            {/* <SplashContentComponent event={event} /> */}

                         

                              <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : isKeyboardOpen? "padding": undefined} style={{ flex: 1 }}>
                                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>

                                    <View style={[{ flex: 1 }]}>

                                        <SplashContentComponent event={event} />

                                        <SafeAreaView edges={['bottom']} style={styles.loginFormWrapper}>
                                           <Text style={[styles.loginFormLabel, { marginBottom: 5 }]}>Enter the code sent to your email</Text>
                                            <Text style={{ color: Variables.Gray, textAlign: "center", fontSize: Variables.SecondaryTextSize, marginBottom: 20 }}>{email}</Text>
                                            <View style={{ marginBottom: 20 }}>
                                                {/* OTP Boxes */}
                                                <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 20 }}>
                                                    {otp.map((digit, index) => (
                                                        <TextInput
                                                            key={index}
                                                            ref={(ref) => (inputs.current[index] = ref!)}
                                                            value={digit}
                                                            onChangeText={(text) => handleChange(text, index)}
                                                            style={{
                                                                width: 50,
                                                                height: 55,
                                                                borderWidth: 1,
                                                                color: Variables.BlackOpacity,
                                                                borderColor: Variables.TextFieldColor,
                                                                textAlign: "center",
                                                                fontSize: Variables.BigTextSize,
                                                                borderRadius: 8,
                                                            }}
                                                            keyboardType="number-pad"
                                                            maxLength={1}
                                                            placeholderTextColor={Variables.PlaceHolderColor}
                                                        />
                                                    ))}
                                                </View>
                                                {
                                                    errorMessage && (
                                                        <Text style={styles.loginFormError}>{errorMessage}</Text>
                                                    )
                                                }
                                                {
                                                    successMessage && (
                                                        <Text style={styles.loginFormSuccess}>{successMessage}</Text>
                                                    )
                                                }

                                                {
                                                    resendOTP && (
                                                        <TouchableOpacity style={{ marginHorizontal: 10, backgroundColor: Variables.TextFieldColor, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 25, width: 130 }} onPress={(e) => {
                                                            ResendOTP();
                                                        }}>
                                                            <Text style={{ textAlign: "center" }}>Resend OTP?</Text>
                                                        </TouchableOpacity>
                                                    )
                                                }

                                            </View>
                                            <TouchableOpacity onPress={() => { submitCode() }}
                                                disabled={loading}
                                                style={[styles.loginFormSubmit, { backgroundColor: event?.PrimaryColor, opacity: loading ? 0.7 : 1 }]}
                                            >
                                                {loading ? <ActivityIndicator color={Variables.White} /> : <Text style={{ color: Variables.White, textAlign: "center" }}>Continue</Text>}
                                            </TouchableOpacity>
                                        </SafeAreaView>
                                    </View>
                                </TouchableWithoutFeedback>
                            </KeyboardAvoidingView>
                        </ImageBackground>
                    )
                }
            </View>
        </>

    )
}