import { Keyboard, StyleSheet } from "react-native";
import Variables from "../../../modules/Variables";

const style = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 10,
        // backgroundColor: "#222"
    },

    topHeader:{
        paddingHorizontal: 10,
        paddingBottom: 10,
        fontSize: Variables.BigTextSize,
        fontWeight: 600,
        backgroundColor: Variables.PrimaryColor,
        marginBottom: 10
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
        // position: "absolute",
        // bottom: 0,
        backgroundColor: "white",
        width: "100%",
        paddingHorizontal: 10,
        paddingVertical: 30,

        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
    },

    KeyboardClose: {
          position: "absolute",
        bottom: 0,
    },

    loginFormLabel: {
        fontWeight: "bold",
        fontSize: Variables.PrimaryTextSize,
        textAlign: "center",
        marginBottom: 20,
    },

    loginFormInput: {
        width: "100%",
        borderWidth: 1,
        color: Variables.BlackOpacity,
        borderColor: Variables.TextFieldColor,
        fontSize: Variables.SecondaryTextSize,
        borderRadius: 25,
        height: 50,
        padding: 10,
        marginBottom: 5,
    },

    loginFormError: {
        color: Variables.DangerColor,
        marginBottom: 5,
        paddingHorizontal: 5
    },

     loginFormSuccess: {
        color: Variables.SuccessColor,
        marginBottom: 5,
        paddingHorizontal: 5
    },

    loginFormSubmit: {
        width: "100%",
        backgroundColor: Variables.PrimaryColor,
        fontSize: Variables.SecondaryTextSize,
        textAlign: "center",
        color: "white",
        padding: 15,
        borderRadius: 25,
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
        marginBottom: 10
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
