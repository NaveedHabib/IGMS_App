import { Platform, StatusBar, StyleSheet } from "react-native";
import Variables from "../../../modules/Variables";

const styles = StyleSheet.create({
    picker: {
        width: 250,
        height: 50,
        borderWidth: 1,
        borderColor: "black",
    },

     screenWrapper: {
        flex: 1, 
        backgroundColor: Variables.White
    },

     screenHeader: {
        paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 44,
        marginBottom: 180
    },

    tabWrapper: {
        flexDirection: "row", 
        alignSelf: "flex-start", 
        padding: 5, 
        paddingRight: 0,
        borderRadius: 25, 
        borderWidth: 1, 
        borderColor: Variables.PrimaryColor,
        overflow: "hidden"
    },

      tabWrapperBlock: {
        flexDirection: "row", 
        padding: 5, 
        paddingRight: 0,
        borderRadius: 25, 
        borderWidth: 1, 
        borderColor: Variables.PrimaryColor,
        overflow: "hidden"
    },

    tab: {
        borderRadius: 25, 
        backgroundColor: Variables.PrimaryColor, 
        color: Variables.White, 
        paddingHorizontal: 15, 
        paddingVertical: 10
    },

    btn:{
        backgroundColor: Variables.PrimaryColor, 
        color: Variables.White, 
        paddingHorizontal: 25, 
        paddingVertical: 8, 
        borderRadius: 25
    },

    icon: {
        width: 30,
        height: 30,
    },
});

export default styles;