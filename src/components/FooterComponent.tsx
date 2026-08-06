import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, Image, Text, TouchableOpacity, View } from "react-native"
import styles from "../assets/styles/footer";
import { RootStackParamList } from "../screens/AppNavigator";
import messaging from '@react-native-firebase/messaging';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import Globals from "../../modules/Globals";
import Helpers from "../../modules/Helpers";
import React from "react";
import ActiveEventModel, { EventItemModel } from "../../sysmodels/activeEventModel";
import loginModel from "../../sysmodels/loginModel";
import Variables from "../../modules/Variables";
import Ionicons from 'react-native-vector-icons/Ionicons';
import genericStyle from "../assets/styles/generic";
import { useSelector } from 'react-redux';
import { SafeAreaView } from "react-native-safe-area-context";
import Translation from "../../modules/Translation";

type FooterProps = {
    activeTab?: string;
    translations?: any;
    language?: string;
    hideItems?: boolean;
};

export default function FooterComponent({ activeTab, translations, language = "en-US", hideItems = false }: FooterProps) {
    type NavigationProp = StackNavigationProp<RootStackParamList, "Dashboard">;

    const navigation = useNavigation<NavigationProp>();

    const unseenCount = useSelector(
        (state: any) => state.notification.unseenCount
    );

    const unseenChatCount = useSelector(
        (state: any) => state.chat.unseenChat
    );

    const [loggedData, setLoggedinData] = useState<loginModel>();

    // const [notificationCount, setNotificationCount] = useState(0);

    useEffect(() => {
        const checkLoggedIn = async () => {
            const loggedData: loginModel = await Helpers.GetLoggedData();
            if (loggedData) {
                setLoggedinData(loggedData);
            } else {
                if (!navigation.isFocused()) return; // prevent loop
                navigation.replace("Events"); // use replace instead of navigate
            }
        };
        checkLoggedIn();
    }, []);

    return (
        <>
            {
                hideItems == false && (
                    <View style={styles.footerContainer}>
                        <SafeAreaView edges={['bottom']}>
                            <View style={styles.footerWrap}>
                                <View style={[styles.footerRow, {
                                    alignItems: "flex-end",
                                    height: 25,
                                }]}>
                                    {
                                        loggedData?.event.Items?.map((m: any) => {
                                            var item: EventItemModel = m;
                                            if (item.footer) {
                                                if (item.Name == activeTab) {
                                                    return (
                                                        <TouchableOpacity key={item.Id} style={[styles.footerItem]}
                                                            onPress={() => {
                                                                if (item.Link) {
                                                                    if (item.iframe) {
                                                                        navigation.navigate("IframeScreen", { id: item.Id });
                                                                    }
                                                                    else {
                                                                        navigation.navigate(item.Link);
                                                                    }
                                                                }
                                                            }}
                                                        >
                                                            {item.Icon && (
                                                                <View style={{
                                                                    borderRadius: 50,
                                                                    borderColor: "#00000010",
                                                                    borderWidth: 2,
                                                                }}>
                                                                    <View style={{ padding: 15, borderColor: Variables.White, borderWidth: 10, borderRadius: 50, backgroundColor: loggedData?.event.PrimaryColor }}>

                                                                        {item.Icon.includes("http") ? (
                                                                            <Image
                                                                                source={{ uri: item.IconActive }}
                                                                                style={{ width: 30, height: 30 }}
                                                                            />
                                                                        ) : (
                                                                            <Ionicons style={[genericStyle.icon]} name={`${item.IconActive}`} size={30} color={Variables.White} />
                                                                        )}
                                                                    </View>
                                                                </View>
                                                            )}
                                                        </TouchableOpacity>
                                                    )
                                                }
                                                else {
                                                    return (
                                                        <TouchableOpacity key={item.Id} style={[styles.footerItem]}
                                                            onPress={() => {
                                                                if (item.Link) {
                                                                    if (item.iframe) {
                                                                        navigation.navigate("IframeScreen", { id: item.Id });
                                                                    }
                                                                    else {
                                                                        navigation.navigate(item.Link);
                                                                    }
                                                                }
                                                            }}
                                                        >
                                                            {
                                                                item.Icon.includes("http") ? (
                                                                    <>
                                                                        <Image
                                                                            source={{ uri: item.Icon }}
                                                                            style={{ width: 25, height: 25 }}
                                                                        />
                                                                        {
                                                                            item.Link == "Chat" && unseenChatCount > 0 && (
                                                                                <View style={[styles.notificationCountWrap, { right: 20 }]}>
                                                                                    <Text style={styles.notificationCount}>{unseenChatCount}</Text>
                                                                                </View>
                                                                            )
                                                                        }
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <Ionicons
                                                                            style={{
                                                                                height: 25,
                                                                                width: 25,
                                                                            }}
                                                                            name={`${item.Icon}`} size={25} color={loggedData?.event.PrimaryColor} />
                                                                        {
                                                                            item.Link == "Chat" && unseenChatCount > 0 && (
                                                                                <View style={[styles.notificationCountWrap, { right: 20 }]}>
                                                                                    <Text style={styles.notificationCount}>{unseenChatCount}</Text>
                                                                                </View>
                                                                            )
                                                                        }
                                                                    </>
                                                                )
                                                            }
                                                        </TouchableOpacity>
                                                    )
                                                }

                                            }
                                        })
                                    }
                                </View>

                                <View style={[styles.footerRow]}>
                                    {
                                        loggedData?.event.Items?.map((m: any) => {
                                            var item: EventItemModel = m;
                                            if (item.footer) {
                                                return (
                                                    <TouchableOpacity key={item.Id} style={[styles.footerItem]}
                                                        onPress={() => {
                                                            if (item.Link) {
                                                                if (item.iframe) {
                                                                    navigation.navigate("IframeScreen", { id: item.Id });
                                                                }
                                                                else {
                                                                    navigation.navigate(item.Link);
                                                                }
                                                            }
                                                        }}
                                                    >
                                                        <Text style={styles.footerText}>{Translation.getText(item.Name, translations, language)}</Text>
                                                    </TouchableOpacity>
                                                )

                                            }
                                        })
                                    }
                                </View>
                            </View>
                        </SafeAreaView>
                    </View>
                )
            }

            <View style={[styles.notificationWrap, { zIndex: 100 }]}>
                <TouchableOpacity style={[styles.notificationIconWrap]} onPress={(e) => { navigation.navigate("NotificationScreen") }}>
                    {
                        unseenCount > 0 && (
                            <View style={styles.notificationCountWrap}>
                                <Text style={styles.notificationCount}>{unseenCount}</Text>
                            </View>
                        )
                    }

                    <Ionicons style={{
                        height: 25,
                        width: 25,
                    }} name="notifications-sharp" size={25} color={loggedData?.event.PrimaryColor} />
                </TouchableOpacity>
            </View>


        </>
    )
}