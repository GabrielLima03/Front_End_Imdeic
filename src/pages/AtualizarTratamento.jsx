import React, { useEffect, useState, useRef } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
  Pressable,
  ImageBackground,
  ActivityIndicator,
  Animated
} from "react-native";

import DateTimePicker from "@react-native-community/datetimepicker";
import * as Calendar from "expo-calendar";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BlurView } from "expo-blur";

const BASE_URL = "https://back-end-i-medic.onrender.com";

const AtualizarTratamento = ({ route, navigation }) => {

  const { tratamento } = route.params;
  const id = tratamento.id_tratamento;

  const [loading, setLoading] = useState(false);

  const [nomeRemedio, setNomeRemedio] = useState("");
  const [dosagem, setDosagem] = useState("");
  const [tipo, setTipo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [intervaloHoras, setIntervaloHoras] = useState("");

  const [dataInicio, setDataInicio] = useState(new Date());
  const [dataFim, setDataFim] = useState(new Date());

  const [showInicio, setShowInicio] = useState(false);
  const [showHoraInicio, setShowHoraInicio] = useState(false);
  const [showFim, setShowFim] = useState(false);

  const brilhoAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {

    preencherDados();
    animarBrilho();

  }, []);

  const animarBrilho = () => {

    Animated.loop(
      Animated.sequence([
        Animated.timing(brilhoAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true
        }),
        Animated.timing(brilhoAnim, {
          toValue: 0,
          duration: 1200,
          useNativeDriver: true
        })
      ])
    ).start();

  };

  const brilhoOpacity = brilhoAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 1]
  });

  const preencherDados = () => {

    setNomeRemedio(tratamento.nome_remedio || "");
    setDosagem(String(tratamento.dosagem || ""));
    setTipo(tratamento.tipo || "");
    setDescricao(tratamento.descricao || "");
    setIntervaloHoras(String(tratamento.intervalo_horas || ""));

    setDataInicio(
      tratamento.data_inicio
        ? new Date(tratamento.data_inicio)
        : new Date()
    );

    setDataFim(
      tratamento.data_fim
        ? new Date(tratamento.data_fim)
        : new Date()
    );

  };

  /*
  CALENDÁRIO
  */

  const getCalendarId = async () => {

    const { status } = await Calendar.requestCalendarPermissionsAsync();

    if (status !== "granted") {
      Alert.alert("Permissão negada");
      return null;
    }

    const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);

    let calendar = calendars.find(cal => cal.title === "I-Medic");

    if (!calendar) {

      const source = calendars[0].source;

      const newCalendarId = await Calendar.createCalendarAsync({

        title: "I-Medic",
        color: "#00C9FF",
        entityType: Calendar.EntityTypes.EVENT,
        sourceId: source.id,
        source: source,
        name: "I-Medic",
        ownerAccount: "personal",
        accessLevel: Calendar.CalendarAccessLevel.OWNER

      });

      return newCalendarId;
    }

    return calendar.id;

  };

  const excluirEventosAntigos = async () => {

    try {

      const stored = await AsyncStorage.getItem(`eventos_${id}`);

      if (!stored) return;

      const eventos = JSON.parse(stored);

      for (let eventoId of eventos) {

        try {
          await Calendar.deleteEventAsync(eventoId);
        } catch { }

      }

      await AsyncStorage.removeItem(`eventos_${id}`);

    } catch (error) {

      console.log(error);

    }

  };

  const criarEventosNovos = async () => {

    try {

      const calendarId = await getCalendarId();

      if (!calendarId) return;

      let data = new Date(dataInicio);

      const eventosCriados = [];

      while (data <= dataFim) {

        const eventoId = await Calendar.createEventAsync(calendarId, {
          title: `💊 ${nomeRemedio}`,
          notes: descricao,
          startDate: new Date(data),
          endDate: new Date(data.getTime() + 30 * 60000),
          timeZone: "America/Sao_Paulo"
        });

        eventosCriados.push(eventoId);

        data = new Date(
          data.getTime() +
          parseInt(intervaloHoras) * 3600000
        );

      }

      await AsyncStorage.setItem(`eventos_${id}`, JSON.stringify(eventosCriados));

    } catch (error) {

      console.log(error);

    }

  };

  /*
  ATUALIZAR TRATAMENTO
  */

  const atualizarTratamento = async () => {

    if (!nomeRemedio || !dosagem || !tipo || !intervaloHoras) {

      Alert.alert("Erro", "Preencha todos os campos");
      return;

    }

    try {

      setLoading(true);

      const token = await AsyncStorage.getItem("token");

      const response = await fetch(`${BASE_URL}/tratamento/${id}`, {

        method: "PUT",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },

        body: JSON.stringify({

          nome_remedio: nomeRemedio,
          dosagem,
          tipo,
          descricao,
          intervalo_horas: parseInt(intervaloHoras),
          data_inicio: dataInicio.toISOString(),
          data_fim: dataFim.toISOString()

        })

      });

      const data = await response.json();

      if (!response.ok) {

        throw new Error(data.message || "Erro ao atualizar");

      }

      await excluirEventosAntigos();
      await criarEventosNovos();

      Alert.alert("Sucesso", "Tratamento atualizado");

      navigation.goBack();

    } catch (error) {

      Alert.alert("Erro", error.message);

    } finally {

      setLoading(false);

    }

  };

  /*
  RENDER
  */

  return (

    // <ImageBackground
    //   source={require("../assets/backgroundApp.png")}
    //   style={styles.bg}
    // >

      <ScrollView>

        <View style={styles.container}>

          <ImageBackground
            source={require("../assets/Rectangle 1.png")}
            style={styles.header}
          >

            <Image
              source={require("../assets/pilula.png")}
              style={styles.icon}
            />

            <Text style={styles.title}>
              Editar Tratamento
            </Text>

          </ImageBackground>

          <BlurView intensity={60} style={styles.card}>

            <TextInput
              placeholder="Nome do Remédio"
              value={nomeRemedio}
              onChangeText={setNomeRemedio}
              style={styles.input}
            />

            <TextInput
              placeholder="Dosagem"
              value={dosagem}
              onChangeText={setDosagem}
              keyboardType="numeric"
              style={styles.input}
            />

            <TextInput
              placeholder="Descrição"
              value={descricao}
              onChangeText={setDescricao}
              style={styles.input}
            />

            <TextInput
              placeholder="Intervalo em horas"
              value={intervaloHoras}
              onChangeText={setIntervaloHoras}
              keyboardType="numeric"
              style={styles.input}
            />

            <TouchableOpacity
              style={styles.dataBtn}
              onPress={() => setShowInicio(true)}
            >
              <Text>
                📅 {dataInicio.toLocaleDateString()}
              </Text>
            </TouchableOpacity>

            {showInicio && (

              <DateTimePicker
                value={dataInicio}
                mode="date"
                onChange={(e, selected) => {

                  setShowInicio(false);

                  if (selected) {

                    const nova = new Date(selected);
                    nova.setHours(dataInicio.getHours());
                    nova.setMinutes(dataInicio.getMinutes());

                    setDataInicio(nova);

                  }

                }}
              />

            )}

            <TouchableOpacity
              style={styles.dataBtn}
              onPress={() => setShowHoraInicio(true)}
            >
              <Text>
                ⏰ {dataInicio.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit"
                })}
              </Text>
            </TouchableOpacity>

            {showHoraInicio && (

              <DateTimePicker
                value={dataInicio}
                mode="time"
                onChange={(e, selected) => {

                  setShowHoraInicio(false);

                  if (selected) {

                    const nova = new Date(dataInicio);

                    nova.setHours(selected.getHours());
                    nova.setMinutes(selected.getMinutes());

                    setDataInicio(nova);

                  }

                }}
              />

            )}

            <TouchableOpacity
              style={styles.dataBtn}
              onPress={() => setShowFim(true)}
            >
              <Text>
                🛑 {dataFim.toLocaleDateString()}
              </Text>
            </TouchableOpacity>

            {showFim && (

              <DateTimePicker
                value={dataFim}
                mode="date"
                onChange={(e, selected) => {

                  setShowFim(false);

                  if (selected)
                    setDataFim(selected);

                }}
              />

            )}

            <Animated.View
              style={[styles.botao, {
                opacity: brilhoOpacity
              }]}
            >

              <TouchableOpacity
                onPress={atualizarTratamento}
              >

                {loading
                  ? <ActivityIndicator color="#fff" />
                  : <Text style={styles.botaoTexto}>
                    Atualizar Tratamento
                  </Text>
                }

              </TouchableOpacity>

            </Animated.View>

          </BlurView>

          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.voltar}
          >
            <Text style={styles.voltarTexto}>
              Voltar
            </Text>
          </Pressable>

        </View>

      </ScrollView>

    // </ImageBackground>

  );

};

const styles = StyleSheet.create({

  bg: {
    flex: 1
  },

  container: {
    padding: 16
  },

  header: {
    height: 180,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 20
  },

  icon: {
    width: 60,
    height: 60,
    marginBottom: 10
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff"
  },

  card: {
    borderRadius: 20,
    padding: 16,
    overflow: "hidden"
  },

  input: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 12
  },

  dataBtn: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10
  },

  botao: {
    backgroundColor: "#00C9FF",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10
  },

  botaoTexto: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16
  },

  voltar: {
    marginTop: 20,
    alignItems: "center"
  },

  voltarTexto: {
    fontSize: 14,
    color: "#444"
  }

});

export default AtualizarTratamento;