import React, { useState, useEffect, useRef } from "react";
import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Animated,
  Easing,
  Alert
} from "react-native";

import { CameraView, useCameraPermissions } from "expo-camera";
import { MaterialCommunityIcons, AntDesign } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

export default function QRCode() {

  const [permission, requestPermission] = useCameraPermissions();
  const [digitalizado, setDigitalizado] = useState(false);

  const navigation = useNavigation();

  const animacao = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    requestPermission();
  }, []);

  useEffect(() => {
    iniciarAnimacao();
  }, []);

  const iniciarAnimacao = () => {
    animacao.setValue(0);

    Animated.loop(
      Animated.timing(animacao, {
        toValue: 1,
        duration: 2000,
        easing: Easing.linear,
        useNativeDriver: true
      })
    ).start();
  };

  const lidarComCodigoDigitalizado = ({ type, data }) => {

    setDigitalizado(true);

    if (data.startsWith("http://") || data.startsWith("https://")) {

      Linking.openURL(data).catch(() => {
        Alert.alert("Erro", "Não foi possível abrir o link.");
      });

    } else {

      Alert.alert("Código digitalizado", `Tipo: ${type}\nDados: ${data}`);

    }

  };

  if (!permission) {
    return <Text style={styles.mensagem}>Solicitando permissão da câmera...</Text>;
  }

  if (!permission.granted) {
    return <Text style={styles.mensagem}>Sem acesso à câmera.</Text>;
  }

  const translateY = animacao.interpolate({
    inputRange: [0, 1],
    outputRange: [-100, 100]
  });

  return (
    <View style={styles.container}>

      <CameraView
        style={StyleSheet.absoluteFillObject}
        onBarcodeScanned={digitalizado ? undefined : lidarComCodigoDigitalizado}
        barcodeScannerSettings={{
          barcodeTypes: ["qr", "pdf417"]
        }}
      />

      {/* Header */}
      <View style={styles.header}>

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <AntDesign name="arrowleft" size={24} color="white" />
        </TouchableOpacity>

        <Text style={styles.headerText}>
          Voltar
        </Text>

      </View>

      {/* Scanner */}
      <View style={styles.miraContainer}>

        <View style={styles.mira} />

        <View style={styles.cantoSuperiorEsquerdo} />
        <View style={styles.cantoSuperiorDireito} />
        <View style={styles.cantoInferiorEsquerdo} />
        <View style={styles.cantoInferiorDireito} />

        <Animated.View
          style={[
            styles.linhaAnimada,
            { transform: [{ translateY }] }
          ]}
        />

      </View>

      {/* Botão Re-scan */}
      <TouchableOpacity
        style={styles.botaoScan}
        onPress={() => setDigitalizado(false)}
      >

        <MaterialCommunityIcons
          name="qrcode-scan"
          size={36}
          color="#89EBF6"
        />

      </TouchableOpacity>

    </View>
  );

}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#000"
  },

  mensagem: {
    flex: 1,
    textAlign: "center",
    textAlignVertical: "center",
    fontSize: 16
  },

  header: {
    position: "absolute",
    top: 50,
    left: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },

  headerText: {
    color: "white",
    fontSize: 18
  },

  miraContainer: {
    width: 260,
    height: 260,
    borderRadius: 20,
    alignSelf: "center",
    marginTop: 160,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden"
  },

  mira: {
    width: 240,
    height: 240,
    borderRadius: 20
  },

  cantoSuperiorEsquerdo: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 40,
    height: 40,
    borderTopWidth: 5,
    borderLeftWidth: 5,
    borderColor: "#89EBF6",
    borderTopLeftRadius: 10
  },

  cantoSuperiorDireito: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 40,
    height: 40,
    borderTopWidth: 5,
    borderRightWidth: 5,
    borderColor: "#89EBF6",
    borderTopRightRadius: 10
  },

  cantoInferiorEsquerdo: {
    position: "absolute",
    bottom: 0,
    left: 0,
    width: 40,
    height: 40,
    borderBottomWidth: 5,
    borderLeftWidth: 5,
    borderColor: "#89EBF6",
    borderBottomLeftRadius: 10
  },

  cantoInferiorDireito: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 40,
    height: 40,
    borderBottomWidth: 5,
    borderRightWidth: 5,
    borderColor: "#89EBF6",
    borderBottomRightRadius: 10
  },

  linhaAnimada: {
    width: "90%",
    height: 2,
    backgroundColor: "#89EBF6",
    position: "absolute"
  },

  botaoScan: {
    position: "absolute",
    bottom: 60,
    alignSelf: "center",
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    elevation: 6
  }

});