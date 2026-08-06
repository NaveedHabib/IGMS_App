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
import Translation from "../../modules/Translation";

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
            zIndex: 1,
            paddingHorizontal: 15
        }}>


            {
                props.heading ? (
                    <>
                        <View style={{
                            backgroundColor: Variables.White,
                            borderRadius: 50,
                            padding: 5,
                            borderColor: "#00000010",
                            borderWidth: 2,
                            display: "flex",
                            alignItems: "center",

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
                                    name={props.language == "en-US" ? "arrow-back-outline" : "arrow-forward-outline"} size={25} color={Variables.Black} />
                            </TouchableOpacity>
                        </View>

                        <Text style={{ color: Variables.White, fontSize: Variables.PrimaryTextSize, flex: 1 }}>{Translation.getText(props.heading, props.translations, props.language)}</Text>
                    </>
                ):(
                    <Text style={{flex: 1}}></Text>
                )
            }

            {
                props.isArabicApp && (
                    <TouchableOpacity
                        onPress={(e) => {
                            Translation.changeLanguage(props.language == "en-US" ? "ar-AE" : "en-US");
                        }}
                    >
                        {
                            props.language && (
                                <Text style={{ color: Variables.White, borderWidth: 1, borderColor: Variables.White, paddingHorizontal: 8, paddingVertical: 5, borderRadius: 5, fontSize: Variables.SecondaryTextSize }}>{props.language == "en-US" ? "العربية" : "English"}</Text>
                            )
                        }
                    </TouchableOpacity>
                )
            }
        </View >
    )
}