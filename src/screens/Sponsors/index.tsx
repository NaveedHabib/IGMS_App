import { useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Button, Image, Modal, ScrollView, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native"
import { RootStackParamList } from "../AppNavigator";
import FooterComponent from "../../components/FooterComponent";
import style from "../../assets/styles/partners";
import React, { useEffect, useState } from "react";
import Helpers from "../../../modules/Helpers";
import AsyncStorage from "@react-native-async-storage/async-storage";
import HeaderComponent from "../../components/HeaderComponent";
import axios from "axios";
import Globals from "../../../modules/Globals";
import LoaderComponent from "../../components/LoaderComponent";
import SponsorsResponse, { AllSponsorsResponse, Sponsor, SponsorCategory } from "../../../sysmodels/SponsorModel";
import modalstyle from "../../assets/styles/modal";
import ActiveEventModel from "../../../sysmodels/activeEventModel";
import PartnerModel, { Category, PartnerItem } from "../../../sysmodels/partnerModel";
import { BoxImage } from "../../components/ImageComponent";

type NavigationProp = StackNavigationProp<RootStackParamList, 'Sponsors'>;

export default function Sponsors() {

    const navigation = useNavigation<NavigationProp>();

    const [isLoaded, setIsLoaded] = useState(false);

    const [partners, setPartnes] = useState<PartnerModel>();
    const [FilterCategory, setFilterCategory] = useState<Category[]>();

    const [keySearch, setKeySearch] = useState("");

    const [uniqueId, setUniqueId] = useState("");

    const [userId, setUserId] = useState("");

    const [ActiveEvent, setActiveEvent] = useState<ActiveEventModel>();

    const [filterModalVisible, setFilterModalVisible] = useState(false);
    const [filterModel, setFilterModel] = useState("All Sponsorship Categories");
    const previousRoute = { name: "Dashboard", params: {} };


    useEffect(() => {
        const checkLoggedIn = async () => {
            const loggedData = await Helpers.GetLoggedData();
            if (loggedData) {
                setUniqueId(loggedData.uniqueId);
                setUserId(loggedData.id);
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
                    setActiveEvent(find);
                } else {
                    if (navigation.isFocused()) {
                        navigation.replace("Events");
                    }
                }
            });
    }, [uniqueId]);

    useEffect(() => {
        if (ActiveEvent) {
            SearchPartners();
        }
    }, [ActiveEvent]);


    function SearchPartners() {
        axios.get(`${Globals.API_URL}Website/AllSponsors?eventname=${ActiveEvent?.Name}&keyword=${keySearch}`).then((r: any) => {
            const response: PartnerModel = r.data;
            setPartnes(response);
        })
    }

    useEffect(() => {
        const filter = partners?.data.filter((f: Category) => {
            if (filterModel == "All Sponsorship Categories") {
                return (
                    partners?.data
                )
            }
            else {
                return (
                    f.Category == filterModel
                )
            }
        })

        if (filter) {
            setFilterCategory(filter);
            setIsLoaded(true)
        }
    }, [filterModel, partners]);

    return (
        <View style={style.PageWrap}>
            <HeaderComponent heading="Sponsors" previousRoute={previousRoute} primaryColor={ActiveEvent?.PrimaryColor} />

            <View style={{ marginTop: 65, flex: 1 }}>
                <ScrollView>

                    <View style={[style.PageFilterCategoryWrap]}>
                        <TouchableOpacity onPress={() => {
                            setFilterModalVisible(true);
                        }}>
                            <Text style={style.PageFilterCategoryButtonText}>{filterModel}</Text>
                        </TouchableOpacity>
                    </View>


                    <View style={style.PageFilterWrap}>
                        <TextInput
                            value={keySearch}
                            onChangeText={setKeySearch}
                            style={style.PageFilterField}
                            placeholder="Search..."
                            placeholderTextColor="#888"
                        />

                        <TouchableOpacity style={style.PageFilterButtonWrap} onPress={() => {
                            setIsLoaded(false);
                            SearchPartners()
                        }}>
                            <Text style={[style.PageFilterButtonText, { backgroundColor: ActiveEvent?.PrimaryColor }]}>Search</Text>
                        </TouchableOpacity>
                    </View>

                    {
                        FilterCategory?.map((p: any, index: number) => {
                            var category: Category = p;
                            return (
                                <View style={style.partnerCategoryWrap} key={index}>
                                    <Text style={[style.partnerCategoryText, { backgroundColor: ActiveEvent?.PrimaryColor }]}>{category.Category}</Text>

                                    <View style={style.partnerContentCategoryWrap}>
                                        {
                                            category.Items.map((p: any, index: number) => {
                                                var item: PartnerItem = p;
                                                return (
                                                    <TouchableOpacity key={`partner-${index}`} onPress={(e) => navigation.replace("SponsorsDetail", { id: item.id })}>
                                                        <View style={[style.partnerWrap, { backgroundColor: ActiveEvent?.PrimaryColorOpacity }]}>
                                                            {
                                                                BoxImage(item.logo.url, `${item.name}`)
                                                            }
                                                            <View style={style.partnerContent}>
                                                                <Text style={style.partnerContentName}>{item.name}</Text>
                                                            </View>
                                                        </View>
                                                    </TouchableOpacity>
                                                )
                                            })
                                        }
                                    </View>

                                </View>
                            )
                        })
                    }

                </ScrollView>
            </View>
            {/* Filter Category Popup Modal */}
            <Modal
                animationType="fade" // Options: "slide", "fade", "none"
                transparent={true} // Makes background transparent
                visible={filterModalVisible}
                onRequestClose={() => setFilterModalVisible(false)} // Close on back button (Android)
            >
                <TouchableWithoutFeedback onPress={() => setFilterModalVisible(false)}>
                    <View style={modalstyle.modalBackground}>
                        <View style={modalstyle.modalContainer}>
                            <View style={modalstyle.filterWrap}>
                                <ScrollView>

                                    <Text style={{ fontWeight: "600", fontSize: 18, marginBottom: 5 }}>Select Category:</Text>

                                    <TouchableOpacity onPress={() => {
                                        setIsLoaded(false);
                                        setFilterModel("All Sponsorship Categories");
                                        setFilterModalVisible(false);
                                    }}>
                                        <Text style={modalstyle.filterItemWrap}>All Categories</Text>
                                    </TouchableOpacity>
                                    {
                                        partners?.Categories.map((item: any, index: number) => {
                                            return (
                                                <TouchableOpacity key={index} onPress={() => {
                                                    setIsLoaded(false);
                                                    setFilterModel(item);
                                                    setFilterModalVisible(false);
                                                }}>
                                                    <Text style={modalstyle.filterItemWrap}>{item}</Text>
                                                </TouchableOpacity>
                                            )
                                        })
                                    }
                                </ScrollView>

                            </View>
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            <FooterComponent userId={userId} activeEvent={ActiveEvent} />


            {
                !isLoaded && (
                    <LoaderComponent />
                )
            }
        </View>
    )
}