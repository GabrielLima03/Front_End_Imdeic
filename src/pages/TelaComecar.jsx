import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Animated
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";

export default function DashboardScreen({ navigation }) {

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {

    // animação do logo
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true
      })
    ]).start();

    // animação pulse no botão
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 800,
          useNativeDriver: true
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true
        })
      ])
    ).start();

  }, []);

  return (

    <LinearGradient
      colors={["#FFF6EE", "#E6FAFF"]}
      style={styles.container}
    >

      {/* formas decorativas */}
      <View style={styles.shapeLight} />
      <View style={styles.shapeDark} />

      {/* logo animado */}
      <Animated.View
        style={{
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }]
        }}
      >
        <Image
          source={require("../assets/imediclogo.png")}
          style={styles.logo}
        />
      </Animated.View>

      {/* nome app */}
      <Text style={styles.appName}>i-medic</Text>

      <Text style={styles.subtitle}>
        Seu assistente inteligente de medicamentos
      </Text>

      {/* botão animado */}
      <Animated.View
        style={{
          transform: [{ scale: pulseAnim }]
        }}
      >
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navigation.navigate("Login")}
        >
          <LinearGradient
            colors={["#006B9C", "#09B2FF"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.button}
          >
            <Text style={styles.buttonText}>Começar</Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      {/* logo rodapé */}
      <Image
        source={require("../assets/logoTechFlint.png")}
        style={styles.footerLogo}
      />

    </LinearGradient>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center"
  },

  shapeLight: {
    position: "absolute",
    top: 120,
    left: -40,
    width: 240,
    height: 60,
    backgroundColor: "#89EBF6",
    borderRadius: 40,
    opacity: 0.7
  },

  shapeDark: {
    position: "absolute",
    top: 200,
    right: -40,
    width: 200,
    height: 60,
    backgroundColor: "#1C6789",
    borderRadius: 40,
    opacity: 0.9
  },

  logo: {
    width: 160,
    height: 160,
    marginBottom: 10
  },

  appName: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#006B9B"
  },

  subtitle: {
    fontSize: 14,
    color: "#4A6A78",
    marginBottom: 80
  },

  button: {
    paddingVertical: 14,
    paddingHorizontal: 90,
    borderRadius: 30,

    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,

    elevation: 8
  },

  buttonText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "bold"
  },

  footerLogo: {
    width: 55,
    height: 75,
    position: "absolute",
    bottom: 40,
    opacity: 0.8
  }

});