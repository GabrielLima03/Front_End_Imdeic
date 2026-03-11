import React, { useEffect, useState } from "react";
import { 
  View, 
  StyleSheet, 
  Image, 
  Text, 
  ImageBackground, 
  TouchableOpacity,
  ScrollView
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

export default function SettingsScreen({ navigation }) {

  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    verificarRole();
  }, []);

  const verificarRole = async () => {
    try {

      const userData = await AsyncStorage.getItem("user");

      if (userData) {
        const user = JSON.parse(userData);

        if (user.role === "admin") {
          setIsAdmin(true);
        }
      }

    } catch (error) {
      console.log("Erro ao verificar role:", error);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>

      <ImageBackground
        source={require("../assets/Rectangle 1.png")}
        style={styles.headerBackground}
        resizeMode="cover"
      />

      <View style={styles.div1}>
        <Image
          style={styles.logo}
          source={require("../assets/engrenagem.png")}
        />

        <Text style={styles.text1}>Minhas definições</Text>
      </View>

      <View style={styles.view2}>

        <TouchableOpacity style={styles.option}>
          <Text style={styles.text2}>Dados Pessoais</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.option}>
          <Text style={styles.text2}>Notificações</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.option}>
          <Text style={styles.text2}>Convidar amigos</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.option}>
          <Text style={styles.text2}>Histórico de remédios</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.option}>
          <Text style={styles.text2}>Alertas de promoções</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.option}>
          <Text style={styles.text2}>Privacidade</Text>
        </TouchableOpacity>

        {isAdmin && (
          <TouchableOpacity
            style={styles.adminButton}
            onPress={() => navigation.navigate("AdminDashboard")}
          >
            <Text style={styles.adminText}>
              👑 Acessar Painel Administrativo
            </Text>
          </TouchableOpacity>
        )}

      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  container: {
    alignItems: 'center',
    backgroundColor: '#FFF6EE',
    paddingBottom: 40
  },

  headerBackground: {
    width: "100%",
    height: 160,
  },

  div1: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: -50,
    marginBottom: 20
  },

  logo: {
    width: 70,
    height: 70,
    marginRight: 10
  },

  text1: {
    fontSize: 22,
    fontWeight: 'bold'
  },

  view2: {
    width: '90%',
    marginTop: 20
  },

  option: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 15,
    marginBottom: 12,
    elevation: 2
  },

  text2: {
    fontSize: 16
  },

  adminButton: {
    backgroundColor: "#1C6789",
    padding: 16,
    borderRadius: 20,
    marginTop: 20,
    alignItems: "center"
  },

  adminText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16
  }

});
