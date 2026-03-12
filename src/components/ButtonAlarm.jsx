import React from "react";
import { View, StyleSheet } from "react-native";
import { Entypo } from "@expo/vector-icons";

export default function ButtonAlarm({ focused }) {
  return (
    <View style={[styles.button, focused && styles.focused]}>
      <Entypo name="clock" size={26} color={focused ? "#4682B4" : "#4169E1"} />
    </View>
  );
}

const styles = StyleSheet.create({

  button: {
    width: 60,
    height: 60,
    borderRadius: 30,

    backgroundColor: "#DEDEDE",

    justifyContent: "center",
    alignItems: "center",

    borderWidth: 2,
    borderColor: "#4682B4",

    elevation: 6,
  },

  focused: {
    backgroundColor: "#FFFFFF",
  }

});