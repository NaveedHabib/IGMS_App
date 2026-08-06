import { Animated, Button, Image, Text, TouchableOpacity, View } from "react-native"
import Variables from "../../modules/Variables"
import { useState } from "react";
import Translation from "../../modules/Translation";

export default function SplashContentComponent(props: any) {
    const [ratio, setRatio] = useState(1);
    return (
        <View style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            // transform: [{ translateY: -50 }],
        }}>
            {
                props.event.Logo && (
                    <Image
                        style={{ width: 185, height: 185 / ratio, resizeMode: "contain", marginBottom: 15 }}
                        source={{ uri: props.event.Logo }}
                        onLoad={(e) => {
                            const { width, height } = e.nativeEvent.source;
                            setRatio(width / height);
                        }}
                    />
                )
            }
            <Text style={{ color: Variables.White, marginBottom: 20, paddingHorizontal: 10, textAlign: "center", fontSize: Variables.SemiBigTextSize, lineHeight: 25 }}>{Translation.getText(props.event.Slogan, props.translations, props.language)}</Text>

            <View style={{ flexDirection: "row", alignItems: "stretch", width: "100%", paddingHorizontal: 10 }}>
                <Text style={{ color: Variables.White, flex: 1, textAlign: "right", fontSize: Variables.PrimaryTextSize }}>{Translation.getText(props.event.Time, props.translations, props.language)}</Text>
                <View
                    style={{
                        width: 1,
                        backgroundColor: Variables.White,
                        marginHorizontal: 8,
                    }}
                />
                <Text style={{ color: Variables.White, flex: 1, textAlign: "left", fontSize: Variables.PrimaryTextSize }}>{Translation.getText(props.event.Location, props.translations, props.language)}</Text>
            </View>

        </View>
    )
}