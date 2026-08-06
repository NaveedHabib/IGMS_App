import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, DevMenu, Image, ImageBackground, Modal, ScrollView, StatusBar, Text, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import style from "../../assets/styles/partners";
import { useCallback, useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import React from "react";
import Variables from "../../../modules/Variables";
import loginModel from "../../../sysmodels/loginModel";
import genericStyle from "../../assets/styles/generic";
import AttendeesListSkeleton from "../Attendees/listskeleton";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useDispatch, useSelector } from "react-redux";
import { setCurrentChatId, setUnseenChat } from "../../../redux/chatSlice";
import axios from "axios";
import Globals from "../../../modules/Globals";
import { myChatsModel } from "../../../sysmodels/MyChatsModel";
import * as RNLocalize from "react-native-localize";
import { RoundImage } from "../../components/ImageComponent";
import Translation from "../../../modules/Translation";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Chat'>;

export default function Chat() {

    const navigation = useNavigation<NavigationProp>();

    const [loggedData, setLoggedinData] = useState<loginModel>();

    const [myChats, setMyChats] = useState<Array<myChatsModel>>();

    const [loading, setLoading] = useState(true);

    const [refreshCount, setRefreshCount] = useState(0);

    const deviceTimeZone = RNLocalize.getTimeZone();

    const [isTop, setIsTop] = useState(true);

    const refresh = useSelector(
        (state: any) => state.chat.chatRefresh
    );

    const dispatch = useDispatch();

    const handleScroll = (event: { nativeEvent: { contentOffset: { y: any; }; }; }) => {
        const offsetY = event.nativeEvent.contentOffset.y;
        setIsTop(offsetY <= 30);
    };

    useFocusEffect(
        useCallback(() => {
            setRefreshCount(prev => prev + 1);
            setLoading(true);
        }, [])
    );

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

      const [language, setLanguage] = useState<string>("");
        const [translations, setTranslations] = useState<any[]>([]);
        useEffect(() => {
            loadLanguage();
            loadTranslations();
        }, []);
    
        const loadLanguage = async () => {
            const lang = await Translation.getLanguage();
            setLanguage(lang);
        };
    
        const loadTranslations = async () => {
            const data = await Translation.getTranslations();
            setTranslations(data);
        };
        
    useEffect(() => {
        if (loggedData) {
            GetMyChats();
        }
    }, [loggedData]);

    useEffect(() => {
        if (loggedData) {
            GetMyChats();
            dispatch(setCurrentChatId(""));
            ChatUnseenCount();
        }
    }, [refreshCount, refresh]);

    function ChatUnseenCount() {
        axios.get(`${Globals.API_URL}Chat/ChatUnSeenCount?userid=${loggedData?.id}`).then((r: any) => {
            const response: number = r.data;
            dispatch(setUnseenChat(response));
        })
    }

    function GetMyChats() {
        axios.get(`${Globals.API_URL}Chat/GetMyChats?userid=${loggedData?.id}&timezoneid=${deviceTimeZone}`).then((r: any) => {
            const response: Array<myChatsModel> = r.data;
            setMyChats(response);
            setLoading(false);
        })
    }

    return (
        loading ? (
            <AttendeesListSkeleton />
        ) : (
            <View style={genericStyle.screenWrapper}>

                <StatusBar barStyle="light-content" backgroundColor={isTop ? "transparent" : Variables.Black} translucent />

                <ScrollView onScroll={handleScroll} contentContainerStyle={{ flexGrow: 1 }}>
                    <View style={[genericStyle.screenHeader, { paddingTop: 0 }]}>

                        <ImageBackground
                            source={{ uri: loggedData?.event.PageShortBackground }}
                            style={{
                                width: "100%",
                                justifyContent: "center",
                            }}
                            resizeMode="cover"
                        >

                            <View style={{
                                flexDirection: "row",
                                gap: 10,
                                alignItems: "center",
                                position: "relative",
                                top: 55,
                                left: 15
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
                                        navigation.goBack();
                                    }}>
                                        <Ionicons
                                            style={{
                                                height: 25,
                                                width: 25,
                                            }}
                                             name={language == "en-US" ? "arrow-back-outline" : "arrow-forward-outline"} size={25} color={loggedData?.event.PrimaryColor} />
                                    </TouchableOpacity>
                                </View>

                                <Text style={{ color: loggedData?.event.PageBannerHeadingColor, fontSize: Variables.PrimaryTextSize }}>{Translation.getText("Chat", translations, language)}</Text>
                            </View>

                            <View style={{ paddingHorizontal: 15 }}>
                                <View style={{
                                    marginTop: 90,
                                }}></View>
                            </View>

                        </ImageBackground>
                        <View style={style.PageWrap}>
                            <View style={[style.PartnerDetailContentWrap]}>
                                {
                                    myChats?.map((p: any, index: number) => {
                                        var item: myChatsModel = p;

                                        return (
                                            <TouchableOpacity key={`my-chat-${index}`} onPress={(e) => navigation.navigate("ChatMessage", { id: item.user.RegisterFormID.toString() })}>
                                                <View style={[style.partnerWrap, { paddingVertical: 20, backgroundColor: loggedData?.event.PrimaryColorOpacity }]}>
                                                    {
                                                        RoundImage(item.user.ProfilePicture, `${item.user.FirstName} ${item.user.LastName}`, 60)
                                                    }
                                                    <View style={style.partnerContent}>
                                                        <Text style={style.partnerContentName}>{item.user.FirstName} {item.user.LastName}</Text>
                                                        <Text
                                                            numberOfLines={2}
                                                            ellipsizeMode="tail"
                                                            style={[style.partnerContentSubName, { width: "100%" }]}>{item.chat.Message}</Text>
                                                    </View>

                                                    <View style={{
                                                        borderColor: loggedData?.event.PrimaryColor,
                                                        borderRadius: 50,
                                                        borderWidth: 1,
                                                        padding: 2
                                                    }}>
                                                        <Ionicons
                                                            style={{
                                                                height: 25,
                                                                width: 25,
                                                            }}
                                                             name={language == "en-US" ? "arrow-forward-outline" : "arrow-back-outline"} size={25} color={loggedData?.event.PrimaryColor} />
                                                    </View>

                                                    {
                                                        item.unseen > 0 && (
                                                            <Text style={{
                                                                fontSize: Variables.SmallTextSize,
                                                                backgroundColor: Variables.DangerColor,
                                                                borderWidth: 1,
                                                                borderColor:  Variables.DangerColor,
                                                                borderRadius: 25,
                                                                color: Variables.White,
                                                                textAlign: "center",
                                                                width: 20,
                                                                height: 20,
                                                                position: "absolute",
                                                                top: 5,
                                                                right: 15

                                                            }}>{item.unseen}</Text>
                                                        )
                                                    }

                                                    <View style={{
                                                        position: "absolute",
                                                        bottom: 5,
                                                        right: 15,
                                                        flexDirection: "row",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        gap: 3
                                                    }}>
                                                        <Ionicons
                                                            style={{
                                                                height: 15,
                                                                width: 15,
                                                            }}
                                                            name={"time-outline"} size={15} color={item.chat.Seen ? Variables.PlaceHolderColor : Variables.Black} />

                                                        <Text style={[{
                                                            fontSize: Variables.SmallTextSize,
                                                            color: item.unseen > 0 ? Variables.Black : Variables.PlaceHolderColor,

                                                        }]}>{Helpers.fullDateTimeFormat(item.chat.SentTime)}</Text>
                                                    </View>


                                                </View>
                                            </TouchableOpacity>
                                        )
                                    })
                                }
                            </View>
                        </View>
                    </View>
                </ScrollView>
                <FooterComponent activeTab={"Chat"} translations={translations} language={language} />
            </View>
        )
    )
}