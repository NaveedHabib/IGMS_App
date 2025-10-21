import { StyleSheet } from "react-native";
import Variables from "../../../modules/Variables";

const style = StyleSheet.create({
    PageWrap: {
        flex: 1,
        backgroundColor: "white",
    },
    
    container: {
        padding: 10,
        paddingLeft: 15,
        paddingRight: 15,
    },

    backContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },

    backIcon: {
        width: 30,
        height: 30,
        marginRight: 15,
    },
    backLink: {
        fontSize: 18,
        fontWeight: "bold"
    },

    description: {
        textAlign: "center",
        fontSize: 16,
        lineHeight: 24,
    },

    emailLink: {
        color: Variables.Blue,
    },

    inputField: {
        width: "100%",
        borderWidth: 1,
        borderColor: Variables.PrimaryColor,
        fontSize: 16,
        borderRadius: 10,
        marginTop: 25,
        height: 40,
        padding: 5,
    },

    FormError: {
        color: Variables.DangerColor,
        fontWeight: 600,
    },

    FormSuccess: {
        color: Variables.SuccessColor,
        fontWeight: 600,
    },

    forgetCode: {
        fontSize: 16,
        lineHeight: 24,
        marginTop: 15,
    },

    resendButton: {
        backgroundColor: Variables.PrimaryColorOpacity,
        alignSelf: 'flex-start',
        fontSize: 18,
        color: Variables.PrimaryColor,
        padding: 10,
        borderRadius: 25,
        paddingLeft: 25,
        paddingRight: 25,
        marginTop: 10
    },

    resendButtonSubmit: {
        position: "absolute",
        bottom: 10,
        left: 0,
        width: '100%',
        paddingLeft: 15,
        paddingRight: 15,
    },

    resendButtonSubmitText: {
        backgroundColor: Variables.PrimaryColor,
        fontSize: 18,
        textAlign: "center",
        color: "white",
        padding: 10,
        borderRadius: 25,
        width: '100%',
    }


});

export default style;
