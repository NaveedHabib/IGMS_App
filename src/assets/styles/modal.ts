import { StyleSheet } from "react-native";
import Variables from "../../../modules/Variables";

const modalstyle = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#fff",
    },
    close: {
        position: "absolute",
        top: 10,
        right: 15,
        borderRadius: 15,
        backgroundColor: "#eee",
        width: 25,
        height: 25,
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1,
    },
    modalBackground: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0, 0, 0, 0.5)", // Dim background
    },

    filterWrap: {
        textAlign: "left",
        width: "100%"
    },

    filterItemWrap: {
        fontSize: 12,
        padding: 5,
        paddingLeft: 10,
        paddingRight: 10,
        backgroundColor: Variables.GrayOpacity,
        marginTop: 3,
        marginBottom: 3,
        borderRadius: 5
    },

    modalContainer: {
        width: 300,
        backgroundColor: "#fff",
        padding: 20,
        borderRadius: 10,
        alignItems: "center",
        elevation: 5, // Shadow for Android
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        height: "auto",
        maxHeight: 500
    },

    modelFilterWrap: {
        textAlign: "left",
        width: "100%"
    },

    modelFilterItemWrap: {
        fontSize: 12,
        padding: 5,
        paddingLeft: 10,
        paddingRight: 10,
        backgroundColor: Variables.GrayOpacity,
        marginTop: 3,
        marginBottom: 3,
        borderRadius: 5
    },

    modalText: {
        fontSize: 18,
        marginBottom: 15,
        textAlign: "center",
    },
    closeButton: {
        backgroundColor: Variables.DangerColor,
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 5,
    },
    ApplyButton: {
        backgroundColor: Variables.SuccessColor,
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 5,
    },
    closeButtonText: {
        color: "#fff",
        fontSize: 16,
    },

})

export default modalstyle;