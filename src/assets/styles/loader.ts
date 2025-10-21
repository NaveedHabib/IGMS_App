import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
    loaderWrapper: {
        position: "absolute",
        zIndex: 100,
        height: "100%",
        width: "100%",
        backgroundColor: "white",
        justifyContent: "center",
        alignItems: "center",
    },
    loader: {
        width: 50,
        height: 50,
    },
});

export default styles;
