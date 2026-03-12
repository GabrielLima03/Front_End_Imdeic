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
    <ScrollView 
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
    >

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
          activeOpacity={0.7} // efeito visual ao tocar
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
    overflow: "hidden",
    marginBottom: 10
  },

  headerText: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#000",
    textAlign: "center"
  },

  subtitle: {
    textAlign: "center",
    marginVertical: 20,
    fontSize: 16,
    color: "#555",
    paddingHorizontal: 20
  },

  card: {
    backgroundColor: "#fff2C9",
    marginHorizontal: 25,
    marginVertical: 10,
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5
  },

  logo: {
    width: 140,
    height: 70,
    resizeMode: "contain",
    marginBottom: 15
  },

  nome: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#000"
  },

  linkText: {
    color: "#1C6789",
    fontWeight: "bold",
    fontSize: 15
  }

});