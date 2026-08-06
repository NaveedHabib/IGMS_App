import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Alert, Button, Image, ImageBackground, Linking, Platform, SafeAreaView, ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import style from "../../assets/styles/dashboard";
import genericStyle from "../../assets/styles/generic";
import { useCallback, useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React from "react";
import axios from "axios";
import Globals from "../../../modules/Globals";
import loginModel from "../../../sysmodels/loginModel";
import Variables from "../../../modules/Variables";
import SpeakerAPIViewModel from "../../../sysmodels/SpeakerModel";
import { BoxImage, RoundImage } from "../../components/ImageComponent";
import PartnerModel, { AllPartnersModel } from "../../../sysmodels/partnerModel";
import { ExhibitorModel } from "../../../sysmodels/ExhibitorModel";
import { RegistrantsListViewModel, RegistrantViewModel } from "../../../sysmodels/AttendeesModel";
import DashboardSkeleton from "./skeleton";
import { EventItemModel } from "../../../sysmodels/activeEventModel";
import { AgendaFiltersModel, AgendaModel } from "../../../sysmodels/AgendaModel";
import Translation from "../../../modules/Translation";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Dashboard'>;

export default function Dashboard() {

  const navigation = useNavigation<NavigationProp>();

  const [loggedData, setLoggedinData] = useState<loginModel>();

  const [loading, setLoading] = useState(true);

  const [ratio, setRatio] = useState<number | undefined>(undefined);

  const [speakers, setSpeakers] = useState<Array<SpeakerAPIViewModel>>();
  const [partners, setPartners] = useState<Array<AllPartnersModel>>();
  const [sponsors, setSponsors] = useState<Array<AllPartnersModel>>();
  const [exhibitors, setExhibitors] = useState<Array<ExhibitorModel>>();

  const [AgendaData, setAgendaData] = useState<Array<AgendaModel>>();

  const [eventTabs, setEventTabs] = useState<Array<EventItemModel>>();

  const [tabSelected, setTabSelected] = useState("");

  const [isTop, setIsTop] = useState(true);

  const handleScroll = (event: { nativeEvent: { contentOffset: { y: any; }; }; }) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    setIsTop(offsetY <= 30);
  };

  useEffect(() => {
    const checkLoggedIn = async () => {
      const loggedData: loginModel = await Helpers.GetLoggedData();
      if (loggedData) {
        setLoggedinData(loggedData);
      } else {
        if (!navigation.isFocused()) return; // prevent loop
        navigation.replace("Events"); // use replace instead of navigate
      }
    };
    checkLoggedIn();
  }, []);

  const [language, setLanguage] = useState<string>("");
  const [translations, setTranslations] = useState<any[]>([]);
  useEffect(() => {
    loadLanguage();
    loadTranslations();
  }, []);

  const loadLanguage = async () => {
    const lang = await Translation.getLanguage();
    setLanguage(lang);
  };

  const loadTranslations = async () => {
    const data = await Translation.getTranslations();
    setTranslations(data);
  };

  useEffect(() => {
    if (!loggedData) return; // only run if eventId is set

    if (loggedData.event.Banner) {
      Image.getSize(loggedData.event?.Banner, (width, height) => {
        setRatio(width / height);
      });
    }

    const findTabItems = loggedData.event.Items.filter((f) => f.HomeTabItemOrder > 0)
      .sort((a, b) => a.HomeTabItemOrder - b.HomeTabItemOrder);

    setEventTabs(findTabItems);

    if (findTabItems.length > 0) {
      setTabSelected(findTabItems[0].Link);
    }

    axios.get(`${Globals.Speakers_API_URL}website/agenda?EventId=${loggedData?.event?.EventId}&language=${language}&Featured=${true}`).then((r: any) => {
      var response: Array<AgendaModel> = r.data;

      setAgendaData(response);
    })

    axios.get(`${Globals.API_URL}Website/GetAllPartners?eventname=${loggedData.event.Name}`).then((r: any) => {
      const response: Array<AllPartnersModel> = r.data;
      setPartners(response);
    })

    axios.get(`${Globals.API_URL}Website/GetAllSponsors?eventname=${loggedData.event.Name}`).then((r: any) => {
      const response: Array<AllPartnersModel> = r.data;
      setSponsors(response);
    })

    axios.get(`${Globals.Exhibitors_API_URL}website/getexhibitors?eventid=${loggedData?.event.ExhibitorId}`).then((r: any) => {
      const response: Array<ExhibitorModel> = r.data;
      setExhibitors(response);
    })

    axios.get(`${Globals.Speakers_API_URL}website/GetFeaturedSpeakers?eventid=${loggedData.event.EventId}`).then((r: any) => {
      const response: Array<SpeakerAPIViewModel> = r.data;
      setSpeakers(response);
      setLoading(false);
    })

  }, [loggedData]);

  return (
    loading ? (
      <DashboardSkeleton />
    ) : (
      <>
        <View style={genericStyle.screenWrapper}>

          <StatusBar barStyle="dark-content" backgroundColor={isTop ? "transparent" : Variables.White} translucent />

          <ScrollView onScroll={handleScroll} contentContainerStyle={{ flexGrow: 1 }}>
            <View style={genericStyle.screenHeader}>

              <View style={style.DashboardWrap}>
                {
                  loggedData?.event?.Banner && (
                    <View style={style.BannerWrap}>
                      <Image
                        source={{ uri: Translation.getText(loggedData?.event.Banner, translations, language) }}
                        style={{
                          width: "100%",
                          aspectRatio: ratio,   // auto height based on actual image
                          resizeMode: "cover"
                        }}
                      />
                    </View>
                  )
                }


                {
                  loggedData?.event.AboutBackground && (
                    <View style={{ paddingHorizontal: 15, marginTop: 25 }}>
                      <ImageBackground
                        source={{ uri: Translation.getText(loggedData?.event.AboutBackground, translations, language) }}
                        style={{
                          width: "100%",
                          minHeight: loggedData?.event.AboutText ? undefined : 200,
                          justifyContent: "center",
                          borderRadius: 20,
                          overflow: "hidden",
                        }}
                        resizeMode="cover"
                      >

                        <View style={{ paddingHorizontal: 20, paddingVertical: 30, gap: 10, flexDirection: "row", alignItems: "center" }}>
                          {
                            loggedData.event.AboutImage && (
                              <Image
                                source={{ uri: Translation.getText(loggedData?.event.AboutImage, translations, language) }}
                                style={{ width: 100, height: 100, borderRadius: 15 }}
                              />
                            )
                          }
                          {
                            loggedData.event.AboutText && (
                              <Text style={{ fontSize: Variables.SmallTextSize, flex: 1, color: loggedData.event.AboutTextColor }}>{Translation.getText(loggedData.event.AboutText, translations, language)}</Text>
                            )
                          }
                        </View>
                      </ImageBackground>
                    </View>
                  )
                }

                {
                  speakers && speakers?.length > 0 && (
                    <View style={{ marginTop: 25 }}>
                      <ImageBackground
                        source={{ uri: Translation.getText(loggedData?.event.FeaturedSpeakersBackground, translations, language) }}
                        style={{
                          width: "100%",
                          justifyContent: "center",
                          overflow: "hidden",
                        }}
                        resizeMode="cover"
                      >
                        <View style={{ paddingLeft: 20, paddingVertical: 30 }}>
                          <Text style={{ color: loggedData?.event.FeaturedSpeakersHeadingColor, fontSize: Variables.SemiBigTextSize, marginBottom: 10, fontWeight: 600, }}>{Translation.getText("Featured Speakers", translations, language)}</Text>

                          <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                          >
                            {
                              speakers?.map((s: any, index: number) => {
                                var item: SpeakerAPIViewModel = s;
                                return (
                                  <View key={`speaker-${index}`} style={{ backgroundColor: loggedData?.event.PrimaryColorOpacity, borderRadius: 15, paddingHorizontal: 10, paddingVertical: 15, marginRight: 15, width: 200 }}>
                                    <TouchableOpacity onPress={(e) => {
                                      navigation.navigate("SpeakersDetail", { id: item.RegistrationID })
                                    }}>
                                      {
                                        RoundImage(item.Image, `${item.FirstName} ${item.LastName}`, 100)
                                      }
                                      <View style={{ overflow: "hidden", height: 75, marginTop: 15 }}>
                                        <Text style={{ fontWeight: 600, fontSize: Variables.SecondaryTextSize, textAlign: "center" }}>{item.FirstName} {item.LastName}</Text>
                                        <Text style={{ fontSize: Variables.SmallTextSize, textAlign: "center" }}>{item.Designation}</Text>
                                        <Text style={{ fontSize: Variables.SmallTextSize, textAlign: "center" }}>{item.Company}</Text>
                                      </View>
                                    </TouchableOpacity>
                                  </View>
                                )
                              })
                            }
                          </ScrollView>

                          <TouchableOpacity style={{ marginTop: 20, flexDirection: "row", justifyContent: "center" }}
                            onPress={(e) => {
                              navigation.navigate("Speakers")
                            }}>
                            <Text style={[genericStyle.btn, { backgroundColor: Variables.White, color: loggedData?.event.PrimaryColor }]}>{Translation.getText("View All Speakers", translations, language)}</Text>
                          </TouchableOpacity>
                        </View>

                      </ImageBackground>

                    </View>
                  )
                }

                {
                  eventTabs && eventTabs?.length > 0 && (
                    <>
                      <View style={{ paddingHorizontal: 15, marginTop: 25 }}>
                        {
                          eventTabs.length == 1 && (
                            <Text style={{ color: loggedData?.event.PrimaryColor, fontSize: Variables.SemiBigTextSize, fontWeight: 600, }}>{Translation.getText(eventTabs[0].Name, translations, language)}</Text>
                          )
                        }

                        {
                          eventTabs.length == 2 && (
                            <View style={[genericStyle.tabWrapper, { borderColor: loggedData?.event.PrimaryColor, marginBottom: 15 }]}>
                              {/* <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{ alignSelf: "flex-start" }}
                    > */}
                              {
                                eventTabs?.map((tab: any, index: number) => {
                                  var item: EventItemModel = tab;
                                  return (
                                    <TouchableOpacity key={`tab-${index}`} style={{ marginRight: 5, }}
                                      onPress={(e) => {
                                        setTabSelected(item.Link);
                                      }}
                                    >
                                      <Text
                                        style={[genericStyle.tab, {
                                          backgroundColor: tabSelected == item.Link ? loggedData?.event.PrimaryColor : "#f5f5f5",
                                          color: tabSelected == item.Link ? "#fff" : "#666",
                                        }]}
                                      >{Translation.getText(item.Name, translations, language)}</Text>
                                    </TouchableOpacity>
                                  )
                                })
                              }
                              {/* </ScrollView> */}
                            </View>
                          )
                        }

                        {
                          eventTabs.length > 2 && (
                            <View style={[genericStyle.tabWrapper, { borderColor: loggedData?.event.PrimaryColor, marginBottom: 15 }]}>
                              <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={{ alignSelf: "flex-start" }}
                              >
                                {
                                  eventTabs?.map((tab: any, index: number) => {
                                    var item: EventItemModel = tab;
                                    return (
                                      <TouchableOpacity key={`tab-${index}`} style={{ marginRight: 5, }}
                                        onPress={(e) => {
                                          setTabSelected(item.Link);
                                        }}
                                      >
                                        <Text style={[genericStyle.tab, { backgroundColor: tabSelected == item.Link ? loggedData?.event.PrimaryColor : loggedData?.event.PrimaryColorOpacity }]}>{Translation.getText(item.Name, translations, language)}</Text>
                                      </TouchableOpacity>
                                    )
                                  })
                                }
                              </ScrollView>
                            </View>
                          )
                        }

                      </View>

                      {
                        tabSelected == "Partners" && (
                          partners && partners?.length > 0 && (
                            <View style={{ paddingLeft: 15, marginTop: 10 }}>
                              <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={{ alignSelf: "flex-start" }}
                              >
                                {
                                  partners.map((p: any, index: number) => {
                                    var item: AllPartnersModel = p;
                                    return (
                                      <View key={index} style={{ width: 150, marginRight: 15 }}>
                                        <TouchableOpacity onPress={(e) => {
                                          {
                                            item.website && (
                                              Linking.openURL(item.website)
                                            )
                                          }
                                        }}>
                                          {
                                            BoxImage(item.logo, item.name, 150, 120)
                                          }
                                          <Text
                                            numberOfLines={2}
                                            ellipsizeMode="tail"
                                            style={{
                                              textAlign: "center",
                                              marginTop: 10,
                                              width: 150
                                            }}
                                          >
                                            {item.name}
                                          </Text>
                                        </TouchableOpacity>
                                      </View>
                                    )
                                  })
                                }
                              </ScrollView>

                              <TouchableOpacity style={{ marginTop: 10, flexDirection: "row", justifyContent: "center" }}
                                onPress={(e) => {
                                  navigation.navigate("Partners")
                                }}>
                                <Text style={[genericStyle.btn, { backgroundColor: loggedData?.event.PrimaryColor, color: Variables.White }]}>{Translation.getText("View All Partners", translations, language)}</Text>
                              </TouchableOpacity>
                            </View>
                          )
                        )
                      }

                      {
                        tabSelected == "Sponsors" && (
                          sponsors && sponsors?.length > 0 && (
                            <View style={{ paddingLeft: 15, marginTop: 10 }}>
                              <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={{ alignSelf: "flex-start" }}
                              >
                                {
                                  sponsors.map((p: any, index: number) => {
                                    var item: AllPartnersModel = p;
                                    return (
                                      <View key={index} style={{ width: 150, marginRight: 15 }}>
                                        <TouchableOpacity onPress={(e) => {
                                          {
                                            item.website && (
                                              Linking.openURL(item.website)
                                            )
                                          }
                                        }}>
                                          {
                                            BoxImage(item.logo, item.name, 150, 120)
                                          }

                                          <Text
                                            numberOfLines={2}
                                            ellipsizeMode="tail"
                                            style={{
                                              textAlign: "center",
                                              marginTop: 10,
                                              width: 150
                                            }}
                                          >
                                            {item.name}
                                          </Text>
                                        </TouchableOpacity>
                                      </View>
                                    )
                                  })
                                }
                              </ScrollView>

                              <TouchableOpacity style={{ marginTop: 10, flexDirection: "row", justifyContent: "center" }}
                                onPress={(e) => {
                                  navigation.navigate("Sponsors")
                                }}>
                                <Text style={[genericStyle.btn, { backgroundColor: loggedData?.event.PrimaryColor, color: Variables.White }]}>{Translation.getText("View All Sponsors", translations, language)}</Text>
                              </TouchableOpacity>
                            </View>
                          )
                        )
                      }

                      {
                        tabSelected == "Exhibitors" && (
                          exhibitors && exhibitors?.length > 0 && (
                            <View style={{ paddingLeft: 15, marginTop: 10 }}>
                              <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={{ alignSelf: "flex-start" }}
                              >
                                {
                                  exhibitors.map((p: any, index: number) => {
                                    var item: ExhibitorModel = p;
                                    return (
                                      <View key={index} style={{ width: 150, marginRight: 15 }}>
                                        <TouchableOpacity onPress={(e) => {
                                          navigation.navigate("ExhibitorsDetail", { id: item.id })
                                        }}>
                                          {
                                            BoxImage(item.company_logo, item.company_name, 150, 120)
                                          }
                                          <Text
                                            numberOfLines={2}
                                            ellipsizeMode="tail"
                                            style={{
                                              textAlign: "center",
                                              marginTop: 10,
                                              width: 150
                                            }}
                                          >
                                            {item.company_name}
                                          </Text>
                                        </TouchableOpacity>
                                      </View>
                                    )
                                  })
                                }
                              </ScrollView>

                              <TouchableOpacity style={{ marginTop: 10, flexDirection: "row", justifyContent: "center" }}
                                onPress={(e) => {
                                  navigation.navigate("Exhibitors")
                                }}>
                                <Text style={[genericStyle.btn, { backgroundColor: loggedData?.event.PrimaryColor, color: Variables.White }]}>{Translation.getText("View All Exhibitors", translations, language)}</Text>
                              </TouchableOpacity>
                            </View>
                          )
                        )
                      }
                    </>
                  )
                }

                {
                  AgendaData && AgendaData?.length > 0 && (
                    <View style={{ marginTop: 25 }}>
                      <View style={{ paddingLeft: 20 }}>
                        <Text style={{ color: loggedData?.event.PrimaryColor, fontSize: Variables.SemiBigTextSize, marginBottom: 10, fontWeight: 600, }}>{Translation.getText("Featured Sessions", translations, language)}</Text>
                        <ScrollView
                          horizontal
                          showsHorizontalScrollIndicator={false}
                        >
                          {
                            AgendaData?.map((a: any, index: number) => {
                              var item: AgendaModel = a;

                              return (
                                <View key={`session-${index}`} style={{
                                  backgroundColor: Variables.BoxColor,
                                  borderColor: Variables.TextFieldColor,
                                  borderWidth: 1,
                                  borderRadius: 15, paddingHorizontal: 15, paddingVertical: 15, marginRight: 15,
                                  width: 280,
                                }}>
                                  <TouchableOpacity onPress={(e) => navigation.navigate("AgendaDetail", { id: item.ItemID.toString() })}>
                                    {
                                      item.SessionType && (
                                        <Text
                                          numberOfLines={1}
                                          ellipsizeMode="tail"
                                          style={[{
                                            width: "100%",
                                            color: Variables.PlaceHolderColor,
                                            fontSize: Variables.SmallTextSize,
                                            marginBottom: 5,
                                          }]}>{item.SessionType}</Text>
                                      )
                                    }

                                    {
                                      item.SessionName && (
                                        <Text style={[{
                                          color: loggedData?.event.PrimaryColor,
                                          fontSize: Variables.SecondaryTextSize,
                                          marginBottom: 5
                                        }]}>{item.SessionName}</Text>
                                      )
                                    }

                                    {
                                      item.Speakers.length > 0 && (
                                        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 }}>
                                          {
                                            RoundImage(item.Speakers[0].Image, `${item.Speakers[0].Name}`, 50)
                                          }
                                          <View style={{ flex: 1 }}>
                                            <Text
                                              numberOfLines={1}
                                              ellipsizeMode="tail"
                                              style={{ fontSize: Variables.SmallTextSize, fontWeight: 600, }}>{item.Speakers[0].Name}</Text>

                                            {
                                              item.Speakers.length - 1 > 0 && (
                                                <Text
                                                  numberOfLines={1}
                                                  ellipsizeMode="tail"
                                                  style={{ fontSize: Variables.SmallTextSize, fontWeight: 600, }}>+ {item.Speakers.length - 1} {Translation.getText("Speakers", translations, language)}</Text>
                                              )
                                            }

                                          </View>
                                        </View>
                                      )
                                    }

                                    <View style={{
                                      borderTopWidth: 1,
                                      borderColor: Variables.TextFieldColor,
                                      paddingTop: 15,
                                      marginTop: 10,
                                      flexDirection: "row",
                                      gap: 10
                                    }}>
                                      <Text
                                        numberOfLines={1}
                                        ellipsizeMode="tail"
                                        style={[{
                                          fontSize: Variables.SmallTextSize,
                                          marginBottom: 5,
                                        }]}>{Helpers.dateFormat(item.Date.toString(), language)}</Text>

                                      <View
                                        style={{
                                          width: 1,
                                          backgroundColor: loggedData?.event.PrimaryColor,
                                        }}
                                      />

                                      <Text style={{
                                        fontSize: Variables.SmallTextSize,
                                      }}>{Helpers.agendaTimeFormat(item.StartTime, language)} - {Helpers.agendaTimeFormat(item.EndTime, language)}</Text>
                                    </View>

                                  </TouchableOpacity>
                                </View>
                              )
                            })
                          }
                        </ScrollView>
                      </View>
                    </View>
                  )
                }

                <View style={{ marginTop: 25 }}>
                  <ImageBackground
                    source={{ uri: loggedData?.event.MatchmakingBackground }}
                    style={{
                      width: "100%",
                      justifyContent: "center",
                      overflow: "hidden",
                    }}
                    resizeMode="cover"
                  >

                    <View style={{ paddingLeft: 20, paddingVertical: 30 }}>
                      <Text style={{ color: loggedData?.event.MatchmakingHeadingColor, fontSize: Variables.SemiBigTextSize, fontWeight: 600 }}>{Translation.getText("Matchmaking", translations, language)}</Text>

                      <Text style={{ color: loggedData?.event.MatchmakingSubHeadingColor, fontSize: Variables.BigTextSize, fontWeight: 600 }}>{Translation.getText(loggedData?.event.MatchmakingSubHeading, translations, language)}</Text>

                      <TouchableOpacity style={{ marginTop: 20, flexDirection: "row" }}
                        onPress={(e) => {
                          navigation.navigate("Attendees")
                        }}>
                        <Text style={[genericStyle.btn, { backgroundColor: Variables.White, color: loggedData?.event.PrimaryColor }]}>{Translation.getText("View Matches", translations, language)}</Text>
                      </TouchableOpacity>
                    </View>

                  </ImageBackground>
                </View>
              </View>
            </View>
          </ScrollView>
          <FooterComponent activeTab={"Home"} translations={translations} language={language} />
        </View>
      </>
    )
  )
}