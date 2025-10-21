import { Platform, StyleSheet } from "react-native";
import Variables from "../../../modules/Variables";

const style = StyleSheet.create({
    footerWrap: {
        flex: 1,
    },
    notificationWrap: {
        position: "absolute",
        top: 8,
        right: 20,
    },
    notificationIconWrap: {
        position: "relative",
        backgroundColor: Variables.PrimaryColor,
        borderRadius: 50,
        padding:5
    },
    notificationCountWrap: {
        position: "absolute",
        top: -2,
        right: -5,
        backgroundColor: Variables.DangerColor,
        width: 18,
        height: 18,
        borderRadius: 25,
        borderWidth: 1,
        borderColor: "white",
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: "center",
        zIndex:1,
    },
    notificationCount: {
        color: "white",
        textAlign: "center",
        fontSize: 9,
        fontWeight: 600,
    },
    notificationIcon: {
        width: 22,
        height: 22,
    },
    footerContainer: {
        position: "absolute",
        bottom: 0,
        backgroundColor: Variables.GrayOpacity,
        width: "100%",
        paddingTop: 15,
        paddingBottom: 10,
    },

    footerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: "space-between",
    },

    footerItem: {
        width: "20%",
        alignItems: "center",
    },

    footerIcon: {
        width: 28,
        height: 28,
        objectFit: "contain",
    },

    footerText: {
        marginTop: 3,
        fontSize: 11
    }

})

export default style;
