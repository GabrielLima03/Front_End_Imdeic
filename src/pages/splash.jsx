import React, { useEffect, useRef } from "react";
import { View, StyleSheet, Animated, Image, Dimensions } from "react-native";

const { width, height } = Dimensions.get("window");

const Splash = ({ navigation }) => {

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const brilhoAnim = useRef(new Animated.Value(-width)).current;

  const particula1 = useRef(new Animated.Value(height)).current;
  const particula2 = useRef(new Animated.Value(height)).current;
  const particula3 = useRef(new Animated.Value(height)).current;

  useEffect(() => {

    // Logo aparece
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true
      })
    ]).start();

    // Brilho atravessando logo
    Animated.loop(
      Animated.timing(brilhoAnim, {
        toValue: width,
        duration: 2500,
        useNativeDriver: true
      })
    ).start();

    // Partículas subindo
    const animarParticula = (anim) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: -50,
            duration: 4000,
            useNativeDriver: true
          }),
          Animated.timing(anim, {
            toValue: height,
            duration: 0,
            useNativeDriver: true
          })
        ])
      ).start();
    };

    animarParticula(particula1);
    animarParticula(particula2);
    animarParticula(particula3);

    const timer = setTimeout(() => {
      navigation.replace("Dashboard");
    }, 5000);

    return () => clearTimeout(timer);

  }, []);

  return (
    <View style={styles.container}>

      {/* Partículas */}
      <Animated.View style={[styles.particula, { left: width * 0.2, transform: [{ translateY: particula1 }] }]} />
      <Animated.View style={[styles.particula, { left: width * 0.5, transform: [{ translateY: particula2 }] }]} />
      <Animated.View style={[styles.particula, { left: width * 0.8, transform: [{ translateY: particula3 }] }]} />

      <Animated.View
        style={{
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }]
        }}
      >

        <View style={styles.logoContainer}>

          <Image
            source={require("../assets/imedicSplash.gif")}
            style={styles.logo}
            resizeMode="contain"
          />

          {/* Brilho passando */}
          <Animated.View
            style={[
              styles.brilho,
              { transform: [{ translateX: brilhoAnim }] }
            ]}
          />

        </View>

      </Animated.View>

    </View>
  );
};

export default Splash;

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#89EBF6",
    justifyContent: "center",
    alignItems: "center"
  },

  logoContainer: {
    overflow: "hidden"
  },

  logo: {
    width: 240,
    height: 90
  },

  brilho: {
    position: "absolute",
    width: 80,
    height: "100%",
    backgroundColor: "rgba(255,255,255,0.5)",
    transform: [{ rotate: "25deg" }]
  },

  particula: {
    position: "absolute",
    width: 6,
    height: 6,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.7)"
  }

});