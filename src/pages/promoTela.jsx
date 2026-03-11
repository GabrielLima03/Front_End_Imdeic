
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Linking,
  ImageBackground
} from "react-native";

import { WebView } from "react-native-webview";

export default function PromoTela() {

  const promos = [
    {
      nome: "Drogasil",
      logo: "https://upload.wikimedia.org/wikipedia/commons/6/6b/Drogasil_logo.png",
      link: "https://www.drogasil.com.br/"
    },
    {
      nome: "Raia",
      logo: "https://upload.wikimedia.org/wikipedia/commons/4/4c/Raia_Drogasil_logo.png",
      link: "https://www.drogaraia.com.br/"
    },
    {
      nome: "Pague Menos",
      logo: "https://upload.wikimedia.org/wikipedia/commons/2/2b/Pague_Menos_logo.png",
      link: "https://www.paguemenos.com.br/"
    },
    {
      nome: "Panvel",
      logo: "https://upload.wikimedia.org/wikipedia/commons/1/1c/Panvel_logo.png",
      link: "https://www.panvel.com/"
    }
  ];

  return (
    <ScrollView style={styles.container}>

      <ImageBackground
        source={require("../assets/Rectangle 1.png")}
        style={styles.header}
      >
        <Text style={styles.headerText}>💊 Promoções Farmacêuticas</Text>
      </ImageBackground>

      <Text style={styles.subtitle}>
        Catálogo de promoções das farmácias parceiras
      </Text>

      {promos.map((item, index) => (
        <TouchableOpacity
          key={index}
          style={styles.card}
          onPress={() => Linking.openURL(item.link)}
        >

          <Image
            source={{ uri: item.logo }}
            style={styles.logo}
          />

          <Text style={styles.nome}>{item.nome}</Text>

          <Text style={styles.linkText}>
            Acessar ofertas
          </Text>

        </TouchableOpacity>
      ))}

      <View style={{ height: 40 }} />

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#FFF6EE"
  },

  header: {
    height: 140,
    justifyContent: "center",
    alignItems: "center",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: "hidden"
  },

  headerText: {
    fontSize: 22,
    fontWeight: "bold"
  },

  subtitle: {
    textAlign: "center",
    marginVertical: 20,
    fontSize: 15,
    color: "#444"
  },

  card: {
    backgroundColor: "#fff2C9",
    marginHorizontal: 25,
    marginVertical: 10,
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    elevation: 3
  },

  logo: {
    width: 120,
    height: 60,
    resizeMode: "contain",
    marginBottom: 15
  },

  nome: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10
  },

  linkText: {
    color: "#1C6789",
    fontWeight: "bold"
  }


import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Linking,
  ImageBackground
} from "react-native";

import { WebView } from "react-native-webview";

export default function PromoTela() {

  const promos = [
    {
      nome: "Drogasil",
      logo: "https://upload.wikimedia.org/wikipedia/commons/6/6b/Drogasil_logo.png",
      link: "https://www.drogasil.com.br/"
    },
    {
      nome: "Raia",
      logo: "https://upload.wikimedia.org/wikipedia/commons/4/4c/Raia_Drogasil_logo.png",
      link: "https://www.drogaraia.com.br/"
    },
    {
      nome: "Pague Menos",
      logo: "https://upload.wikimedia.org/wikipedia/commons/2/2b/Pague_Menos_logo.png",
      link: "https://www.paguemenos.com.br/"
    },
    {
      nome: "Panvel",
      logo: "https://upload.wikimedia.org/wikipedia/commons/1/1c/Panvel_logo.png",
      link: "https://www.panvel.com/"
    }
  ];

  return (
    <ScrollView style={styles.container}>

      <ImageBackground
        source={require("../assets/Rectangle 1.png")}
        style={styles.header}
      >
        <Text style={styles.headerText}>💊 Promoções Farmacêuticas</Text>
      </ImageBackground>

      <Text style={styles.subtitle}>
        Catálogo de promoções das farmácias parceiras
      </Text>

      {promos.map((item, index) => (
        <TouchableOpacity
          key={index}
          style={styles.card}
          onPress={() => Linking.openURL(item.link)}
        >

          <Image
            source={{ uri: item.logo }}
            style={styles.logo}
          />

          <Text style={styles.nome}>{item.nome}</Text>

          <Text style={styles.linkText}>
            Acessar ofertas
          </Text>

        </TouchableOpacity>
      ))}

      <View style={{ height: 40 }} />

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#FFF6EE"
  },

  header: {
    height: 140,
    justifyContent: "center",
    alignItems: "center",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: "hidden"
  },

  headerText: {
    fontSize: 22,
    fontWeight: "bold"
  },

  subtitle: {
    textAlign: "center",
    marginVertical: 20,
    fontSize: 15,
    color: "#444"
  },

  card: {
    backgroundColor: "#fff2C9",
    marginHorizontal: 25,
    marginVertical: 10,
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    elevation: 3
  },

  logo: {
    width: 120,
    height: 60,
    resizeMode: "contain",
    marginBottom: 15
  },

  nome: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10
  },

  linkText: {
    color: "#1C6789",
    fontWeight: "bold"
  }


});
