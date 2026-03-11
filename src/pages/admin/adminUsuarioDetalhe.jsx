
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Alert,
  ActivityIndicator
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

export default function AdminUsuarioDetalhe({ route, navigation }) {

  const { usuario } = route.params;

  const [loading, setLoading] = useState(false);

  const BASE_URL = "https://back-end-i-medic.onrender.com";

  const tokenizar = async () => {
    return await AsyncStorage.getItem("token");
  };

  const promoverAdmin = async () => {

    Alert.alert(
      "Promover usuário",
      "Deseja promover este usuário para administrador?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Confirmar",
          onPress: async () => {

            setLoading(true);

            try {

              const token = await tokenizar();

              await fetch(
                `${BASE_URL}/admin/usuarios/${usuario.id_user}/promover`,
                {
                  method: "PUT",
                  headers: {
                    Authorization: `Bearer ${token}`
                  }
                }
              );

              Alert.alert("Sucesso", "Usuário promovido com sucesso");

              navigation.goBack();

            } catch (error) {
              Alert.alert("Erro", "Falha ao promover usuário");
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const rebaixarUsuario = async () => {

    Alert.alert(
      "Rebaixar usuário",
      "Deseja remover privilégios de administrador?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Confirmar",
          onPress: async () => {

            setLoading(true);

            try {

              const token = await tokenizar();

              await fetch(
                `${BASE_URL}/admin/usuarios/${usuario.id_user}/rebaixar`,
                {
                  method: "PUT",
                  headers: {
                    Authorization: `Bearer ${token}`
                  }
                }
              );

              Alert.alert("Sucesso", "Usuário rebaixado");

              navigation.goBack();

            } catch (error) {
              Alert.alert("Erro", "Falha ao rebaixar usuário");
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const desativarUsuario = async () => {

    Alert.alert(
      "Desativar usuário",
      "Deseja desativar este usuário?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Confirmar",
          onPress: async () => {

            setLoading(true);

            try {

              const token = await tokenizar();

              await fetch(
                `${BASE_URL}/admin/usuarios/${usuario.id_user}`,
                {
                  method: "DELETE",
                  headers: {
                    Authorization: `Bearer ${token}`
                  }
                }
              );

              Alert.alert("Sucesso", "Usuário desativado");

              navigation.goBack();

            } catch (error) {
              Alert.alert("Erro", "Falha ao desativar usuário");
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>

      <ImageBackground
        source={require("../../assets/Rectangle 1.png")}
        style={styles.header}
      >
        <Text style={styles.headerText}>
          Detalhes do Usuário
        </Text>
      </ImageBackground>

      <View style={styles.card}>

        <Text style={styles.nome}>
          {usuario.nome}
        </Text>

        <Text style={styles.email}>
          {usuario.email}
        </Text>

        <Text style={styles.role}>
          {usuario.role === "admin"
            ? "👑 Administrador"
            : "👤 Usuário comum"}
        </Text>

      </View>

      {loading && <ActivityIndicator size="large" color="#1C6789" />}

      <TouchableOpacity
        style={styles.primaryButton}
        onPress={promoverAdmin}
      >
        <Text style={styles.buttonText}>
          Promover para Admin
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={rebaixarUsuario}
      >
        <Text style={styles.buttonText}>
          Remover privilégio admin
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={desativarUsuario}
      >
        <Text style={styles.buttonText}>
          Desativar usuário
        </Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#FFF6EE"
  },

  header: {
    height: 120,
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

  card: {
    backgroundColor: "#fff2C9",
    borderRadius: 20,
    padding: 25,
    margin: 20,
    alignItems: "center",
    elevation: 3
  },

  nome: {
    fontSize: 20,
    fontWeight: "bold"
  },

  email: {
    fontSize: 14,
    marginTop: 6
  },

  role: {
    marginTop: 10,
    fontWeight: "bold",
    color: "#1C6789"
  },

  primaryButton: {
    backgroundColor: "#89EBF6",
    padding: 14,
    borderRadius: 20,
    marginHorizontal: 30,
    marginTop: 20,
    alignItems: "center"
  },

  secondaryButton: {
    backgroundColor: "#1C6789",
    padding: 14,
    borderRadius: 20,
    marginHorizontal: 30,
    marginTop: 15,
    alignItems: "center"
  },

  deleteButton: {
    backgroundColor: "red",
    padding: 14,
    borderRadius: 20,
    marginHorizontal: 30,
    marginTop: 15,
    alignItems: "center"
  },

  buttonText: {
    color: "white",
    fontWeight: "bold"
  }


import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Alert,
  ActivityIndicator
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

export default function AdminUsuarioDetalhe({ route, navigation }) {

  const { usuario } = route.params;

  const [loading, setLoading] = useState(false);

  const BASE_URL = "https://back-end-i-medic.onrender.com";

  const tokenizar = async () => {
    return await AsyncStorage.getItem("token");
  };

  const promoverAdmin = async () => {

    Alert.alert(
      "Promover usuário",
      "Deseja promover este usuário para administrador?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Confirmar",
          onPress: async () => {

            setLoading(true);

            try {

              const token = await tokenizar();

              await fetch(
                `${BASE_URL}/admin/usuarios/${usuario.id_user}/promover`,
                {
                  method: "PUT",
                  headers: {
                    Authorization: `Bearer ${token}`
                  }
                }
              );

              Alert.alert("Sucesso", "Usuário promovido com sucesso");

              navigation.goBack();

            } catch (error) {
              Alert.alert("Erro", "Falha ao promover usuário");
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const rebaixarUsuario = async () => {

    Alert.alert(
      "Rebaixar usuário",
      "Deseja remover privilégios de administrador?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Confirmar",
          onPress: async () => {

            setLoading(true);

            try {

              const token = await tokenizar();

              await fetch(
                `${BASE_URL}/admin/usuarios/${usuario.id_user}/rebaixar`,
                {
                  method: "PUT",
                  headers: {
                    Authorization: `Bearer ${token}`
                  }
                }
              );

              Alert.alert("Sucesso", "Usuário rebaixado");

              navigation.goBack();

            } catch (error) {
              Alert.alert("Erro", "Falha ao rebaixar usuário");
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const desativarUsuario = async () => {

    Alert.alert(
      "Desativar usuário",
      "Deseja desativar este usuário?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Confirmar",
          onPress: async () => {

            setLoading(true);

            try {

              const token = await tokenizar();

              await fetch(
                `${BASE_URL}/admin/usuarios/${usuario.id_user}`,
                {
                  method: "DELETE",
                  headers: {
                    Authorization: `Bearer ${token}`
                  }
                }
              );

              Alert.alert("Sucesso", "Usuário desativado");

              navigation.goBack();

            } catch (error) {
              Alert.alert("Erro", "Falha ao desativar usuário");
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>

      <ImageBackground
        source={require("../../assets/Rectangle 1.png")}
        style={styles.header}
      >
        <Text style={styles.headerText}>
          Detalhes do Usuário
        </Text>
      </ImageBackground>

      <View style={styles.card}>

        <Text style={styles.nome}>
          {usuario.nome}
        </Text>

        <Text style={styles.email}>
          {usuario.email}
        </Text>

        <Text style={styles.role}>
          {usuario.role === "admin"
            ? "👑 Administrador"
            : "👤 Usuário comum"}
        </Text>

      </View>

      {loading && <ActivityIndicator size="large" color="#1C6789" />}

      <TouchableOpacity
        style={styles.primaryButton}
        onPress={promoverAdmin}
      >
        <Text style={styles.buttonText}>
          Promover para Admin
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={rebaixarUsuario}
      >
        <Text style={styles.buttonText}>
          Remover privilégio admin
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={desativarUsuario}
      >
        <Text style={styles.buttonText}>
          Desativar usuário
        </Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#FFF6EE"
  },

  header: {
    height: 120,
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

  card: {
    backgroundColor: "#fff2C9",
    borderRadius: 20,
    padding: 25,
    margin: 20,
    alignItems: "center",
    elevation: 3
  },

  nome: {
    fontSize: 20,
    fontWeight: "bold"
  },

  email: {
    fontSize: 14,
    marginTop: 6
  },

  role: {
    marginTop: 10,
    fontWeight: "bold",
    color: "#1C6789"
  },

  primaryButton: {
    backgroundColor: "#89EBF6",
    padding: 14,
    borderRadius: 20,
    marginHorizontal: 30,
    marginTop: 20,
    alignItems: "center"
  },

  secondaryButton: {
    backgroundColor: "#1C6789",
    padding: 14,
    borderRadius: 20,
    marginHorizontal: 30,
    marginTop: 15,
    alignItems: "center"
  },

  deleteButton: {
    backgroundColor: "red",
    padding: 14,
    borderRadius: 20,
    marginHorizontal: 30,
    marginTop: 15,
    alignItems: "center"
  },

  buttonText: {
    color: "white",
    fontWeight: "bold"
  }


});
