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
        width: "100%",
        position: "absolute",
        bottom: 0,
        backgroundColor: Variables.White,
        paddingVertical: 30,
        paddingHorizontal: 15,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        maxHeight: "80%",
    },

    modelFilterWrap: {
        textAlign: "left",
        width: "100%"
    },

    modelCloseWrap: {
        flexDirection: "row",
        borderBottomWidth: 1,
        borderColor: Variables.TextFieldColor,
        paddingBottom: 15,
        marginBottom: 15,
        alignItems: "center",
    },

     modelFilterHeading: {
        flex: 1,
        fontWeight: 600,
        fontSize: Variables.BigTextSize,
    },

    modelClose: {
        height: 30, 
        width: 40,  
        flexDirection: "row", 
        justifyContent: "flex-end",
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
     ApplyButtonWrap: {
       flexDirection: "row", 
       justifyContent: "flex-end", 
       marginTop: 30
    },
    ApplyButton: {
        borderWidth: 1,
        borderRadius: 25, 
        paddingHorizontal: 15, 
        paddingVertical: 5
    },
    closeButtonText: {
        color: "#fff",
        fontSize: 16,
    },

})

export default modalstyle;