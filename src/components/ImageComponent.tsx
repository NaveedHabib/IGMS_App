import { Image, Text, View } from "react-native";
import style from "../assets/styles/partners";
import Helpers from "../../modules/Helpers";

export function BoxImage(logo: any, name: any) {

    return (
        <View style={style.partnerImageWrap}>
            {logo ? (
                <Image
                    source={{ uri: logo }}
                    style={style.partnerImage}
                />
            ) : (
                <Text style={style.partnerImageText}>{Helpers.GetImageThumbail(name)}</Text>
            )}
        </View>
    )
}


export function RoundImage(logo: any, name: any) {

    return (
        <View style={style.profilePictureWrap}>
            {logo ? (
                <Image
                    source={{ uri: logo }}
                    style={style.profilePicture}
                />
            ) : (
                <Text style={style.ProfilePictureText}>{Helpers.GetImageThumbail(name)}</Text>
            )}
        </View>
    )
}