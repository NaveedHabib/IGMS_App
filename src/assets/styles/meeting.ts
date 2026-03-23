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

     KeyboardClose: {
          position: "absolute",
        bottom: 0,
        width: "100%"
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
        borderColor: Variables.TextFieldColor,
        paddingHorizontal: 15,
        fontSize: Variables.SecondaryTextSize,
        color: Variables.Black,
        height: 40,
        borderRadius: 25,
        marginBottom: 20,
    },

    filterFieldText: {
        fontSize: Variables.SecondaryTextSize,
    },

    label: {
        fontSize: Variables.SecondaryTextSize,
        color: Variables.PlaceHolderColor,
        fontWeight: 600,
        marginBottom: 10,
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
        color: Variables.White,
        paddingVertical: 10,
        borderRadius: 25,
        marginBottom: 20,
        width: 200,
    },

    errorMessage: {
        color: Variables.DangerColor,
        marginBottom: 20,
        fontSize: Variables.SecondaryTextSize,
    },
});

export default style;