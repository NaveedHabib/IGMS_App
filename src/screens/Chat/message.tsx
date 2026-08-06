import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, DevMenu, FlatList, Image, ImageBackground, Keyboard, KeyboardAvoidingView, Modal, Platform, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import partnerstyle from "../../assets/styles/partners";
import style from "../../assets/styles/meeting";
import { useCallback, useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import React from "react";
import Variables from "../../../modules/Variables";
import loginModel from "../../../sysmodels/loginModel";
import genericStyle from "../../assets/styles/generic";
import AttendeesListSkeleton from "../Attendees/listskeleton";
import Ionicons from "react-native-vector-icons/Ionicons";
import { RegistrantViewModel } from "../../../sysmodels/AttendeesModel";
import axios from "axios";
import Globals from "../../../modules/Globals";
import { RoundImage } from "../../components/ImageComponent";
import { MessageModel } from "../../../sysmodels/MessageModel";
import * as RNLocalize from "react-native-localize";
import { ChatModel, ChatResponseModel } from "../../../sysmodels/ChatModel";
import { useDispatch, useSelector } from "react-redux";
import { setCurrentChatId } from "../../../redux/chatSlice";
import { SafeAreaView } from "react-native-safe-area-context";
import Translation from "../../../modules/Translation";

type NavigationProp = StackNavigationProp<RootStackParamList, 'ChatMessage'>;

export default function ChatMessage() {

    const navigation = useNavigation<NavigationProp>();

    const route = useRoute();
    const { id } = route.params as { id: string };

    const refresh = useSelector(
        (state: any) => state.chat.chatRefresh
    );

    const chatId = useSelector(
        (state: any) => state.chat.chatId
    );

    const messageId = useSelector(
        (state: any) => state.chat.messageId
    );

    const deviceTimeZone = RNLocalize.getTimeZone();

    const [loggedData, setLoggedinData] = useState<loginModel>();

    const [chatProfile, setChatProfile] = useState<RegistrantViewModel>();

    const [chat, setChat] = useState<ChatModel>();

    const [chatMessages, setChatMessages] = useState<MessageModel[]>([]);

    const [loading, setLoading] = useState(true);

    const [height, setHeight] = useState(40);
    const [message, setMessage] = useState("");

    const [isTop, setIsTop] = useState(true);

    const handleScroll = (event: { nativeEvent: { contentOffset: { y: any; }; }; }) => {
        const offsetY = event.nativeEvent.contentOffset.y;
        setIsTop(offsetY <= 30);
    };

    const dispatch = useDispatch();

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
        if (loggedData) {
            GetChatProfile();
            GetChat();
        }
    }, [loggedData]);

    useEffect(() => {
        if (loggedData) {
            if (chatId == chat?.UniqueId) {
                GetChat();
            }
        }
    }, [refresh]);

    useEffect(() => {
        if (chatId == chat?.UniqueId) {
            setChatMessages((prev: any) =>
                prev.map((msg: any) =>
                    msg.ItemID.toString() === messageId
                        ? { ...msg, Seen: true }
                        : msg
                )
            );
        }
    }, [messageId]);

    function GetChatProfile() {
        axios.get(`${Globals.API_URL}Chat/Profile?userid=${id}`).then((r: any) => {
            const response: RegistrantViewModel = r.data;
            setChatProfile(response);
        });
    }

    function GetChat() {
        let lastmessageid = 0;

        if (chatMessages && chatMessages.length > 0) {
            lastmessageid = chatMessages[0].ItemID;
        }

        axios
            .get(`${Globals.API_URL}Chat/GetMessage?senderid=${loggedData?.id}&user=${id}&messageid=${lastmessageid}&timezoneid=${deviceTimeZone}`)
            .then((r: any) => {

                const response: ChatResponseModel = r.data;

                setChat(response.Chat);
                dispatch(setCurrentChatId(response.Chat.UniqueId));

                if (response.ChatItems?.length > 0) {

                    setChatMessages((prev: any[]) => {

                        const updated = [...prev];
                        const map = new Map(updated.map(m => [m.ItemID, m]));

                        response.ChatItems.forEach((c) => {

                            if (map.has(c.ItemID)) {
                                // update Seen only
                                const msg = map.get(c.ItemID);
                                msg.Seen = c.Seen;
                            }
                            else {
                                // new message → top
                                updated.unshift(c);
                                map.set(c.ItemID, c);
                            }

                        });

                        return updated;
                    });

                    UpdateSeenMessages(response.Chat.UniqueId);
                }

                setLoading(false);
            });
    }

    function UpdateSeenMessages(chatid: string) {
        axios.get(`${Globals.API_URL}Chat/UpdateSeenMessages?senderid=${loggedData?.id}&userid=${id}&chatid=${chatid}`);
    }

    function SendMessage() {
        if (message) {
            axios.post(`${Globals.API_URL}Chat/Send?chatId=${chat?.UniqueId}&senderId=${loggedData?.id}&receiverId=${chatProfile?.RegisterFormID.toString()}`,
                {
                    message: message,
                }
            ).then((r: any) => {
                setMessage('');
                setHeight(40);
                GetChat();
            })
        }
    }

    return (
        loading ? (
            <AttendeesListSkeleton />
        ) : (
            <View style={[genericStyle.screenWrapper]}>
                <StatusBar
                    barStyle="dark-content"
                    backgroundColor={loggedData?.event.PrimaryColor}
                    translucent
                />
                <KeyboardAvoidingView
                    style={{ flex: 1 }}
                    behavior={Platform.OS === "ios" ? "padding" : isKeyboardOpen ? "padding" : undefined}
                >

                    {/* Header */}
                    <View style={{ paddingTop: 50, paddingHorizontal: 15, paddingBottom: 10, backgroundColor: Variables.BoxColor, borderBottomWidth: 1, borderColor: Variables.TextFieldColor }}>
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                            {RoundImage(
                                chatProfile?.ProfilePicture,
                                `${chatProfile?.FirstName} ${chatProfile?.LastName}`,
                                50
                            )}

                            <View style={{ flex: 1 }}>
                                <Text
                                    style={partnerstyle.partnerContentName}
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                >
                                    {chatProfile?.FirstName} {chatProfile?.LastName}
                                </Text>

                                <Text
                                    style={partnerstyle.partnerContentSubName}
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                >
                                    {chatProfile?.JobTitle} - {chatProfile?.Company}
                                </Text>
                            </View>

                            <TouchableOpacity onPress={() => {
                                navigation.goBack()
                            }}>
                                <Ionicons name="close-outline" size={25} color={Variables.Black} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Messages Area */}
                    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                        <FlatList
                            data={chatMessages}
                            keyExtractor={(item) => item.ItemID.toString()}
                            inverted
                            renderItem={({ item }) => {
                                const isMe = item.SenderId === loggedData?.id;

                                return (
                                    <View
                                        style={{
                                            alignSelf: isMe ? "flex-end" : "flex-start",
                                            backgroundColor: isMe ? Variables.ChatMeColor : Variables.ChatYouColor,
                                            padding: 10,
                                            marginHorizontal: 15,
                                            marginVertical: 5,
                                            maxWidth: "75%",
                                            borderTopLeftRadius: 12,
                                            borderTopRightRadius: 12,
                                            borderBottomLeftRadius: isMe ? 12 : 0,
                                            borderBottomRightRadius: isMe ? 0 : 12,
                                            shadowColor: "#000",
                                            shadowOpacity: 0.05,
                                            shadowOffset: { width: 0, height: 1 },
                                            shadowRadius: 1,
                                        }}
                                    >
                                        <Text style={{ color: Variables.Black }}>{item.Message}</Text>
                                        <View style={{ flexDirection: "row", gap: 5, justifyContent: "flex-end", alignItems: "flex-end", marginTop: 3 }}>
                                            <Text style={{
                                                fontSize: Variables.SmallTextSize,
                                                color: Variables.PlaceHolderColor
                                            }}>
                                                {Helpers.fullDateTimeFormat(item.SentTime)}
                                            </Text>

                                            {
                                                isMe && (
                                                    <Ionicons name="checkmark-done-outline" size={18} color={item.Seen ? Variables.Blue : Variables.PlaceHolderColor} />
                                                )
                                            }
                                        </View>
                                    </View>
                                );
                            }}
                        />
                    </TouchableWithoutFeedback>

                    <View style={{ paddingHorizontal: 15, paddingVertical: 10, paddingBottom: 20, backgroundColor: Variables.BoxColor, borderTopWidth: 1, borderColor: Variables.TextFieldColor }}>

                        <SafeAreaView edges={['bottom']}>
                            <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 10, }}>
                                <TextInput
                                    value={message}
                                    onChangeText={setMessage}
                                    placeholder={`${Translation.getText("Type a message", translations, language)}...`}
                                    multiline
                                    placeholderTextColor={Variables.PlaceHolderColor}
                                    style={[
                                        style.filterField,
                                        { height: Math.max(40, height), maxHeight: 120, marginBottom: 0, flex: 1, backgroundColor: Variables.White }
                                    ]}
                                    onContentSizeChange={(e) =>
                                        setHeight(e.nativeEvent.contentSize.height)
                                    }
                                />

                                <TouchableOpacity
                                    onPress={(e) => {
                                        SendMessage();
                                    }}
                                    style={{
                                        borderWidth: 1,
                                        borderColor: loggedData?.event.PrimaryColor,
                                        backgroundColor: loggedData?.event.PrimaryColor,
                                        borderRadius: "50%",
                                        height: 40,
                                        width: 40,
                                        flexDirection: "row",
                                        alignItems: "center",
                                        justifyContent: "center",
                                    }}>
                                    <Ionicons name="send-outline"
                                        style={{
                                            transform: [{ rotate: language == "en-US" ? "0deg" : "180deg" }],
                                        }}
                                        size={20} color={Variables.White} />
                                </TouchableOpacity>
                            </View>
                        </SafeAreaView>
                    </View>
                </KeyboardAvoidingView>
            </View>
        )
    )
}