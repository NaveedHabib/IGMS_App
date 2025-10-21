import { StyleSheet } from "react-native";
import Variables from "../../../modules/Variables";

const style = StyleSheet.create({
    PageWrap: {
        flex: 1,
        backgroundColor: "white",
    },

    MeetingWrap: {
        padding: 15,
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

    filterField: {
        borderWidth: 1,
        borderColor: "silver",
        padding: 8,
        fontSize: 16,
        borderRadius: 5,
        marginBottom: 15,
    },

    filterFieldText: {
        fontSize: 16,
    },

    label: {
        fontSize: 14,
        fontWeight: 600,
        marginBottom: 5,
        paddingLeft: 1,
    },

    TimeFlex: {
        flexDirection: 'row',
        alignItems: 'center',
    },

    TimeWrap: {
        width: "50%",
    },

    meetingButton: {
        backgroundColor: Variables.PrimaryColor,
        color: "white",
        borderRadius: 5,
        padding: 10,
        textAlign: "center",
        fontSize: 16,
    },

    errorMessage: {
        color: Variables.DangerColor,
        marginBottom: 15,
        fontSize: 16,
    }
});

export default style;