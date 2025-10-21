import { StyleSheet } from "react-native";
import Variables from "../../../modules/Variables";

const style = StyleSheet.create({
    container: {
        flex: 1,
        // backgroundColor: "#222"
    },

    loginWrapper: {
        textAlign: "center",
    },

    logo: {
        width: 220,
        height: 220,
        margin: "auto",
        marginBottom: 15,
        marginTop: 15,
        resizeMode: "contain",
    },

    pattern: {
        position: "absolute",
        bottom: 100,
        width: "100%",
        objectFit: "cover",
        height: 500,
        zIndex: -1
    },

    date: {
        color: Variables.PrimaryColor,
        textAlign: "center",
        fontSize: 22,
        fontWeight: "bold",
        marginBottom: 5
    },

    venue: {
        color: Variables.PrimaryColor,
        textAlign: "center",
        fontSize: 20,
    },

    loginFormWrapper: {
        position: "absolute",
        bottom: 0,
        backgroundColor: "white",
        width: "100%",
        padding: 20,

        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
    },

    loginFormLabel: {
        fontWeight: "bold",
        fontSize: 16,
        marginBottom: 10
    },

    loginFormInput: {
        width: "100%",
        borderWidth: 1,
        borderColor: "silver",
        fontSize: 16,
        borderRadius: 10,
        height: 40,
        padding: 5,
    },

    loginFormError: {
        color: Variables.DangerColor,
        fontWeight: 600,
    },

    loginFormSubmit: {
        width: "100%",
        backgroundColor: Variables.PrimaryColor,
        fontSize: 18,
        textAlign: "center",
        color: "white",
        padding: 10,
        borderRadius: 25,
        marginTop: 15,
    },

    buttonGroup: {
        flexDirection: 'row',
        alignItems: "center",
        justifyContent: "space-between",
    },

    buttonTab: {
        color: Variables.PrimaryColor,
        padding: 10,
        textAlign: "center",
        fontSize: 16,
        fontWeight: 600,
        borderWidth: 1,
        borderColor: Variables.PrimaryColor,
    },


    buttonTabActive: {
        backgroundColor: Variables.PrimaryColor,
        color: "white",
    },

    eventImage: {
        width: "100%",
        height: 150,
        objectFit: "cover"
    },

    partnerContentCategoryWrap: {
        marginTop: 15,
    },

    partnerWrap: {
        backgroundColor: Variables.PrimaryColorOpacity,
        padding: 10,
        borderRadius: 10,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 5,
        marginTop: 5,
        width: "100%",
    },

    partnerImageWrap: {
        width: 85,
        height: 85,
        borderRadius: 5,
        backgroundColor: "white",
        padding: 5,
        position: "relative",
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: "center"
    },

    partnerImageText: {
        fontSize: 25,
        fontWeight: 600,
        color: Variables.PrimaryColor
    },

    partnerImage: {
        width: "100%",
        height: "100%",
        objectFit: "contain",
    },

    partnerContent: {
        padding: 10,
        width: "100%",
        paddingRight: 85
    },

    partnerContentLabel: {
        position: "absolute",
        color: "white",
        backgroundColor: Variables.BlackOpacity,
        top: 5,
        right: 10,
        fontSize: 12,
        paddingLeft: 10,
        paddingRight: 10,
        borderRadius: 5
    },

    partnerContentName: {
        fontWeight: 600,
        fontSize: 14,
        marginBottom: 3,
    },

    partnerContentSubName: {
        fontWeight: 600,
        fontSize: 12,
        color: Variables.BlackOpacity,
    },

    PartnerDetailContentWrap: {
        padding: 15,
        marginTop: 10,
    },
});

export default style;
