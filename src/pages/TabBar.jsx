import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { StyleSheet, View } from "react-native";

// telas
import HomeScreen from "./home1";
import AlarmScreen from "./alameScreen";
import GeoScreen from "./geolocation";
import PromoScreen from "./promoTela";

// botões
import ButtonHome from "../components/ButtonHome";
import ButtonAlarm from "../components/ButtonAlarm";
import ButtonGeo from "../components/ButtonGeo";
import ButtonPromo from "../components/ButtonPromo";

const Tab = createBottomTabNavigator();

export default function HomeWithTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={styles.iconWrapper}>
              <ButtonHome focused={focused} />
            </View>
          ),
        }}
      />

      <Tab.Screen
        name="Alarm"
        component={AlarmScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={styles.iconWrapper}>
              <ButtonAlarm focused={focused} />
            </View>
          ),
        }}
      />

      <Tab.Screen
        name="Geo"
        component={GeoScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={styles.iconWrapper}>
              <ButtonGeo focused={focused} />
            </View>
          ),
        }}
      />

      <Tab.Screen
        name="Promo"
        component={PromoScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={styles.iconWrapper}>
              <ButtonPromo focused={focused} />
            </View>
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({

  tabBar: {
    position: "absolute",
    bottom: 25,
    left: 20,
    right: 20,

    height: 70,

    backgroundColor: "#89EBF6",

    borderRadius: 40,

    borderTopWidth: 0,

    elevation: 10,

    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },

  iconWrapper: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: -30, // faz os botões ficarem metade fora da tab
  },

});