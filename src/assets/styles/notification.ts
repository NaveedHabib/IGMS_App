import { StyleSheet } from "react-native";
import Variables from "../../../modules/Variables";

const style = StyleSheet.create({
    PageWrap: {
        flex: 1,
        backgroundColor: "white",
    },

    NotificationWrap: {
        backgroundColor: Variables.GrayOpacity,
        padding: 15,
        position: "relative",
        borderColor: "silver",
        borderBottomWidth: 1,
    },

    NotificationUnseenWrap: {
        backgroundColor: "white",
        padding: 15,
        position: "relative",
        borderColor: "silver",
        borderBottomWidth: 1,
    },

    NotificationHeading: {
    },

    NotificationUnseenHeading: {
        fontWeight: 600,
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