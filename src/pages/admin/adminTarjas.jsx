
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ImageBackground,
  ScrollView
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

export default function AdminTarjas() {

  const [nome, setNome] = useState("");

  const BASE_URL = "https://back-end-i-medic.onrender.com";

  const cadastrarTarja = async () => {

    if (!nome) {
      Alert.alert("Erro", "Informe o nome da tarja");
      return;
    }

    try {

      const token = await AsyncStorage.getItem("token");

      const response = await fetch(`${BASE_URL}/admin/tarjas`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ nome })
      });

      const data = await response.json();

      Alert.alert("Sucesso", data.message);

      setNome("");

    } catch (error) {
      Alert.alert("Erro", "Falha ao cadastrar tarja");
    }
  };

  return (
    <ScrollView style={styles.container}>

      <ImageBackground
        source={require("../../assets/Rectangle 1.png")}
        style={styles.header}
      >
        <Text style={styles.headerText}>
          Cadastro de Tarjas
        </Text>
      </ImageBackground>

      <View style={styles.formArea}>

        <TextInput
          style={styles.input}
          placeholder="Nome da tarja"
          placeholderTextColor="#ADADAD"
          value={nome}
          onChangeText={setNome}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={cadastrarTarja}
        >
          <Text style={styles.buttonText}>
            Inserir Tarja no Banco
          </Text>
        </TouchableOpacity>

      </View>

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
    fontWeight: "bold",
    color: "#000"
  },

  formArea: {
    padding: 25,
    alignItems: "center"
  },

  input: {
    width: "100%",
    height: 40,
    borderWidth: 2,
    borderColor: "#34C0FF",
    borderRadius: 20,
    backgroundColor: "white",
    paddingHorizontal: 15,
    marginBottom: 25
  },

  button: {
    width: "100%",
    height: 40,
    backgroundColor: "#89EBF6",
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center"
  },

  buttonText: {
    fontWeight: "bold",
    color: "black"
  }


import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ImageBackground,
  ScrollView
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

export default function AdminTarjas() {

  const [nome, setNome] = useState("");

  const BASE_URL = "https://back-end-i-medic.onrender.com";

  const cadastrarTarja = async () => {

    if (!nome) {
      Alert.alert("Erro", "Informe o nome da tarja");
      return;
    }

    try {

      const token = await AsyncStorage.getItem("token");

      const response = await fetch(`${BASE_URL}/admin/tarjas`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ nome })
      });

      const data = await response.json();

      Alert.alert("Sucesso", data.message);

      setNome("");

    } catch (error) {
      Alert.alert("Erro", "Falha ao cadastrar tarja");
    }
  };

  return (
    <ScrollView style={styles.container}>

      <ImageBackground
        source={require("../../assets/Rectangle 1.png")}
        style={styles.header}
      >
        <Text style={styles.headerText}>
          Cadastro de Tarjas
        </Text>
      </ImageBackground>

      <View style={styles.formArea}>

        <TextInput
          style={styles.input}
          placeholder="Nome da tarja"
          placeholderTextColor="#ADADAD"
          value={nome}
          onChangeText={setNome}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={cadastrarTarja}
        >
          <Text style={styles.buttonText}>
            Inserir Tarja no Banco
          </Text>
        </TouchableOpacity>

      </View>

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
    fontWeight: "bold",
    color: "#000"
  },

  formArea: {
    padding: 25,
    alignItems: "center"
  },

  input: {
    width: "100%",
    height: 40,
    borderWidth: 2,
    borderColor: "#34C0FF",
    borderRadius: 20,
    backgroundColor: "white",
    paddingHorizontal: 15,
    marginBottom: 25
  },

  button: {
    width: "100%",
    height: 40,
    backgroundColor: "#89EBF6",
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center"
  },

  buttonText: {
    fontWeight: "bold",
    color: "black"
  }


});
