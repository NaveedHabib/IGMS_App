import { StyleSheet } from "react-native";
import Variables from "../../../modules/Variables";

const style = StyleSheet.create({
    PageWrap: {
        flex: 1,
        backgroundColor: "white",
    },

    PageFilterWrap: {
        padding: 15,
        flexDirection: 'row',
        alignItems: 'center',
    },

    PageFilterField: {
        width: "65%",
        borderWidth: 1,
        borderColor: "silver",
        padding: 5,
        fontSize: 16,
        borderRadius: 5,
        height: 40,
    },

    PageFilterButtonWrap: {
        width: "35%",
        paddingLeft: 15,
    },

    PageFilterButtonText: {
        backgroundColor: Variables.PrimaryColor,
        color: "white",
        width: "100%",
        textAlign: "center",
        fontSize: 16,
        borderRadius: 5,
        padding: 8,
    },

    PageFilterCategoryWrap: {
        paddingLeft: 15,
        paddingRight: 15,
    },

    PageFilterCategoryLabel: {
        marginBottom: 5
    },

    PageFilterCategoryButtonText: {
        backgroundColor: Variables.GrayOpacity,
        borderWidth: 1,
        borderColor: "silver",
        width: "100%",
        textAlign: "left",
        fontSize: 16,
        borderRadius: 5,
        padding: 8,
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

     agendaFilterWrap: {
        textAlign: "left",
        width: "100%"
    },
    
    profilePictureWrap: {
        position: "relative",
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: "center",
        width: 120,
        height: 120,
        borderColor: Variables.PrimaryColor,
        borderWidth: 1,
        borderRadius: 100,
        overflow: "hidden",
        margin: "auto",
        marginBottom: 15,
    },

    ProfilePictureText: {
        fontSize: 35,
        fontWeight: 600,
        color: Variables.PrimaryColor
    },

    profilePicture: {
        width: 120,
        height: 120,
        margin: "auto",
        objectFit: "cover",
        borderColor: Variables.PrimaryColor,
    },

    partnerCategoryWrap: {
    },

    partnerCategoryText: {
        padding: 15,
        paddingLeft: 20,
        paddingRight: 20,
        backgroundColor: Variables.PrimaryColor,
        color: "white",
        fontWeight: 600,
        fontSize: 14,
    },

    partnerContentWrap: {
        paddingLeft: 15,
        paddingRight: 15,
    },

    partnerContentCategoryWrap: {
        paddingLeft: 15,
        paddingRight: 15,
        marginTop: 15,
    },

    partnerWrap: {
        backgroundColor: Variables.PrimaryColorOpacity,
        padding: 10,
        borderRadius: 10,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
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
        top: 10,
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

    partnerDetailImageWrap: {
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

    partnerDetailImageText: {
        fontSize: 35,
        fontWeight: 600,
        color: Variables.PrimaryColor
    },

    PartnerDetailPicture: {
        width: 110,
        height: 110,
        margin: "auto",
        objectFit: "cover",
        borderRadius: 100,
        borderWidth: 1,
        borderColor: Variables.PrimaryColor,
    },

    PartnerDetailCategory: {
        color: Variables.SuccessColor,
        textAlign: "center",
        marginBottom: 20,
        fontSize: 16,
    },

    PartnerDetailHeading: {
        textAlign: "center",
        fontWeight: 600,
        fontSize: 16,
        marginBottom: 5,
    },

    PartnerDetailSubHeading: {
        textAlign: "center",
        fontSize: 14,
        marginBottom: 5,
    },

    PartnerDetailLabel: {
        color: Variables.PrimaryColor,
        marginBottom: 5,
        fontSize: 16,
    },

    PartnerDetailValue: {
        fontSize: 14,
        marginBottom: 20,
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

    AgendaContentTimeDifference: {
        marginLeft: 20,
        marginBottom: 10,
        color: Variables.BlackOpacity,
        fontSize: 12,
    },

    AgendaContentDiffernceWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
    },

    meetingHost: {
        backgroundColor: Variables.BlackOpacity,
        color: "white",
        width: 120,
        textAlign: "center",
        paddingTop: 5,
        paddingBottom: 5,
        borderRadius: 5,
        marginBottom: 10,
        fontSize: 12,
    },

    meetingStatus: {
        position: "absolute",
        top: 10,
        right: 15,
        backgroundColor: Variables.PrimaryColor,
        color: "white",
        padding: 5,
        paddingLeft: 15,
        paddingRight: 15,
        borderRadius: 5,
        fontSize: 12,
        // textTransform: "capitalize",
    },

    AgendaContentName: {
        fontSize: 14,
    },

    AgendaContentHeading: {
        fontSize: 16,
        fontWeight: 600
    },

    AgendaContentLocationWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 15
    },

    AgendaContentLocation: {
        width: 18,
        height: 18,
        objectFit: "contain",
        marginRight: 5
    },

    PaginationWrap: {
        padding: 15,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
    },

    disableArrowrap: {
        backgroundColor: "#ddd9d9",
        padding: 10,
        borderRadius: 5,
    },

    disableArrow: {
        height: 20,
        width: 20,
        objectFit: "contain"
    },

    enableArrowrap: {
        backgroundColor: Variables.PrimaryColor,
        padding: 10,
        borderRadius: 5,
    },

    enableArrow: {
        height: 20,
        width: 20,
        objectFit: "contain"
    },

    paginationPageNo: {
        fontSize: 22,
        marginLeft: 10,
        marginRight: 10,
    },

    MeetingButtonWrap: {
        paddingLeft: 15,
        paddingRight: 15,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
    },

    MeetingButton: {
        backgroundColor: Variables.PrimaryColor,
        padding: 10,
        paddingLeft: 20,
        paddingRight: 20,
        borderRadius: 5,
        marginBottom: 20,
    },

    MeetingButtonText: {
        color: "white",
        fontSize: 14,
    },

    DeleteButtonWrap: {
        backgroundColor: Variables.DangerColor,
        paddingTop: 10,
        paddingBottom: 10,
        borderRadius: 5,
    },

    ApproveButtonWrap: {
        backgroundColor: Variables.SuccessColor,
        paddingTop: 10,
        paddingBottom: 10,
        borderRadius: 5,
        width: "49%",
    },

    RejectButtonWrap: {
        backgroundColor: Variables.DangerColor,
        paddingTop: 10,
        paddingBottom: 10,
        borderRadius: 5,
        width: "49%",
    },

    DeleteButtonText: {
        color: "white",
        textAlign: "center",
        fontSize: 16,
    },

    buttonGroup: {
         flexDirection: 'row',
        alignItems: 'center',
    },

    editMeeting: {
        position: "absolute",
        top: 0,
        right: 15,
    },

    editMeetingText: {
        color: Variables.PrimaryColor,
        fontSize: 16,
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
        color: "white",
    }

})

export default style;