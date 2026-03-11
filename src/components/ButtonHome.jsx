import React, { useEffect, useRef } from "react";
import { View, StyleSheet, Animated } from "react-native";
import { Entypo } from "@expo/vector-icons";

export default function ButtonHome({ size, focused }) {

  const scaleValue = useRef(new Animated.Value(1)).current;

  useEffect(() => {

    Animated.spring(scaleValue, {
      toValue: focused ? 1.2 : 1,
      friction: 4,
      useNativeDriver: true,
    }).start();

  }, [focused]);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ scale: scaleValue }],
          backgroundColor: focused ? "#FFFFFF" : "#DEDEDE",
          borderWidth: 2,
          borderColor: "#4682B4",
          shadowOpacity: focused ? 0.4 : 0,
        },
      ]}
    >
      <Entypo
        name="home"
        size={size}
        color={focused ? "#4682B4" : "#4169E1"}
      />
    </Animated.View>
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

    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
    elevation: 6
  },
});
