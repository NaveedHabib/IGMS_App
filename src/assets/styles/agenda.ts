import { StyleSheet } from "react-native";
import Variables from "../../../modules/Variables";

const style = StyleSheet.create({
    PageWrap: {
        flex: 1,
        backgroundColor: "white",
    },

    FilterContentWrap: {
        padding: 15,
        borderBottomWidth: 8,
        borderColor: Variables.GrayOpacity,
        flexDirection: 'row',
        alignItems: 'center',
    },

    agendaFilterWrap: {
        textAlign: "left",
        width: "100%"
    },

    agendaFilterItemWrap: {
        fontSize: 12,
        padding: 5,
        paddingLeft: 10,
        paddingRight: 10,
        backgroundColor: Variables.GrayOpacity,
        marginTop: 3,
        marginBottom: 3,
        borderRadius: 5
    },

    filterWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: "flex-start",
    },

    filterField: {
        borderWidth: 1,
        borderColor: "silver",
        padding: 8,
        fontSize: 16,
        alignItems: "center",   // horizontal center
        justifyContent: "center", // vertical center
    },

    filterBookmarkWrap: {
        borderWidth: 1,
        borderColor: "silver",
        textAlign: "center",
        padding: 7,
    },

    filterBookmark: {
        height: 25,
        width: 25,
        margin: "auto"
    },

    AgendaContentWrap: {
        padding: 15,
        borderTopWidth: 8,
        borderBottomWidth: 8,
        borderColor: Variables.GrayOpacity,
        position: "relative",
    },

    shortBookmarkWrap: {
        position: "absolute",
        top: 15,
        right: 15,
    },

    AgendaContentTime: {
        color: Variables.PrimaryColor,
        marginBottom: 10,
    },

    AgendaContentName: {
        fontSize: 14,
    },

    AgendaDetailWrap: {
        flex: 1,
        backgroundColor: "white",
        padding: 15,
    },

    AgendaDetailHeading: {
        textAlign: "center",
        fontWeight: 600,
        fontSize: 16,
        marginBottom: 20,
    },

    AgendaDetailLabel: {
        color: Variables.PrimaryColor,
        marginBottom: 5,
        fontSize: 14,
    },

    AgendaDetailValue: {
        fontSize: 14,
        marginBottom: 20,
    },

    speakerWrap: {
        backgroundColor: Variables.PrimaryColorOpacity,
        padding: 10,
        borderRadius: 10,
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 5,
        marginBottom: 10,
    },

    speakerImageWrap: {
        width: 85,
        height: 85,
        borderRadius: 5,
        backgroundColor: "white",
        padding: 5
    },

    speakerImage: {
        width: "100%",
        height: "100%",
        objectFit: "contain",
    },

    // speakerImage: {
    //     width: 85,
    //     height: 85,
    //     objectFit: "contain",
    //     borderWidth: 1,
    //     borderColor: Variables.PrimaryColor,
    //     borderRadius: 5,
    //     backgroundColor: "white",
    //     padding: 5
    // },

    speakerContentWrap: {
        padding: 10,
        width: "100%",
        paddingRight: 85
    },

    speakerContentName: {
        fontWeight: 600,
        fontSize: 14,
        marginBottom: 3,
    },

    speakerContentDesignation: {
        fontWeight: 600,
        fontSize: 12,
        color: Variables.BlackOpacity,
    }

})

export default style;