import { Button, Text, View, TouchableOpacity, Image, TextInput, Alert, Linking, Platform, KeyboardAvoidingView, TouchableWithoutFeedback, Keyboard, ScrollView, SafeAreaView, StatusBar, ImageBackground } from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../AppNavigator";
import Helpers from "../../../modules/Helpers";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import SplashContentComponent from "../../components/SplashContentComponent";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Splash'>;

export default function Splash() {
    const navigation = useNavigation<NavigationProp>();
    const route = useRoute();

    const { event } = route.params as { event: ActiveEventModel };

    useFocusEffect(
        useCallback(() => {
            const checkLoggedIn = async () => {
                // minimum splash delay
                await new Promise(resolve => setTimeout(resolve, 1500));

                const loggedData = await Helpers.GetLoggedData();

                if (loggedData) {
                    navigation.reset({
                        index: 0,
                        routes: [
                            { name: "Dashboard" }
                        ],
                    });
                    // navigation.replace("Dashboard");
                } else {
                    navigation.reset({
                        index: 0,
                        routes: [
                            {
                                name: "Login",
                                params: { event: event }
                            }
                        ],
                    });
                    // navigation.navigate("Login", { event: event });
                }
            };

            checkLoggedIn();
        }, [])
    );

    return (
        <>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
            <View style={{ flex: 1 }}>
                {
                    event.Background && (
                        <ImageBackground
                            source={{ uri: event.Background }}
                            style={{ flex: 1 }}
                            resizeMode="cover"
                        >
                            <SplashContentComponent event={event} />
                        </ImageBackground>
                    )
                }
            </View>
        </>
    )
}