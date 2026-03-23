import { Button, Text, View, TouchableOpacity, Image, TextInput, Alert, Linking, Platform, KeyboardAvoidingView, TouchableWithoutFeedback, Keyboard, ImageBackground, StatusBar, ActivityIndicator } from "react-native";
import styles from "../../assets/styles/login";
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import Globals from "../../../modules/Globals";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../AppNavigator";
import Helpers from "../../../modules/Helpers";
import Variables from "../../../modules/Variables";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import HeaderComponent from "../../components/HeaderComponent";
import SplashContentComponent from "../../components/SplashContentComponent";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaView } from "react-native-safe-area-context";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Login'>;

export default function Login() {
    const navigation = useNavigation<NavigationProp>();
    const route = useRoute();

    const { event } = route.params as { event: ActiveEventModel };

    const [email, setEmail] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const [ActiveEvents, setActiveEvents] = useState<Array<ActiveEventModel>>();

    const [loading, setLoading] = useState(false);

    useFocusEffect(
        useCallback(() => {
            const checkLoggedIn = async () => {
                const loggedData = await Helpers.GetLoggedData();

                if (loggedData) {
                    navigation.replace("Dashboard");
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

    useEffect(() => {
        axios.get(`${Globals.API_URL}Generic/Events?name=${Globals.App_Name}`).then((r: any) => {
            const response: Array<ActiveEventModel> = r.data;
            setActiveEvents(response);
        })
    }, [])


    function submitForm() {
        setErrorMessage("");
        if (email) {
            setLoading(true);

            axios.get(`${Globals.API_URL}Auth/GenerateOTP?eventid=${event.EventId}&email=${email}`).then((r: any) => {
                const response: any = r.data;
                if (response.status.code == 200) {
                    if (response.data.otp) {
                        setLoading(false);
                        navigation.navigate('OTPVerfication', { code: response.data.otp, email, userid: response.data.userid, userdata: response.data.userdata, event: event });
                    }
                }
                else {
                    setLoading(false);
                    setErrorMessage(response.status.message);

                }
            })
                .catch((err) => {
                    setLoading(false);
                    setErrorMessage('API Server Error.');

                });
        }
        else {
            setErrorMessage("Please enter your registered email.");
        }
    }

    return (
        <>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
            <View style={{ flex: 1 }}>
                {
                    ActiveEvents && ActiveEvents?.length > 1 && (
                        <HeaderComponent heading={"Active Events"} />
                    )
                }
                {
                    event.Background && (
                        <ImageBackground
                            source={{ uri: event.Background }}
                            style={{ flex: 1 }}
                            resizeMode="cover"
                        >


                            <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : isKeyboardOpen? "padding": undefined} style={{ flex: 1 }}>
                                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>

                                    <View style={[ { flex: 1 }]}>

                                        <SplashContentComponent event={event} />

                                        <SafeAreaView edges={['bottom']} style={styles.loginFormWrapper}>
                                            <Text style={styles.loginFormLabel}>Login with your registered email</Text>
                                            <View style={{ marginBottom: 20 }}>
                                                <TextInput
                                                    value={email}
                                                    onChangeText={setEmail}
                                                    style={styles.loginFormInput}
                                                    keyboardType="email-address"
                                                    placeholder="Enter your email address"
                                                    autoCapitalize="none"
                                                    placeholderTextColor={Variables.PlaceHolderColor}
                                                />
                                                {errorMessage && (
                                                    <>
                                                        <Text id="email-error" style={styles.loginFormError}>{errorMessage}</Text>
                                                        {
                                                            event?.RegistrationLink && (
                                                                <TouchableOpacity
                                                                    onPress={(e) => {
                                                                        Linking.openURL(event.RegistrationLink)
                                                                    }}
                                                                ><Text style={{ color: event?.PrimaryColor, paddingHorizontal: 10, }}>Click here to register.</Text>
                                                                </TouchableOpacity>
                                                            )
                                                        }

                                                    </>
                                                )}
                                            </View>
                                            <TouchableOpacity onPress={() => { submitForm() }}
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