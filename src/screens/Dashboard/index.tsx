import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Alert, Button, Image, Linking, Platform, SafeAreaView, ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import style from "../../assets/styles/dashboard";
import { useCallback, useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React from "react";
import axios from "axios";
import Globals from "../../../modules/Globals";
import ActiveEventModel, { EventItemModel } from "../../../sysmodels/activeEventModel";
import LoaderComponent from "../../components/LoaderComponent";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Dashboard'>;

export default function Dashboard() {

  const navigation = useNavigation<NavigationProp>();

  const [uniqueId, setUniqueId] = useState("");

  const [userId, setUserId] = useState("");

  const [ActiveEvent, setActiveEvent] = useState<ActiveEventModel>();

  const [isLoaded, setIsLoaded] = useState(false);

  const [ratio, setRatio] = useState<number | undefined>(undefined);

  useEffect(() => {
    const checkLoggedIn = async () => {
      const loggedData = await Helpers.GetLoggedData();
      if (loggedData) {
        setUserId(loggedData.id);
        setUniqueId(loggedData.uniqueId);
      } else {
        if (!navigation.isFocused()) return; // prevent loop
        navigation.replace("Events"); // use replace instead of navigate
      }
    };
    checkLoggedIn();
  }, []);

  useEffect(() => {
    if (!uniqueId) return; // only run if eventId is set
    axios.get(`${Globals.API_URL}Generic/Events?name=${Globals.App_Name}`)
      .then((r: any) => {
        const response: Array<ActiveEventModel> = r.data;
        const find = response.find(f => f.UniqueId == uniqueId);

        if (find) {
          if (find.Banner) {
            Image.getSize(find?.Banner, (width, height) => {
              setRatio(width / height);
            });
          }

          setActiveEvent(find);
          setIsLoaded(true);
        } else {
          if (navigation.isFocused()) {
            navigation.replace("Events");
          }
        }
      });
  }, [uniqueId]);

  return (
    <>
        <View
          style={{
            backgroundColor: ActiveEvent?.PrimaryColor
          }}
        >
          <StatusBar
            barStyle="default"
            backgroundColor={ActiveEvent?.PrimaryColor} // Android only
            translucent={false}
          />
        </View>
        
      <View style={style.DashboardWrap}>
        <ScrollView>

          {
            ActiveEvent?.Banner && (
              <View style={style.BannerWrap}>
                <Image
                  source={{ uri: ActiveEvent.Banner }}
                  style={{
                    width: "100%",
                    aspectRatio: ratio,   // auto height based on actual image
                    resizeMode: "cover"
                  }}
                />
              </View>
            )
          }

          <View style={style.DashboardItemWrap}>
            {
              ActiveEvent?.Items.map((m: any) => {
                var item: EventItemModel = m;
                if (item.footer == false) {
                  return (
                    <View key={item.Id} style={style.DashboardItemsWrap}>
                      <TouchableOpacity style={style.DashboardItem}
                        onPress={() => {
                          if (item.Link) {
                            if (item.external) {
                              Linking.openURL(item.Link)
                            }
                            else if (item.iframe) {
                              navigation.replace("IframeScreen", { id: item.Id });
                            }
                            else {
                              navigation.replace(item.Link);
                            }
                          }
                        }}
                      >
                        {item.Icon && (
                          <Image
                            source={{ uri: item.Icon }}
                            style={{ width: 40, height: 40 }}
                          />
                        )}
                        <Text style={style.DashboardText}>{item.Name}</Text>
                      </TouchableOpacity>
                    </View>
                  )
                }
              })
            }
          </View>

        </ScrollView>

        {
          !isLoaded && (
            <LoaderComponent />
          )
        }

        <FooterComponent userId={userId} activeEvent={ActiveEvent} />

      </View>



    </>

  )
}