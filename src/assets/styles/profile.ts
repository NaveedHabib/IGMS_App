import { StyleSheet } from "react-native";
import Variables from "../../../modules/Variables";

const style = StyleSheet.create({
    ProfileWrap: {
        flex: 1,
        backgroundColor: "white",
    },

    ProfileContentWrap: {
        padding: 15,
         flex: 1,
        backgroundColor: "white",
    },

    profilePictureWrap: {
        position: "relative",
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: "center",
        width: 110,
        height: 110,
        borderColor: Variables.PrimaryColor,
        borderWidth: 1,
        borderRadius: 100,
        margin: "auto",
        marginBottom: 15,
    },

    ProfilePictureText: {
        fontSize: 35,
        fontWeight: 600,
        color: Variables.PrimaryColor
    },

    profilePicture: {
        width: 110,
        height: 110,
        margin: "auto",
        objectFit: "contain",
        borderRadius: 100,
        borderWidth: 1,
        borderColor: Variables.PrimaryColor,
    },

    profileHeading: {
        fontWeight: 600,
        fontSize: 20,
        textAlign: "center",
    },

    profileSubHeading: {
        fontSize: 18,
        textAlign: "center",
        marginBottom: 15,
    },

    profileTabRow: {
        flexDirection: 'row',
        justifyContent: "space-between",
        marginTop: 25,
    },

     profileTabItemWrap: {
        backgroundColor: Variables.BlueOpacity,
        padding: 10,
        borderRadius: 15,
        width: "100%",
        paddingTop: 5,
    },

    profileQrTabItemWrap: {
        backgroundColor: Variables.SuccessColorOpacity,
        padding: 10,
        borderRadius: 15,
        width: "100%",
        paddingTop: 5,
    },

    profileTabItemWrapRed: {
        backgroundColor: Variables.DangerColorOpacity,
        padding: 10,
        borderRadius: 15,
        width: "100%",
        paddingTop: 5,
    },

    profileTabItem: {
        width: "33.33%",
        alignItems: "center",
        padding: 8,
    },

    profileTabIcon: {
        width: 40,
        objectFit: "contain",
        margin: "auto",
        height: 65,
    },

    profileTabText: {
        fontWeight: 600,
        fontSize: 12,
        textAlign: "center",
        marginTop: 5,
    },

    FormGroup: {
        borderBottomWidth: 1,
        paddingTop: 15,
        paddingBottom: 15,
    },

    FormLabel: {
        fontWeight: 600,
        marginBottom: 5,
        fontSize: 16,
        paddingLeft: 15,
        paddingRight: 15,
    },

    FormValue: {
        fontSize: 16,
        paddingLeft: 15,
        paddingRight: 15,
    }
})

export default style;