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

type NavigationProp = StackNavigationProp<RootStackParamList, 'Events'>;
export default function HeaderComponent(props: any) {

    const navigation = useNavigation<NavigationProp>();

    const insets = useSafeAreaInsets();
    // Choose the desired text color based on your background
    const barStyle = 'default';

    const [version, setVersion] = useState<AppVersionModel>();

    useEffect(() => {
        axios.get(`${Globals.API_URL}Generic/GetVersion?codename=${Globals.App_Name}`).then((r: any) => {
            const response: AppVersionModel = r.data;
            setVersion(response);
        })
    }, [])

    useEffect(() => {
        if (version) {
            if (version.AndroidVersion != Globals.Android_App_Version && Platform.OS == "android") {
                Alert.alert(
                    'Update available!',
                    'Download the latest version from the Play Store for an improved experience.',
                    [
                        { text: 'Ok', onPress: () => Linking.openURL(version.PlayStoreLink) },
                    ]
                );
            }

            if (version.IOSVersion != Globals.IOS_App_Version && Platform.OS == "ios") {
                Alert.alert(
                    'Update available!',
                    'Download the latest version from the App Store for an improved experience.',
                    [
                        { text: 'Ok', onPress: () => Linking.openURL(version.AppStoreLink) },
                    ]
                );
            }
        }
    }, [version]);

    return (
        <>
            <View style={{ backgroundColor: props.primaryColor }}>
                {Platform.OS === 'ios' ? (
                    <>
                        <View
                            style={{
                                height: insets.top, // Use safe area inset for correct height
                                backgroundColor: props.primaryColor,
                            }}
                        />

                        <StatusBar
                            barStyle={barStyle}
                            backgroundColor={props.primaryColor} // This only works on Android
                            translucent={true} // Set to true to allow content to flow under on Android
                        />
                    </>
                ) : (
                    <StatusBar
                        barStyle={barStyle}
                        backgroundColor={props.primaryColor} // Works only on Android
                        translucent={false}
                    />
                )
                }

                <SafeAreaView style={{ backgroundColor: props.primaryColor }}>
                    <View>
                        <View style={[styles.HeaderContainer, { backgroundColor: props.primaryColor, zIndex: 1 }]}>
                            <View style={styles.HeaderWrap}>

                                <View style={styles.backContainer}>
                                    {
                                        props.previousRoute && (
                                            <TouchableOpacity onPress={(e) => {
                                                navigation.replace(props.previousRoute.name, props.previousRoute.params);
                                            }}>
                                                <Image style={styles.backIcon} source={require("../assets/imgs/icons/back-white.png")} />
                                            </TouchableOpacity>
                                        )
                                    }

                                    <Text style={styles.backLink}>{props.heading}</Text>
                                </View>

                            </View>
                        </View>
                    </View>
                </SafeAreaView>
            </View>
        </>
    )
}