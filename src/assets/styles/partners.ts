import { StyleSheet } from "react-native";
import Variables from "../../../modules/Variables";

const style = StyleSheet.create({
    PageWrap: {
        flex: 1,
        paddingTop: 20,
    },

    PageFilterWrap: {
        paddingHorizontal: 15,
        marginBottom: 20,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },

    PageFilterField: {
        padding: 5,
        fontSize: Variables.SecondaryTextSize,
        borderRadius: 5,
        height: 40,
        flex: 1,
        color: Variables.Black,
    },

    PageFilterButtonWrap: {
        width: "35%",
        backgroundColor: Variables.PrimaryColor,
        borderRadius: 50,
        padding: 8,
        height:37,
        marginRight: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
    },

    PageFilterButtonText: {
        color: "white",
        textAlign: "center",
        fontSize: Variables.SecondaryTextSize,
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
        backgroundColor: Variables.White,
        borderColor: Variables.TextFieldColor,
        borderWidth: 2,
        borderRadius: 100,
        overflow: "hidden",
        margin: "auto",
    },

    ProfilePictureText: {
        fontSize: Variables.BigTextSize,
        fontWeight: 600,
        color: Variables.PrimaryColor
    },

    profilePicture: {
        width: 120,
        height: 120,
        margin: "auto",
        objectFit: "cover",
        borderColor: Variables.TextFieldColor,
    },

    partnerCategoryWrap: {
    },

    partnerCategoryText: {
        color: Variables.Black,
        fontWeight: 600,
        fontSize: Variables.PrimaryTextSize,
    },

    partnerContentWrap: {
        paddingHorizontal: 15,
    },

    partnerContentCategoryWrap: {
        paddingLeft: 15,
        paddingRight: 15,
        marginTop: 15,
    },

    partnerWrap: {
        backgroundColor: Variables.PrimaryColorOpacity,
        paddingVertical: 10,
        paddingHorizontal: 15,
        borderRadius: 15,
        flexDirection: 'row',
        alignItems: "center",
        marginBottom: 15,
        gap: 5,
    },

    partnerImageWrap: {
        width: 85,
        height: 85,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: Variables.TextFieldColor,
        backgroundColor: Variables.White,
        padding: 5,
        position: "relative",
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: "center",
        margin: "auto",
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
        padding: 5,
        flex: 1,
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
        fontSize: Variables.SecondaryTextSize,
    },

    partnerContentSubName: {
        fontSize: Variables.SmallTextSize,
        color: Variables.PlaceHolderColor,
    },

    PartnerDetailContentWrap: {
        paddingHorizontal: 15,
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
        fontSize: Variables.BigTextSize,
        marginBottom: 5,
        marginTop: 5,
    },

    PartnerDetailSubHeading: {
        textAlign: "center",
        fontSize: Variables.SecondaryTextSize,
        marginBottom: 5,
    },

    PartnerDetailLabel: {
        color: Variables.PrimaryColor,
        fontWeight: 600,
        marginBottom: 5,
        fontSize: Variables.PrimaryTextSize,
    },

    PartnerDetailValue: {
        fontSize: Variables.SecondaryTextSize,
        marginBottom: 20,
    },


    AgendaContentWrap: {
        padding: 15,
        borderWidth: 1,
        borderColor: Variables.TextFieldColor,
        borderRadius: 12,
        position: "relative",
        marginTop: 5,
        marginBottom: 10,
        backgroundColor: "#FAFAFA",
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "flex-start",
        gap: 10,
    },

     MeetingContentWrap: {
        padding: 15,
        borderWidth: 1,
        borderColor: Variables.TextFieldColor,
        borderRadius: 12,
        position: "relative",
        marginTop: 5,
        marginBottom: 10,
        backgroundColor: "#FAFAFA",
    },

    shortBookmarkWrap: {
        position: "absolute",
        top: 5,
        right: 5,
        zIndex: 1,
        width: 30,
        height: 30,
        flexDirection: "row",
        justifyContent: "flex-end"
    },

    AgendaContentTime: {
        color: Variables.Black,
        fontWeight: 600,
        fontSize: Variables.SecondaryTextSize,
    },

    AgendaContentTimeDifference: {
        marginLeft: 20,
        marginBottom: 10,
        color: Variables.BlackOpacity,
        fontSize: 12,
    },

    AgendaContentDiffernceWrapper: {
        flexDirection: 'row',
        alignItems: "flex-start",
        justifyContent: "flex-start",
        gap: 5,
    },

    meetingHost: {
        backgroundColor: Variables.White,
        fontSize: Variables.SmallTextSize,
        fontWeight: 600,
        textAlign: "center",
        width: 130,
        paddingVertical: 2,
        borderRadius: 5,
        marginTop: 10
    },

    meetingStatus: {
        backgroundColor: Variables.PrimaryColor,
        color: Variables.White,
        paddingHorizontal: 15,
        paddingVertical: 2,
        borderRadius: 5,
        fontSize: Variables.SmallTextSize,
    },

    AgendaContentName: {
        fontSize: Variables.SecondaryTextSize,
        marginBottom: 5
    },

    AgendaContentType: {
        color: Variables.PlaceHolderColor,
        fontSize: Variables.SmallTextSize,
        marginBottom: 5,
    },

    AgendaContentHeading: {
        fontSize: Variables.PrimaryTextSize,
        fontWeight: 600,
        marginBottom: 10,
    },

    AgendaContentLocationWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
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
        padding: 5,
        borderRadius: 5,
    },

    disableArrow: {
        height: 20,
        width: 20,
        objectFit: "contain"
    },

    enableArrowrap: {
        backgroundColor: Variables.PrimaryColor,
        padding: 5,
        borderRadius: 5,
    },

    enableArrow: {
        height: 20,
        width: 20,
        objectFit: "contain"
    },

    paginationPageNo: {
        fontSize: Variables.PrimaryTextSize,
        marginHorizontal: 10,
    },

    MeetingButtonWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },

    MeetingButton: {
        backgroundColor: Variables.PrimaryColor,
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 25,
        marginBottom: 20,
    },

    MeetingButtonText: {
        color: Variables.White,
        fontSize: Variables.SecondaryTextSize,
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

    editMeetingWrap: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
        borderWidth: 1,
        borderColor: Variables.PlaceHolderColor,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 5,
    },

    editMeetingText: {
        color: Variables.PlaceHolderColor,
        fontSize: Variables.SmallTextSize,
        fontWeight: 600,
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