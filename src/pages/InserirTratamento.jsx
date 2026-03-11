
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  FlatList
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import styles from "./style";

export default function InserirTratamento({ navigation }) {

  const [medicamentos, setMedicamentos] = useState([]);
  const [medSelecionado, setMedSelecionado] = useState(null);
  const [tarja, setTarja] = useState(null);
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [dosagem, setDosagem] = useState("");

  useEffect(() => {
    carregarMedicamentos();
  }, []);

  async function carregarMedicamentos() {
    const token = await AsyncStorage.getItem("token");

    const response = await fetch("http://SEU_IP:3000/medicamento", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await response.json();
    setMedicamentos(data);
  }

  async function salvarTratamento() {
    if (!medSelecionado || !tarja || !dataInicio || !dataFim || !dosagem) {
      Alert.alert("Preencha todos os campos");
      return;
    }

    const token = await AsyncStorage.getItem("token");

    const response = await fetch("http://SEU_IP:3000/tratamento", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        id_med: medSelecionado,
        id_tarja: tarja,
        data_inicio: dataInicio,
        data_fim: dataFim,
        dosagem: dosagem
      })
    });

    if (response.status === 201) {
      Alert.alert("Sucesso", "Tratamento criado!");
      navigation.goBack();
    } else {
      Alert.alert("Erro ao criar tratamento");
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Novo Tratamento</Text>

      <Text style={styles.label}>Medicamento</Text>
      <FlatList
        data={medicamentos}
        keyExtractor={(item) => item.id_med.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.itemMed,
              medSelecionado === item.id_med && styles.selected
            ]}
            onPress={() => setMedSelecionado(item.id_med)}
          >
            <Text style={styles.itemText}>{item.nome}</Text>
          </TouchableOpacity>
        )}
      />

      <Text style={styles.label}>Tarja (ID)</Text>
      <TextInput
        style={styles.input}
        value={tarja}
        onChangeText={setTarja}
        keyboardType="numeric"
      />

      <Text style={styles.label}>Data Início (YYYY-MM-DD)</Text>
      <TextInput
        style={styles.input}
        value={dataInicio}
        onChangeText={setDataInicio}
      />

      <Text style={styles.label}>Data Fim (YYYY-MM-DD)</Text>
      <TextInput
        style={styles.input}
        value={dataFim}
        onChangeText={setDataFim}
      />

      <Text style={styles.label}>Dosagem</Text>
      <TextInput
        style={styles.input}
        value={dosagem}
        onChangeText={setDosagem}
      />

      <TouchableOpacity style={styles.button} onPress={salvarTratamento}>
        <Text style={styles.buttonText}>Salvar</Text>
      </TouchableOpacity>
    </View>
  );
}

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
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Modal } from "react-native";

/* === CONFIG GLOBAL === */

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: false, // usamos tela própria
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

const BASE_URL = "https://back-end-i-medic.onrender.com";

/*  */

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

  /* 🔔 DESPERTADOR */
  const [isRinging, setIsRinging] = useState(false);
  const [ringingTitle, setRingingTitle] = useState("");
  const [ringingBody, setRingingBody] = useState("");
  const vibrationRef = useRef(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  /* === INIT === */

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
          bypassDnd: true,
        });
      }

      Notifications.addNotificationReceivedListener((notification) => {
        dispararAlarme(notification);
      });

      Notifications.addNotificationResponseReceivedListener((response) => {
        dispararAlarme(response.notification);
      });
    }

    init();

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();

    return () => stopRinging();
  }, []);

  /* === FUNÇÕES DESPERTADOR === */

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

  /* === FORMAT === */

  function formatarData(date) {
    return date.toISOString().split("T")[0];
  }

  function formatarDataBR(date) {
    return date.toLocaleDateString("pt-BR");
  }

  function formatarHoraBR(date) {
    return date.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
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

  /* === CRIAR TRATAMENTO === */

  async function criarTratamento() {
    if (!nomeRemedio || !dosagem || !intervaloHoras) {
      Alert.alert("Preencha todos os campos.");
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
            : `${dosagem} ml`,
      };

      const response = await fetch(`${BASE_URL}/tratamento`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!data.tratamento?.id_tratamento) {
        throw new Error("Erro ao salvar no banco");
      }

      // 🔔 cria alarmes
      await criarAlarmes();

      // ✅ só navega se tudo deu certo
      Alert.alert("Sucesso", "Tratamento e alarmes criados!", [
        {
          text: "OK",
          onPress: () => navigation.navigate("TabBar"),
        },
      ]);

    } catch (error) {
      console.log(error);
      Alert.alert("Erro", error.message);
    } finally {
      setLoading(false);
    }
  }

  /* === AGENDAR ALARMES === */

  async function criarAlarmes() {
    const intervalo = parseInt(intervaloHoras);

    if (isNaN(intervalo) || intervalo <= 0) {
      throw new Error("Intervalo inválido");
    }

    const { status } = await Notifications.getPermissionsAsync();

    if (status !== "granted") {
      throw new Error("Permissão de notificação não concedida");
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
    let alarmesCriados = 0;

    while (inicio <= fim) {
      if (inicio > agora) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `💊 ${nomeRemedio}`,
            body: `Tomar ${dosagem} ${tipoMedicamento === "comprimido" ? "mg" : "ml"
              }`,
            sound: "default",
          },
          trigger: inicio,
        });

        alarmesCriados++;
      }

      inicio = new Date(
        inicio.getTime() + intervalo * 60 * 60 * 1000
      );
    }

    if (alarmesCriados === 0) {
      throw new Error("Nenhum alarme foi criado");
    }
  }

  /* === TELA DESPERTADOR === */

  if (isRinging) {
    return (
      <View style={styles.ringingContainer}>
        <Text style={styles.ringingTitle}>{ringingTitle}</Text>
        <Text style={styles.ringingBody}>{ringingBody}</Text>

        <TouchableOpacity style={styles.stopButton} onPress={stopRinging}>
          <Text style={styles.stopText}>DESLIGAR</Text>
        </TouchableOpacity>
      </View>
    );
  }

  /* === UI === */

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <ImageBackground
          source={require("../assets/Rectangle 1.png")}
          style={styles.headerBackground}
        >
          <TouchableOpacity
            style={styles.voltarButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.voltarText}>← Voltar</Text>
          </TouchableOpacity>

          <Text style={styles.headerText}>Novo Tratamento</Text>
        </ImageBackground>

        <Animated.View style={{ padding: 20, opacity: fadeAnim }}>

          {/* 1 - Nome */}
          <TextInput
            placeholder="Nome do Medicamento"
            value={nomeRemedio}
            onChangeText={setNomeRemedio}
            style={styles.input}
          />

          {/* 2 - Tipo */}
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

          {/* 3 - Dosagem */}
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

          {/* 4 - Intervalo */}
          <TextInput
            placeholder="Intervalo em horas"
            keyboardType="numeric"
            value={intervaloHoras}
            onChangeText={setIntervaloHoras}
            style={styles.input}
          />

          {/* 5 - Tarja */}
          <TouchableOpacity
            style={[
              styles.selector,
              { borderColor: getTarjaColor(), borderWidth: 2 },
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

          {/* Datas e horário */}
          <TouchableOpacity onPress={() => setShowInicio(true)}>
            <Text style={styles.dateButton}>
              Data Início: {formatarDataBR(dataInicio)}
            </Text>
          </TouchableOpacity>

          {showInicio && (
            <DateTimePicker
              value={dataInicio}
              mode="date"
              display="default"
              onChange={(event, date) => {
                setShowInicio(false);
                if (date) setDataInicio(date);
              }}
            />
          )}

          <TouchableOpacity onPress={() => setShowFim(true)}>
            <Text style={styles.dateButton}>
              Data Fim: {formatarDataBR(dataFim)}
            </Text>
          </TouchableOpacity>

          {showFim && (
            <DateTimePicker
              value={dataFim}
              mode="date"
              display="default"
              onChange={(event, date) => {
                setShowFim(false);
                if (date) setDataFim(date);
              }}
            />
          )}

          <TouchableOpacity onPress={() => setShowHora(true)}>
            <Text style={styles.dateButton}>
              Primeira Dose: {formatarHoraBR(horarioPrimeiraDose)}
            </Text>
          </TouchableOpacity>

          {showHora && (
            <DateTimePicker
              value={horarioPrimeiraDose}
              mode="time"
              display="default"
              onChange={(event, date) => {
                setShowHora(false);
                if (date) setHorarioPrimeiraDose(date);
              }}
            />
          )}

          <TouchableOpacity
            style={styles.criarButton}
            onPress={criarTratamento}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={{ fontWeight: "bold" }}>
                Criar Tratamento
              </Text>
            )}
          </TouchableOpacity>

        </Animated.View>
      </ScrollView>
      <Modal transparent visible={modalTipoVisible} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Tipo de Medicamento</Text>

            <TouchableOpacity
              style={styles.modalOption}
              onPress={() => {
                setTipoMedicamento("comprimido");
                setModalTipoVisible(false);
              }}
            >
              <Text style={styles.modalOptionText}>💊 Comprimido</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalOption}
              onPress={() => {
                setTipoMedicamento("liquido");
                setModalTipoVisible(false);
              }}
            >
              <Text style={styles.modalOptionText}>🧴 Líquido</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalCancel}
              onPress={() => setModalTipoVisible(false)}
            >
              <Text style={{ fontWeight: "bold" }}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <Modal transparent visible={modalTarjaVisible} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Selecione a Tarja</Text>

            {[
              { label: "Sem Tarja", value: 1 },
              { label: "🟡 Tarja Amarela", value: 2 },
              { label: "🔴 Tarja Vermelha", value: 3 },
              { label: "⚫ Tarja Preta", value: 4 },
            ].map((item) => (
              <TouchableOpacity
                key={item.value}
                style={styles.modalOption}
                onPress={() => {
                  setIdTarja(item.value);
                  setModalTarjaVisible(false);
                }}
              >
                <Text style={styles.modalOptionText}>{item.label}</Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.modalCancel}
              onPress={() => setModalTarjaVisible(false)}
            >
              <Text style={{ fontWeight: "bold" }}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

/* === ESTILOS === */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF6EE"
  },

  headerBackground: {
    width: "100%",
    height: 120,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 25,
  },

  headerText: {
    fontSize: 22,
    fontWeight: "bold"
  },

  /* == INPUT == */

  input: {
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 12,
    padding: 14,
    marginBottom: 18,        // 👈 melhor espaçamento
    backgroundColor: "#FFF",
    zIndex: 2,               // 👈 impede bloqueio Android
    elevation: 2,            // 👈 Android
  },

  /* == PICKER == */

  smallPicker: {
    borderRadius: 12,
    backgroundColor: "#FFF",
    marginBottom: 22,        // 👈 distância real do input
    height: 52,
    justifyContent: "center",
    overflow: "hidden",
    zIndex: 1,
    elevation: 1,
  },

  /* == DOSAGEM == */

  dosagemContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 12,
    marginBottom: 18,
    backgroundColor: "#FFF",
    paddingHorizontal: 12,
    zIndex: 2,
    elevation: 2,
  },

  dosagemInput: {
    flex: 1,
    paddingVertical: 14
  },

  unidadeText: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#333"
  },

  /* == DATAS == */

  dateButton: {
    backgroundColor: "#EEE",
    padding: 14,
    borderRadius: 12,
    marginBottom: 15,
  },

  /* == BOTÃO == */

  criarButton: {
    backgroundColor: "#89EBF6",
    padding: 16,
    borderRadius: 25,
    alignItems: "center",
    marginTop: 30,
    elevation: 3,
  },

  /* == DESPERTADOR == */

  ringingContainer: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },

  ringingTitle: {
    fontSize: 28,
    color: "#fff",
    marginBottom: 10,
    fontWeight: "bold",
  },

  ringingBody: {
    fontSize: 18,
    color: "#fff",
    marginBottom: 40,
    textAlign: "center",
    paddingHorizontal: 20,
  },

  stopButton: {
    backgroundColor: "red",
    padding: 25,
    borderRadius: 100,
  },

  stopText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 18,
  },
  selector: {
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 12,
    padding: 14,
    marginBottom: 22,
    backgroundColor: "#FFF",
  },

  selectorText: {
    fontSize: 16,
    color: "#000",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalCard: {
    width: "85%",
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 20,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
  },

  modalOption: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#EEE",
  },

  modalOptionText: {
    fontSize: 16,
    textAlign: "center",
  },

  modalCancel: {
    marginTop: 15,
    alignItems: "center",
  },
  voltarButton: {
    position: "absolute",
    left: 20,
    top: 50,
  },

  voltarText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
  },
});

