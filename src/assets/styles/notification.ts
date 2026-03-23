import { StyleSheet } from "react-native";
import Variables from "../../../modules/Variables";

const style = StyleSheet.create({
    PageWrap: {
        flex: 1,
        backgroundColor: "white",
    },

    NotificationWrap: {
        padding: 15,
        borderColor: Variables.TextFieldColor,
        borderBottomWidth: 1,
    },

    NotificationHeading: {
        fontSize: Variables.SecondaryTextSize,
        marginBottom: 5,
        color: Variables.LightBlack
    },

    NotificationSubHeading: {
        fontSize: Variables.SmallTextSize,
        marginBottom: 5,
        color: Variables.LightBlack,
    },

     NotificationTimeText: {
        fontSize: Variables.SmallTextSize,
        color: Variables.LightBlack,
    },

    NotificationUnseenHeading: {
        fontWeight: 600,
        color: Variables.Black,
    },

    NotificationLabel: {
        position: "absolute",
        top: 10,
        right: 15,
        fontWeight: 600,
        zIndex: 1,
    },

    NotificationTime: {
        position: "absolute",
        bottom: 15,
        right: 15,
        zIndex: 1,
        fontSize: 12,
    },
})

export default style;