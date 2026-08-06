import AsyncStorage from "@react-native-async-storage/async-storage";
import Globals from "./Globals";
import axios from "axios";
import { I18nManager } from "react-native";
import RNRestart from 'react-native-restart';
import { DevSettings } from "react-native";

export default class Translation {
    static changeLanguage = async (language: string) => {
        const isRTL = language === "ar-AE";

        await AsyncStorage.setItem("language", language);

        if (I18nManager.isRTL !== isRTL) {
            I18nManager.allowRTL(isRTL);
            I18nManager.forceRTL(isRTL);

            // DevSettings.reload();
            RNRestart.restart();
        } else {
            await Translation.changeLanguage(language);
        }
    };

    static getLanguage = async (): Promise<string> => {
        try {
            const language = await AsyncStorage.getItem("language");
            return language ?? "en-US"; // Default language
        } catch (error) {
            console.error("Error getting language:", error);
            return "en-US";
        }
    };

    static syncTranslations = async () => {
        try {
            // const existing = await AsyncStorage.getItem("translations");

            // // Already downloaded
            // if (existing) {
            //     return JSON.parse(existing);
            // }
            const response = await axios.get(`${Globals.API_URL}generic/GetResources`);

            await AsyncStorage.setItem(
                "translations",
                JSON.stringify(response.data)
            );

            return response.data;
        } catch (error) {
            console.error("Failed to load translations", error);
            return [];
        }
    };

    static getTranslations = async () => {
        const data = await AsyncStorage.getItem("translations");
        return data ? JSON.parse(data) : [];
    };

//     static getText = (key: any, translations: any[], language: string): string => {
// debugger
//         if (!key) {
//             return key;
//         }

//         language = language.replace("-", "_");

//         if (!translations || !translations.length) {
//             return key;
//         }

//         key = key.trim();

//         const item = translations.find((x: any) => x.Key.trim() === key);

//         if (!item) {
//             return key;
//         }

//         return item[language] || key;
//     };

static normalizeKey = (text: string): string => {
    return (text || "")
        .replace(/\r\n|\r|\n/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
};

static getText = (key: any, translations: any[], language: string): string => {
    if (!key) return key;
    if (!language) return key;

    language = language.replace("-", "_");

    if (!translations?.length) return key;

    const normalizedKey = Translation.normalizeKey(key);

    const item = translations.find(
        (x: any) => Translation.normalizeKey(x.Key) === normalizedKey
    );

    return item?.[language] || key;
};
}