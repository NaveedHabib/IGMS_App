import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Alert, Button, Image, Linking, Platform, SafeAreaView, StatusBar, Text, TouchableOpacity, View } from "react-native"
import styles from "../assets/styles/header";
import { RootStackParamList } from "../screens/AppNavigator";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useEffect, useState } from "react";
import Globals from "../../modules/Globals";
import axios from "axios";
import AppVersionModel from "../../sysmodels/AppVersionModel";
import loginModel from "../../sysmodels/loginModel";
import Helpers from "../../modules/Helpers";
import Variables from "../../modules/Variables";
import Ionicons from "react-native-vector-icons/Ionicons";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Events'>;
export default function HeaderComponent(props: any) {

    const navigation = useNavigation<NavigationProp>();

    return (
        <View style={{
            flexDirection: "row",
            gap: 10,
            alignItems: "center",
            position: "absolute",
            top: 55,
            left: 15,
            zIndex: 1,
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
                    {
                        props.heading ? (
                            // navigation.replace("Events")
                            navigation.reset({
                                index: 0,
                                routes: [
                                    { name: "Events" }
                                ],
                            })
                        ) : (
                            // navigation.replace("Login")
                            navigation.reset({
                                index: 0,
                                routes: [
                                    { name: "Login" }
                                ],
                            })
                        )
                    }
                }}>
                    <Ionicons
                        style={{
                            height: 25,
                            width: 25,
                        }}
                        name={"arrow-back-outline"} size={25} color={Variables.Black} />
                </TouchableOpacity>
            </View>

            {
                props.heading && (
                    <Text style={{ color: Variables.White, fontSize: Variables.PrimaryTextSize }}>{props.heading}</Text>
                )
            }
        </View >
    )
}