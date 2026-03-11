import React from "react";
import { View, StyleSheet } from "react-native";
import { Entypo } from "@expo/vector-icons";

export default function ButtonGeo({ size = 24, focused }) {
  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: focused ? "#FFFFFF" : "#DEDEDE",
          borderColor: "#4682B4",
          borderWidth: 2,
        },
      ]}
    >
      <Entypo
        name="map"
        size={size}
        color={focused ? "#4682B4" : "#4169E1"}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
});
