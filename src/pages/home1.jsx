import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ImageBackground,
  BackHandler,
  Alert,
  Animated,
  ScrollView,
  ToastAndroid,
  ActivityIndicator,
  Platform
} from "react-native";

import React, { useEffect, useState, useRef, useContext } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { format } from "date-fns";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ProfileContext } from "../components/ProfileContext";

const BASE_URL = "https://back-end-i-medic.onrender.com";

export default function HomeScreen({ navigation }) {

  const { profileImage, updateProfileImage } = useContext(ProfileContext);

  const [tratamentos, setTratamentos] = useState([]);
  const [currentDateTime, setCurrentDateTime] = useState(new Date());
  const [loading, setLoading] = useState(false);
  const [expandedCard, setExpandedCard] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const animatedHeight = useRef({}).current;

  /* RELÓGIO */
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  /* BOTÃO VOLTAR */
  useFocusEffect(
    React.useCallback(() => {

      const onBackPress = () => {
        Alert.alert("Sair do app", "Deseja sair do aplicativo?", [
          { text: "Cancelar", style: "cancel" },
          { text: "Sair", onPress: () => BackHandler.exitApp() }
        ]);

        return true;
      };

      const backHandler = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress
      );

      return () => backHandler.remove();

    }, [])
  );

  /* CARREGAMENTO AO ENTRAR NA TELA */
  useFocusEffect(
    React.useCallback(() => {
      fetchTratamentos();
      carregarUsuario();
      carregarFotoPerfil();
    }, [])
  );

  const carregarFotoPerfil = async () => {
    try {

      const savedImage = await AsyncStorage.getItem("profileImage");

      if (savedImage) {
        updateProfileImage(savedImage);
      }

    } catch (error) {
      console.log("Erro ao carregar foto:", error);
    }
  };

  const carregarUsuario = async () => {
    try {

      const admin = await AsyncStorage.getItem("isAdmin");

      setIsAdmin(admin === "true");

    } catch (error) {
      console.log("Erro ao carregar admin:", error);
    }
  };

  /* BUSCAR TRATAMENTOS */
  const fetchTratamentos = async () => {

    setLoading(true);

    try {

      const token = await AsyncStorage.getItem("token");

      if (!token) {
        Alert.alert("Sessão expirada", "Faça login novamente.");
        navigation.replace("Login");
        return;
      }

      const response = await fetch(`${BASE_URL}/tratamento`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        await AsyncStorage.removeItem("token");
        navigation.replace("Login");
        return;
      }

      if (!response.ok) throw new Error("Erro ao buscar tratamentos");

      const lista = await response.json();

      lista.sort((a, b) => new Date(a.data_inicio) - new Date(b.data_inicio));

      setTratamentos(lista);

      lista.forEach((item) => {
        if (!animatedHeight[item.id_tratamento]) {
          animatedHeight[item.id_tratamento] = new Animated.Value(0);
        }
      });

    } catch (error) {

      console.log(error);
      Alert.alert("Erro", "Não foi possível carregar os tratamentos.");

    } finally {

      setLoading(false);

    }
  };

  /* EXPANDIR CARD */
  const toggleCard = (id) => {

    if (!animatedHeight[id]) return;

    if (expandedCard === id) {

      Animated.timing(animatedHeight[id], {
        toValue: 0,
        duration: 300,
        useNativeDriver: false
      }).start();

      setExpandedCard(null);

    } else {

      if (expandedCard !== null && animatedHeight[expandedCard]) {

        Animated.timing(animatedHeight[expandedCard], {
          toValue: 0,
          duration: 300,
          useNativeDriver: false
        }).start();

      }

      Animated.timing(animatedHeight[id], {
        toValue: 70,
        duration: 300,
        useNativeDriver: false
      }).start();

      setExpandedCard(id);
    }
  };

  /* TOAST */
  const showToast = (message) => {

    if (Platform.OS === "android") {
      ToastAndroid.show(message, ToastAndroid.SHORT);
    } else {
      Alert.alert("Aviso", message);
    }

  };

  /* DELETAR */
  const handleDelete = (id) => {

    Alert.alert(
      "Deletar Tratamento",
      "Ao excluir o tratamento, todos os alarmes também serão removidos. Deseja continuar?",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Excluir", style: "destructive", onPress: () => deleteTratamento(id) }
      ]
    );

  };

  const deleteTratamento = async (id) => {

    setDeletingId(id);

    try {

      const token = await AsyncStorage.getItem("token");

      const response = await fetch(`${BASE_URL}/tratamento/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) throw new Error("Erro ao deletar");

      setTratamentos((prev) =>
        prev.filter((item) => item.id_tratamento !== id)
      );

      setExpandedCard(null);

      showToast("Tratamento removido!");

    } catch (error) {

      Alert.alert("Erro", "Não foi possível deletar.");

    } finally {

      setDeletingId(null);

    }
  };

  const handleUpdate = (item) => {
    navigation.navigate("AtualizarTratamento", { tratamento: item });
  };

  return (

    <ScrollView contentContainerStyle={styles.container}>

      <ImageBackground
        source={require("../assets/Rectangle 1.png")}
        style={styles.headerBackground}
      >

        <View style={styles.headerContent}>

          <TouchableOpacity
            onPress={() => navigation.navigate("PerfilScreen")}
          >

            <Image
              style={styles.headerImage}
              source={
                profileImage
                  ? { uri: profileImage }
                  : require("../assets/PerfilLogo.png")
              }
            />

          </TouchableOpacity>

          <View>

            <Text style={styles.headerText}>
              Seja Bem-Vindo 💙
            </Text>

            {isAdmin && (
              <View style={styles.adminBadge}>
                <Text style={styles.adminText}>
                  👑 Administrador
                </Text>
              </View>
            )}

          </View>

        </View>

      </ImageBackground>

      <Text style={styles.text2}>
        Meus medicamentos
      </Text>

      <Text style={styles.dateTime}>
        {format(currentDateTime, "dd/MM/yyyy HH:mm:ss")}
      </Text>

      {loading && (
        <ActivityIndicator size="large" color="#1C6789" />
      )}

      {!loading && tratamentos.length === 0 && (
        <Text style={styles.noData}>
          Você ainda não cadastrou nenhum tratamento.
        </Text>
      )}

      {tratamentos.map((item) => (

        <View key={item.id_tratamento}>

          <TouchableOpacity
            style={styles.card}
            onPress={() => toggleCard(item.id_tratamento)}
            disabled={deletingId === item.id_tratamento}
          >

            <Text style={styles.cardTitle}>
              💊 {item.nome_remedio}
            </Text>

            <Text>Tarja: {item.nome_tarja}</Text>
            <Text>Dosagem: {item.dosagem}</Text>

            <Text>
              📅 Início: {format(new Date(item.data_inicio), "dd/MM/yyyy")}
            </Text>

            <Text>
              🛑 Fim: {format(new Date(item.data_fim), "dd/MM/yyyy")}
            </Text>

          </TouchableOpacity>

          <Animated.View
            style={[
              styles.animatedContainer,
              { height: animatedHeight[item.id_tratamento] || 0 }
            ]}
          >

            <TouchableOpacity
              onPress={() => handleDelete(item.id_tratamento)}
              style={styles.icons}
            >

              {deletingId === item.id_tratamento ? (
                <ActivityIndicator size="small" color="red" />
              ) : (
                <MaterialIcons name="delete" size={24} color="red" />
              )}

            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleUpdate(item)}
              style={styles.icons}
            >

              <Ionicons name="create-outline" size={24} color="#1C6789" />

            </TouchableOpacity>

          </Animated.View>

        </View>

      ))}

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("InserirTratamento")}
      >

        <Text style={styles.textButton}>
          Adicionar Tratamento
        </Text>

      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button2}
        onPress={() => navigation.navigate("QRCode")}
      >

        <Text style={styles.textButton}>
          Escanear QR Code da Bula
        </Text>

      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  container: {
    backgroundColor: "#FFF6EE",
    alignItems: "center",
    flexGrow: 1
  },

  headerBackground: {
    width: "100%",
    height: 180,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20
  },

  headerContent: {
    flexDirection: "row",
    alignItems: "center"
  },

  headerImage: {
    width: 90,
    height: 90,
    borderRadius: 50,
    marginRight: 12,
    borderWidth: 3,
    borderColor: "#FFF"
  },

  headerText: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center"
  },

  adminBadge: {
    backgroundColor: "#FFD700",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 15,
    marginTop: 6,
    alignSelf: "center"
  },

  adminText: {
    fontWeight: "bold",
    fontSize: 12
  },

  text2: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 10
  },

  dateTime: {
    fontSize: 15,
    marginBottom: 20,
    textAlign: "center"
  },

  noData: {
    marginVertical: 20,
    color: "#777",
    textAlign: "center"
  },

card: {
  backgroundColor: "#FFF2C9",

  borderRadius: 26,

  paddingVertical: 26,
  paddingHorizontal: 22,

  marginVertical: 16,

  width: "98%",
  alignSelf: "center",

  shadowColor: "#000",
  shadowOpacity: 0.15,
  shadowOffset: { width: 0, height: 8 },
  shadowRadius: 10,

  elevation: 8
},

  cardTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center"
  },

  animatedContainer: {
    flexDirection: "row",
    justifyContent: "center",
    overflow: "hidden",
    gap: 25
  },

  icons: {
    padding: 14,
    backgroundColor: "#FFF",
    borderRadius: 50,
    elevation: 4,
    margin: 10
  },

  button: {
    width: 260,
    height: 46,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#89EBF6",
    borderRadius: 25,
    marginTop: 35
  },

  button2: {
    width: 260,
    height: 46,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFE79D",
    borderRadius: 25,
    marginTop: 15,
    marginBottom: 30
  },

  textButton: {
    fontSize: 16,
    fontWeight: "bold"
  }

});