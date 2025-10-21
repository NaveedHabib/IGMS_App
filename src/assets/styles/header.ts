import { StyleSheet } from "react-native";
import Variables from "../../../modules/Variables";

const style = StyleSheet.create({
    HeaderWrap: {
        flex: 1,
    },
    HeaderContainer: {
        position: "absolute",
        top: 0,
        backgroundColor: Variables.PrimaryColor,
        width: "100%",
        padding: 15,
        paddingTop: 8,
        paddingBottom: 8,
    },

    backContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },

    backIcon: {
        width: 30,
        height: 30,
        marginRight: 15,
    },
    backLink: {
        fontSize: 18,
        fontWeight: "bold",
        color: "white",
    },

})

export default style;