import AsyncStorage from "@react-native-async-storage/async-storage";
import Globals from "./Globals";
import axios from "axios";

export default class Helpers {
    static GetLoggedData = async () => {
        try {
            const value = await AsyncStorage.getItem(Globals.COOKIE_ID);

            if (value) {
                return JSON.parse(value);
            }
        } catch (error) {
            console.error("Error getting logged data", error);
        }
        return null;
    };

    static GetFCMData = async () => {
        try {
            const value = await AsyncStorage.getItem(Globals.FCM_ID);

            if (value) {
                return value;
            }
        } catch (error) {
            console.error("Error getting logged data", error);
        }
        return null;
    };

    static cleanHTML = (rawHTML: string): string => {
        if (!rawHTML) return '';

        let cleaned = rawHTML;

        // Remove Word/Outlook tags and empty spans/divs
        cleaned = cleaned.replace(/<o:p[^>]*>.*?<\/o:p>/gi, '');
        cleaned = cleaned.replace(/<font[^>]*>/gi, '').replace(/<\/font>/gi, '');
        cleaned = cleaned.replace(/<span[^>]*>/gi, '').replace(/<\/span>/gi, '');
        cleaned = cleaned.replace(/<div[^>]*>/gi, '<p>').replace(/<\/div>/gi, '</p>');

        // Remove classes/styles
        cleaned = cleaned.replace(/ class="[^"]*"/gi, '');
        cleaned = cleaned.replace(/ style="[^"]*"/gi, '');

        // Replace &nbsp; with space
        cleaned = cleaned.replace(/&nbsp;/gi, ' ');

        // Remove empty paragraphs
        cleaned = cleaned.replace(/<p>\s*<\/p>/gi, '');
        cleaned = cleaned.replace(/<p>(\s*<p>\s*<\/p>\s*)+<\/p>/gi, '');

        // Remove empty list items
        cleaned = cleaned.replace(/<li[^>]*>\s*<\/li>/gi, '');

        cleaned = cleaned.replace(/<p><\/p>/gi, '');
        cleaned = cleaned.replace(/<li><\/li>/gi, '');
        cleaned = cleaned.replace(/<ul><\/ul>/gi, '');

        // Remove normal empty <p>
        cleaned = cleaned.replace(/<p>\s*<\/p>/gi, '');

        // Remove nested empty <p>
        cleaned = cleaned.replace(/<p>(\s*<p>\s*<\/p>\s*)+<\/p>/gi, '');
        cleaned = cleaned.replace(/<p><p><\/p><\/p>/gi, '');

        // Convert all <p> and </p> to <span>
        cleaned = cleaned.replace(/<p[^>]*>/gi, '<span>');
        cleaned = cleaned.replace(/<\/p>/gi, '</span>');

        // Trim extra spaces
        cleaned = cleaned.trim();

        return cleaned;
    }

    static ConvertStringToDate = (d: string): Date => {
        // Assuming response.StartTime is like "4/2/2025, 11:48:59 AM"
        var formattedStartTime = d.replace(",", "").trim();

        formattedStartTime = formattedStartTime.replace(/\u202F/g, ' ');
        // Now split into date and time
        var parts = formattedStartTime.split(" ");

        // Reformat it into a more ISO-friendly format (e.g., "2025-04-02T11:48:59 AM")
        var parts = formattedStartTime.split(" ");
        var dateParts = parts[0].split("/"); // MM/DD/YYYY
        var timeParts = parts[1].split(":"); // HH:MM:SS
        var ampm = parts[2];

        // Convert to 24-hour format if AM/PM is present
        if (ampm === "PM" && parseInt(timeParts[0], 10) !== 12) {
            timeParts[0] = (parseInt(timeParts[0], 10) + 12).toString();  // Convert PM hour to 24-hour format
        } else if (ampm === "AM" && parseInt(timeParts[0], 10) === 12) {
            timeParts[0] = "00";  // Midnight case
        }

        // Create the final formatted string for Date constructor
        var isoFormattedDate = `${dateParts[2]}-${dateParts[0].padStart(2, '0')}-${dateParts[1].padStart(2, '0')}T${timeParts[0]}:${timeParts[1]}:${timeParts[2]}`;
        var date = new Date(isoFormattedDate);

        return date;
    }

    // static agendaTimeFormat = (time: string): string => {
    //     const [hours, minutes] = time.split(":");
    //     const h = Number(hours);

    //     const ampm = h >= 12 ? "pm" : "am";
    //     const formattedHour = h % 12 || 12;

    //     return `${formattedHour}:${minutes} ${ampm}`;
    // }

    static agendaTimeFormat = (
    time: string,
    language: string
): string => {
    const [hours, minutes] = time.split(":");
    const h = Number(hours);

    const isArabic = language.startsWith("ar");
    const ampm = h >= 12
        ? (isArabic ? "م" : "PM")
        : (isArabic ? "ص" : "AM");

    const formattedHour = h % 12 || 12;

    return `${formattedHour}:${minutes} ${ampm}`;
};

  static dateFormat = (
    dateStr: string,
    language: string
): string => {
    if(language == "en-US"){
        language = "en-GB";
    }
    const date = new Date(dateStr);

    return date.toLocaleDateString(language, {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

    // static fullDateTimeFormat = (dateStr: Date | string): string => {
    //     const date = new Date(dateStr); // auto converts UTC to device local

    //     const dateOptions: Intl.DateTimeFormatOptions = {
    //         day: "2-digit",
    //         month: "short",
    //         year: "numeric",
    //     };

    //     const timeOptions: Intl.DateTimeFormatOptions = {
    //         hour: "2-digit",
    //         minute: "2-digit",
    //         hour12: true,
    //     };

    //     const formattedDate = date.toLocaleDateString("en-GB", dateOptions);
    //     const formattedTime = date.toLocaleTimeString([], timeOptions).toLowerCase();

    //     return `${formattedDate}, ${formattedTime}`;
    // };

    static fullDateTimeFormat = (dateStr: Date | string): string => {
        const date = new Date(dateStr); // auto converts UTC to device local
        const now = new Date();

        // Remove time part for accurate day comparison
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());

        const diffInMs = today.getTime() - target.getTime();
        const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

        const timeOptions: Intl.DateTimeFormatOptions = {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        };

        const formattedTime = date
            .toLocaleTimeString([], timeOptions)
            .toLowerCase();

        // Today
        if (diffInDays === 0) {
            return `${formattedTime}`;
        }

        // Yesterday
        if (diffInDays === 1) {
            return `Yesterday, ${formattedTime}`;
        }

        // 2–4 days ago → show day name
        if (diffInDays >= 2 && diffInDays <= 4) {
            const dayName = date.toLocaleDateString("en-GB", { weekday: "long" });
            return `${dayName}, ${formattedTime}`;
        }

        // Default format
        const dateOptions: Intl.DateTimeFormatOptions = {
            day: "2-digit",
            month: "short",
            year: "numeric",
        };

        const formattedDate = date.toLocaleDateString("en-GB", dateOptions);

        return `${formattedDate}, ${formattedTime}`;
    };

    static formatTime = (d: string): string => {
        if (d.includes("T")) {
            const date = new Date(d);
            let hours = date.getHours();
            let minutes = date.getMinutes();
            let ampm = hours >= 12 ? 'PM' : 'AM';

            // Convert 24-hour format to 12-hour format
            hours = hours % 12;
            hours = hours ? hours : 12; // The hour '0' should be '12'

            // Ensure minutes are always two digits (e.g., 03 instead of 3)
            const minutesStr = minutes < 10 ? `0${minutes}` : minutes;

            return `${hours}:${minutesStr} ${ampm}`;
        }
        else if (d.includes(",")) {
            var split = d.split(",");

            var timeParts = split[1].trim().split(":");

            var formattedTime = "";
            if (timeParts[2].includes("AM") || timeParts[2].includes("PM")) {
                var ampm = "";
                if (timeParts[2].includes("AM")) {
                    ampm = "AM";
                }
                if (timeParts[2].includes("PM")) {
                    ampm = "PM";
                }
                formattedTime = `${timeParts[0]}:${timeParts[1]} ${ampm}`;
            }
            else {
                var ampm = Number(timeParts[0]) >= 12 ? 'PM' : 'AM';

                var hours = Number(timeParts[0]) % 12 || 12;

                formattedTime = `${hours}:${timeParts[1]} ${ampm}`;
            }

            return formattedTime;
        }
        else {
            const date = new Date();
            let hours = date.getHours();
            let minutes = date.getMinutes();
            let ampm = hours >= 12 ? 'PM' : 'AM';

            // Convert 24-hour format to 12-hour format
            hours = hours % 12;
            hours = hours ? hours : 12; // The hour '0' should be '12'

            // Ensure minutes are always two digits (e.g., 03 instead of 3)
            const minutesStr = minutes < 10 ? `0${minutes}` : minutes;

            return `${hours}:${minutesStr} ${ampm}`;
        }
    };

    static GetFCMAccessToken = async (eventId: string): Promise<string> => {
        try {
            const response = await axios.get(`${Globals.API_URL}Notification/GetAccessToken?eventid=${eventId}`);
            return response.data;
        } catch (error) {
            console.error("Error fetching FCM access token:", error);
            return "";
        }
    };

    static limitText(message: string, maxLength: number = 50): string {
        if (!message) return message;
        return message.length > maxLength ? message.substring(0, maxLength - 3) + "..." : message;
    }

    static GetImageThumbail = (name: string): string => {
        if (name) {
            const words = name.trim().split(/\s+/); // Split by spaces
            if (words.length === 1) {
                return words[0].slice(0, 2).toUpperCase(); // Take first two letters if only one word
            }
            return (words[0][0] + words[1][0]).toUpperCase(); // Take first letter of first two words
        }
        else {
            return name;
        }
    };
}

