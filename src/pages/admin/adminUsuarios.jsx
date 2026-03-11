import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  ImageBackground
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { MaterialIcons } from "@expo/vector-icons";

export default function AdminUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [busca, setBusca] = useState("");

  const BASE_URL = "https://back-end-i-medic.onrender.com";

  useEffect(() => {
    carregarUsuarios();
  }, []);

  const carregarUsuarios = async () => {
    try {
      const token = await AsyncStorage.getItem("token");

      const response = await fetch(`${BASE_URL}/admin/usuarios`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();
      setUsuarios(data);
    } catch (error) {
      console.log("Erro ao carregar usuários:", error);
    }
  };

  const usuariosFiltrados = usuarios.filter(user =>
    user.email?.toLowerCase().includes(busca.toLowerCase())
  );

  const renderItem = ({ item }) => {
    const inicial = item.nome ? item.nome.charAt(0).toUpperCase() : "?";

    return (
      <View style={styles.card}>
        <View style={styles.userInfo}>
          
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{inicial}</Text>
          </View>

          <View>
            <Text style={styles.nome}>{item.nome}</Text>
            <Text style={styles.email}>{item.email}</Text>
          </View>

        </View>

        <MaterialIcons
          name="verified-user"
          size={24}
          color="#1C6789"
        />
      </View>
    );
  };

  return (
    <View style={styles.container}>

      <ImageBackground
        source={require("../../assets/Rectangle 1.png")}
        style={styles.header}
        imageStyle={{ borderRadius: 15 }}
      >
        <Text style={styles.headerText}>
          Usuários do Sistema
        </Text>

        <Text style={styles.total}>
          Total: {usuariosFiltrados.length}
        </Text>

      </ImageBackground>

      <View style={styles.searchContainer}>
        <MaterialIcons name="search" size={22} color="#777" />

        <TextInput
          style={styles.input}
          placeholder="Buscar por email..."
          placeholderTextColor="#999"
          value={busca}
          onChangeText={setBusca}
        />
      </View>

      {usuariosFiltrados.length === 0 ? (
        <Text style={styles.vazio}>
          Nenhum usuário encontrado
        </Text>
      ) : (
        <FlatList
          data={usuariosFiltrados}
          keyExtractor={(item) => item.id_user?.toString()}
          showsVerticalScrollIndicator={false}
          renderItem={renderItem}
        />
      )}

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#FFF6EE",
    padding: 16
  },

  header: {
    width: "100%",
    height: 150,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20
  },

  headerText: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#000"
  },

  total: {
    marginTop: 6,
    fontSize: 16,
    color: "#333"
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 30,
    borderWidth: 2,
    borderColor: "#34C0FF",
    paddingHorizontal: 15,
    marginBottom: 15
  },

  input: {
    flex: 1,
    height: 45,
    fontSize: 16,
    marginLeft: 8
  },

  card: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFF2C9",
    borderRadius: 15,
    padding: 15,
    marginVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 3
  },

  userInfo: {
    flexDirection: "row",
    alignItems: "center"
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#1C6789",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10
  },

  avatarText: {
    color: "#fff",
    fontWeight: "bold"
  },

  nome: {
    fontSize: 16,
    fontWeight: "bold"
  },

  email: {
    fontSize: 14,
    color: "#555"
  },

  vazio: {
    textAlign: "center",
    marginTop: 30,
    color: "#777",
    fontSize: 16
  }

});
