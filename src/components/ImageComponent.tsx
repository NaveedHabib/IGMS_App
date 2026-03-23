import { Image, Text, View } from "react-native";
import style from "../assets/styles/partners";
import Helpers from "../../modules/Helpers";

export function BoxImage(logo: any, name: any, width = 85, height = 85) {

    return (
        <View style={[style.partnerImageWrap, {height: height, width: width}]}>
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


export function RoundImage(logo: any, name: any, dimension: number = 120) {

    return (
        <View style={[style.profilePictureWrap,{height: dimension, width: dimension}]}>
            {logo ? (
                <Image
                    source={{ uri: logo }}
                    style={[style.profilePicture,{height: dimension, width: dimension}]}
                />
            ) : (
                <Text style={style.ProfilePictureText}>{Helpers.GetImageThumbail(name)}</Text>
            )}
        </View>
    )
}