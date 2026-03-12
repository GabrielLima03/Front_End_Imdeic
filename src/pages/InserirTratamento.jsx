import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ImageBackground,
  Alert,
  ActivityIndicator,
  Platform,
  Vibration,
  Animated,
  Modal
} from "react-native";

import DateTimePicker from "@react-native-community/datetimepicker";
import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";

/* =========================
CONFIG NOTIFICATION
========================= */

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: false,
    shouldPlaySound: false,
    shouldSetBadge: false
  })
});

const BASE_URL = "https://back-end-i-medic.onrender.com";

/* =========================
COMPONENT
========================= */

export default function InserirTratamento({ navigation }) {

  const [token, setToken] = useState(null);

  const [nomeRemedio, setNomeRemedio] = useState("");
  const [tipoMedicamento, setTipoMedicamento] = useState("comprimido");
  const [dosagem, setDosagem] = useState("");
  const [intervaloHoras, setIntervaloHoras] = useState("");

  const [idTarja, setIdTarja] = useState(1);

  const [modalTipoVisible, setModalTipoVisible] = useState(false);
  const [modalTarjaVisible, setModalTarjaVisible] = useState(false);

  const [dataInicio, setDataInicio] = useState(new Date());
  const [dataFim, setDataFim] = useState(new Date());
  const [horarioPrimeiraDose, setHorarioPrimeiraDose] = useState(new Date());

  const [showInicio, setShowInicio] = useState(false);
  const [showFim, setShowFim] = useState(false);
  const [showHora, setShowHora] = useState(false);

  const [loading, setLoading] = useState(false);

  /* =========================
DESPERTADOR
========================= */

  const [isRinging, setIsRinging] = useState(false);
  const [ringingTitle, setRingingTitle] = useState("");
  const [ringingBody, setRingingBody] = useState("");

  const vibrationRef = useRef(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  /* =========================
INIT
========================= */

  useEffect(() => {

    async function init() {

      const savedToken = await AsyncStorage.getItem("token");
      setToken(savedToken);

      await Notifications.requestPermissionsAsync();

      if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("alarm-channel", {
          name: "Alarm Channel",
          importance: Notifications.AndroidImportance.MAX,
          sound: "default",
          enableVibrate: true,
          bypassDnd: true
        });
      }

      Notifications.addNotificationReceivedListener(notification => {
        dispararAlarme(notification);
      });

      Notifications.addNotificationResponseReceivedListener(response => {
        dispararAlarme(response.notification);
      });

    }

    init();

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 700,
      useNativeDriver: true
    }).start();

    iniciarGlow();

    return () => stopRinging();

  }, []);

  /* =========================
GLOW BUTTON
========================= */

  function iniciarGlow() {

    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: false
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: false
        })
      ])
    ).start();

  }

  const glowColor = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["#89EBF6", "#00E5FF"]
  });

  /* =========================
DESPERTADOR
========================= */

  function dispararAlarme(notification) {

    const { title, body } = notification.request.content;

    setRingingTitle(title);
    setRingingBody(body);

    iniciarDespertador();

  }

  function iniciarDespertador() {

    if (isRinging) return;

    setIsRinging(true);

    vibrationRef.current = setInterval(() => {
      Vibration.vibrate([0, 1000, 500], true);
    }, 1500);

  }

  function stopRinging() {

    Vibration.cancel();
    clearInterval(vibrationRef.current);
    setIsRinging(false);

  }

  /* =========================
FORMAT
========================= */

  function formatarData(date) {
    return date.toISOString().split("T")[0];
  }

  function formatarDataBR(date) {
    return date.toLocaleDateString("pt-BR");
  }

  function formatarHoraBR(date) {
    return date.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function getTarjaColor() {

    switch (idTarja) {

      case 2:
        return "#FFD600";

      case 3:
        return "#FF4D4D";

      case 4:
        return "#000";

      default:
        return "#CFCFCF";

    }

  }

  /* =========================
CRIAR TRATAMENTO
========================= */

  async function criarTratamento() {

    if (!nomeRemedio || !dosagem || !intervaloHoras) {
      Alert.alert("Preencha todos os campos");
      return;
    }

    setLoading(true);

    try {

      const payload = {

        nome_remedio: nomeRemedio,
        id_tarja: idTarja,
        data_inicio: formatarData(dataInicio),
        data_fim: formatarData(dataFim),

        dosagem:
          tipoMedicamento === "comprimido"
            ? `${dosagem} mg`
            : `${dosagem} ml`

      };

      const response = await fetch(`${BASE_URL}/tratamento`, {

        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },

        body: JSON.stringify(payload)

      });

      const data = await response.json();

      if (!data.tratamento?.id_tratamento) {
        throw new Error("Erro ao salvar no banco");
      }

      await criarAlarmes();

      Alert.alert("Sucesso", "Tratamento criado!", [
        {
          text: "OK",
          onPress: () => navigation.navigate("TabBar")
        }
      ]);

    } catch (error) {

      console.log(error);
      Alert.alert("Erro", error.message);

    } finally {

      setLoading(false);

    }

  }

  /* =========================
CRIAR ALARMES
========================= */

  async function criarAlarmes() {

    const intervalo = parseInt(intervaloHoras);

    if (isNaN(intervalo) || intervalo <= 0) {
      throw new Error("Intervalo inválido");
    }

    const { status } = await Notifications.getPermissionsAsync();

    if (status !== "granted") {
      throw new Error("Permissão de notificação negada");
    }

    let inicio = new Date(dataInicio);

    inicio.setHours(
      horarioPrimeiraDose.getHours(),
      horarioPrimeiraDose.getMinutes(),
      0,
      0
    );

    let fim = new Date(dataFim);
    fim.setHours(23, 59, 59, 999);

    const agora = new Date();

    while (inicio <= fim) {

      if (inicio > agora) {

        await Notifications.scheduleNotificationAsync({

          content: {
            title: `💊 ${nomeRemedio}`,
            body: `Tomar ${dosagem} ${tipoMedicamento === "comprimido" ? "mg" : "ml"}`,
            sound: "default"
          },

          trigger: inicio

        });

      }

      inicio = new Date(
        inicio.getTime() + intervalo * 60 * 60 * 1000
      );

    }

  }

  /* =========================
TELA DESPERTADOR
========================= */

  if (isRinging) {

    return (

      <View style={styles.ringingContainer}>

        <Text style={styles.ringingTitle}>{ringingTitle}</Text>

        <Text style={styles.ringingBody}>{ringingBody}</Text>

        <TouchableOpacity
          style={styles.stopButton}
          onPress={stopRinging}
        >
          <Text style={styles.stopText}>DESLIGAR</Text>
        </TouchableOpacity>

      </View>

    );

  }

  /* =========================
UI
========================= */

  return (

    <SafeAreaView style={styles.container}>

      <ScrollView>

        <ImageBackground
          source={require("../assets/Rectangle 1.png")}
          style={styles.header}
        >

          <TouchableOpacity
            style={styles.voltar}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.voltarText}>← Voltar</Text>
          </TouchableOpacity>

          <Text style={styles.headerText}>
            Novo Tratamento
          </Text>

        </ImageBackground>

        <Animated.View
          style={{ opacity: fadeAnim, padding: 20 }}
        >

          <TextInput
            placeholder="Nome do medicamento"
            value={nomeRemedio}
            onChangeText={setNomeRemedio}
            style={styles.input}
          />

          <TouchableOpacity
            style={styles.selector}
            onPress={() => setModalTipoVisible(true)}
          >
            <Text style={styles.selectorText}>
              {tipoMedicamento === "comprimido"
                ? "💊 Comprimido"
                : "🧴 Líquido"}
            </Text>
          </TouchableOpacity>

          <View style={styles.dosagemContainer}>

            <TextInput
              placeholder="Dosagem"
              keyboardType="numeric"
              value={dosagem}
              onChangeText={setDosagem}
              style={styles.dosagemInput}
            />

            <Text style={styles.unidadeText}>
              {tipoMedicamento === "comprimido" ? "mg" : "ml"}
            </Text>

          </View>

          <TextInput
            placeholder="Intervalo em horas"
            keyboardType="numeric"
            value={intervaloHoras}
            onChangeText={setIntervaloHoras}
            style={styles.input}
          />

          <TouchableOpacity
            style={[
              styles.selector,
              { borderColor: getTarjaColor(), borderWidth: 2 }
            ]}
            onPress={() => setModalTarjaVisible(true)}
          >
            <Text style={styles.selectorText}>

              {idTarja === 1 && "Sem Tarja"}
              {idTarja === 2 && "🟡 Tarja Amarela"}
              {idTarja === 3 && "🔴 Tarja Vermelha"}
              {idTarja === 4 && "⚫ Tarja Preta"}

            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setShowInicio(true)}
          >
            <Text style={styles.dateButton}>
              Data Início: {formatarDataBR(dataInicio)}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setShowFim(true)}
          >
            <Text style={styles.dateButton}>
              Data Fim: {formatarDataBR(dataFim)}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setShowHora(true)}
          >
            <Text style={styles.dateButton}>
              Primeira Dose: {formatarHoraBR(horarioPrimeiraDose)}
            </Text>
          </TouchableOpacity>

          <Animated.View
            style={[
              styles.criarButton,
              { backgroundColor: glowColor }
            ]}
          >

            <TouchableOpacity onPress={criarTratamento}>

              {loading ? (
                <ActivityIndicator color="#000" />
              ) : (
                <Text style={styles.criarText}>
                  Criar Tratamento
                </Text>
              )}

            </TouchableOpacity>

          </Animated.View>

        </Animated.View>

      </ScrollView>

    </SafeAreaView>

  );

}

/* =========================
ESTILOS
========================= */

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#FFF6EE"
  },

  header: {
    height: 120,
    justifyContent: "center",
    alignItems: "center"
  },

  headerText: {
    fontSize: 22,
    fontWeight: "bold"
  },

  voltar: {
    position: "absolute",
    left: 20,
    top: 50
  },

  voltarText: {
    fontSize: 16,
    fontWeight: "bold"
  },

  input: {
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 12,
    padding: 14,
    marginBottom: 18,
    backgroundColor: "#FFF"
  },

  selector: {
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 12,
    padding: 14,
    marginBottom: 18,
    backgroundColor: "#FFF"
  },

  selectorText: {
    fontSize: 16
  },

  dosagemContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 12,
    marginBottom: 18,
    backgroundColor: "#FFF",
    paddingHorizontal: 12
  },

  dosagemInput: {
    flex: 1,
    paddingVertical: 14
  },

  unidadeText: {
    fontWeight: "bold",
    fontSize: 16
  },

  dateButton: {
    backgroundColor: "#EEE",
    padding: 14,
    borderRadius: 12,
    marginBottom: 15
  },

  criarButton: {
    padding: 16,
    borderRadius: 25,
    alignItems: "center",
    marginTop: 30
  },

  criarText: {
    fontWeight: "bold"
  },

  ringingContainer: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center"
  },

  ringingTitle: {
    fontSize: 28,
    color: "#fff",
    marginBottom: 10,
    fontWeight: "bold"
  },

  ringingBody: {
    fontSize: 18,
    color: "#fff",
    marginBottom: 40
  },

  stopButton: {
    backgroundColor: "red",
    padding: 25,
    borderRadius: 100
  },

  stopText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 18
  }

});