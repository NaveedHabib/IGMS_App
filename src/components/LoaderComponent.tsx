import { Animated, Button, Image, Text, TouchableOpacity, View } from "react-native"
import styles from "../assets/styles/loader";
import FastImage from "react-native-fast-image";

export default function LoaderComponent() {

    return (
        <View style={styles.loaderWrapper}>
          {/* <Image style={styles.loader} source={require("../assets/imgs/gif/dot-bricks.gif")} /> */}

            <FastImage
                source={require("../assets/imgs/gif/dot-bricks.gif")}
                style={styles.loader}
                resizeMode={FastImage.resizeMode.contain}
            />
        </View>
    )
}