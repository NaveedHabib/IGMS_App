import { StyleSheet } from "react-native";
import Variables from "../../../modules/Variables";

const style = StyleSheet.create({
    DashboardWrap: {
        flex: 1,
        backgroundColor: "white",
    },

    BannerWrap: {
        width: "100%",
        position: "relative",
        marginBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: Variables.PrimaryColorOpacity,
    },

    Banner: {
        width: "100%",
        height: 200,
        objectFit: "cover",
    },

    BannerTextWrap: {
        position: "absolute",
        left: 25,
        top: "50%",
        transform: "translate(0, -50%)",
        zIndex: 1,
    },

    BannerText: {
        color: Variables.PrimaryColor,
        fontSize: 25,
        fontWeight: "bold",
    },

    DashboardItemWrap: {
        paddingHorizontal: 15,
        paddingVertical: 10,
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "flex-start",
    },

    DashboardItemsWrap: {
        backgroundColor: "white",
        width: "33.33%",
        padding: 5,
    },

    DashboardItem: {
        width: "100%",
        paddingHorizontal: 10,
        paddingTop: 25,
        paddingBottom: 12,
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        borderRadius: 12,

        borderWidth: 1,            // ✅ Add this
        borderColor: "#ccc",       // ✅ And this

        // iOS shadow
        shadowColor: "#00000056",
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.08,
        shadowRadius: 6,

        // Android shadow
        elevation: 3,
    },

    DashboardImage: {
        width: 50,
        height: 50,
        objectFit: "contain",
        margin: "auto",
    },

    DashboardText: {
        textAlign: "center",
        marginTop: 5,
        color: "black",
        height: 38,
        fontSize: 12,
        verticalAlign: "middle",
    },

    FloorPlanWrap: {
        flex: 1,
        backgroundColor: "white",
    },

    FloorPlan: {
        width: "100%",
        height: 500,
        objectFit: "contain",
    }
})

export default style;