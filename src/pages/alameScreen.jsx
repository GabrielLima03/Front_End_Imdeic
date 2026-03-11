
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Alert,
  Platform,
  ImageBackground,
  Vibration,
} from "react-native";
import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function AlarmScreen() {
  const userId = "user_logado_id";

  const [alarmDate, setAlarmDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const [alarmTitle, setAlarmTitle] = useState("");
  const [alarmDescription, setAlarmDescription] = useState("");

  const [alarms, setAlarms] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [isRinging, setIsRinging] = useState(false);
  const [ringingTitle, setRingingTitle] = useState("");
  const [ringingBody, setRingingBody] = useState("");

  const vibrationRef = useRef(null);

  useEffect(() => {
    setupNotifications();
    loadAlarms();

    const receivedListener =
      Notifications.addNotificationReceivedListener((notification) => {
        triggerAlarm(notification);
      });

    const responseListener =
      Notifications.addNotificationResponseReceivedListener((response) => {
        triggerAlarm(response.notification);
      });

    checkLastNotification();

    return () => {
      receivedListener.remove();
      responseListener.remove();
      stopRinging();
    };
  }, []);

  async function setupNotifications() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permissão necessária para alarmes.");
    }

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("alarm-channel", {
        name: "Alarm Channel",
        importance: Notifications.AndroidImportance.MAX,
        sound: "default",
        enableVibrate: true,
        bypassDnd: true,
      });
    }
  }

  const loadAlarms = async () => {
    const stored = await AsyncStorage.getItem(`alarms_${userId}`);
    const parsed = stored ? JSON.parse(stored) : [];
    setAlarms(parsed);
  };

  const saveAlarms = async (updated) => {
    await AsyncStorage.setItem(
      `alarms_${userId}`,
      JSON.stringify(updated)
    );
    setAlarms(updated);
  };

  const triggerAlarm = async (notification) => {
    if (!notification?.request?.identifier) return;

    const { title, body } = notification.request.content;
    const id = notification.request.identifier;

    setRingingTitle(title);
    setRingingBody(body);
    startRinging();

    setAlarms((prev) => {
      const updated = prev.filter((alarm) => alarm.id !== id);
      AsyncStorage.setItem(`alarms_${userId}`, JSON.stringify(updated));
      return updated;
    });
  };

  const checkLastNotification = async () => {
    const response =
      await Notifications.getLastNotificationResponseAsync();

    if (response?.notification) {
      triggerAlarm(response.notification);
    }
  };

  const deleteAlarm = async (id) => {
    await Notifications.cancelScheduledNotificationAsync(id);
    setAlarms((prev) => {
      const updated = prev.filter((alarm) => alarm.id !== id);
      AsyncStorage.setItem(`alarms_${userId}`, JSON.stringify(updated));
      return updated;
    });
  };

  const startRinging = () => {
    if (isRinging) return;

    setIsRinging(true);

    vibrationRef.current = setInterval(() => {
      Vibration.vibrate([0, 1000, 500], true);
    }, 1500);
  };

  const stopRinging = () => {
    Vibration.cancel();
    clearInterval(vibrationRef.current);
    setIsRinging(false);
  };

  const scheduleAlarm = async () => {
    if (alarmDate <= new Date()) {
      Alert.alert("Escolha uma data futura.");
      return;
    }

    if (editingId) {
      await Notifications.cancelScheduledNotificationAsync(editingId);
    }

    const notificationId =
      await Notifications.scheduleNotificationAsync({
        content: {
          title: alarmTitle || "⏰ DESPERTADOR",
          body: alarmDescription || "Alarme tocando!",
          sound: "default",
        },
        trigger: {
          type: "date",
          date: alarmDate,
          channelId: "alarm-channel",
        },
      });

    let updated = alarms.filter((a) => a.id !== editingId);

    updated.push({
      id: notificationId,
      date: alarmDate,
      title: alarmTitle,
      description: alarmDescription,
    });

    await saveAlarms(updated);

    setEditingId(null);
    setAlarmTitle("");
    setAlarmDescription("");

    Alert.alert(editingId ? "Alarme atualizado!" : "Alarme criado!");
  };

  const handleEdit = (alarm) => {
    setAlarmTitle(alarm.title);
    setAlarmDescription(alarm.description);
    setAlarmDate(new Date(alarm.date));
    setEditingId(alarm.id);
  };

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

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <ImageBackground
          source={require("../assets/Rectangle 1.png")}
          style={styles.headerBackground}
        >
          <View style={styles.headerContent}>
            <Image
              source={require("../assets/icon de relogio.png")}
              style={styles.iconClock}
            />
            <Text style={styles.headerText}>Despertador</Text>
          </View>
        </ImageBackground>

        <View style={styles.view2}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={styles.text2}>
              {alarmDate.toLocaleString()}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ paddingHorizontal: 20 }}>
          <TextInput
            placeholder="Título"
            value={alarmTitle}
            onChangeText={setAlarmTitle}
            style={styles.input}
          />

          <TextInput
            placeholder="Descrição"
            value={alarmDescription}
            onChangeText={setAlarmDescription}
            style={[styles.input, { height: 80 }]}
            multiline
          />

          <View style={styles.view2}>
            <TouchableOpacity
              style={styles.button}
              onPress={scheduleAlarm}
            >
              <Text style={styles.text2}>
                {editingId ? "Atualizar Alarme" : "Criar Alarme"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
          <Text style={{ fontWeight: "bold", fontSize: 18 }}>
            Próximos Alarmes
          </Text>

          {alarms.map((alarm) => (
            <TouchableOpacity
              key={alarm.id}
              style={styles.card}
              onPress={() =>
                Alert.alert(
                  alarm.title || "Alarme",
                  "O que deseja fazer?",
                  [
                    { text: "Editar", onPress: () => handleEdit(alarm) },
                    {
                      text: "Excluir",
                      style: "destructive",
                      onPress: () => deleteAlarm(alarm.id),
                    },
                    { text: "Cancelar", style: "cancel" },
                  ]
                )
              }
            >
              <Text style={styles.cardTitle}>
                {alarm.title || "⏰ DESPERTADOR"}
              </Text>
              <Text style={styles.cardDate}>
                {new Date(alarm.date).toLocaleString()}
              </Text>
              <Text style={styles.cardDescription}>
                {alarm.description}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={alarmDate}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={(event, selectedDate) => {
              setShowDatePicker(false);
              if (selectedDate) {
                const updated = new Date(alarmDate);
                updated.setFullYear(
                  selectedDate.getFullYear(),
                  selectedDate.getMonth(),
                  selectedDate.getDate()
                );
                setAlarmDate(updated);
                setTimeout(() => setShowTimePicker(true), 300);
              }
            }}
          />
        )}

        {showTimePicker && (
          <DateTimePicker
            value={alarmDate}
            mode="time"
            is24Hour
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={(event, selectedTime) => {
              setShowTimePicker(false);
              if (selectedTime) {
                const updated = new Date(alarmDate);
                updated.setHours(
                  selectedTime.getHours(),
                  selectedTime.getMinutes(),
                  0
                );
                setAlarmDate(updated);
              }
            }}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF6EE" },
  headerBackground: {
    width: "100%",
    height: 150,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 25,
    borderRadius: 5,
    overflow: "hidden",
  },
  headerContent: { flexDirection: "row", alignItems: "center" },
  iconClock: { width: 70, height: 70, marginRight: 10 },
  headerText: { fontSize: 24, fontWeight: "bold" },
  button: {
    alignItems: "center",
    backgroundColor: "#89EBF6",
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 55,
    elevation: 4,
    marginTop: 20,
  },
  text2: { fontSize: 16, fontWeight: "bold" },
  view2: { alignItems: "center", marginBottom: 20 },
  input: {
    borderColor: "#CCC",
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginVertical: 10,
    backgroundColor: "#FFF",
    fontSize: 16,
  },
  card: {
    backgroundColor: "#1C6789",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 3,
  },
  cardTitle: { fontSize: 16, fontWeight: "bold", color: "#fff" },
  cardDate: { fontSize: 14, color: "#ffffff", marginVertical: 4 },
  cardDescription: { fontSize: 14, color: "#ffffff" },
  ringingContainer: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  ringingTitle: { fontSize: 28, color: "#fff", marginBottom: 10 },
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
  stopText: { color: "#fff", fontWeight: "bold", fontSize: 18 },

import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Alert,
  Platform,
  ImageBackground,
  Vibration,
} from "react-native";
import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function AlarmScreen() {
  const userId = "user_logado_id";

  const [alarmDate, setAlarmDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const [alarmTitle, setAlarmTitle] = useState("");
  const [alarmDescription, setAlarmDescription] = useState("");

  const [alarms, setAlarms] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [isRinging, setIsRinging] = useState(false);
  const [ringingTitle, setRingingTitle] = useState("");
  const [ringingBody, setRingingBody] = useState("");

  const vibrationRef = useRef(null);

  useEffect(() => {
    setupNotifications();
    loadAlarms();

    const receivedListener =
      Notifications.addNotificationReceivedListener((notification) => {
        triggerAlarm(notification);
      });

    const responseListener =
      Notifications.addNotificationResponseReceivedListener((response) => {
        triggerAlarm(response.notification);
      });

    checkLastNotification();

    return () => {
      receivedListener.remove();
      responseListener.remove();
      stopRinging();
    };
  }, []);

  async function setupNotifications() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permissão necessária para alarmes.");
    }

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("alarm-channel", {
        name: "Alarm Channel",
        importance: Notifications.AndroidImportance.MAX,
        sound: "default",
        enableVibrate: true,
        bypassDnd: true,
      });
    }
  }

  const loadAlarms = async () => {
    const stored = await AsyncStorage.getItem(`alarms_${userId}`);
    const parsed = stored ? JSON.parse(stored) : [];
    setAlarms(parsed);
  };

  const saveAlarms = async (updated) => {
    await AsyncStorage.setItem(
      `alarms_${userId}`,
      JSON.stringify(updated)
    );
    setAlarms(updated);
  };

  const triggerAlarm = async (notification) => {
    if (!notification?.request?.identifier) return;

    const { title, body } = notification.request.content;
    const id = notification.request.identifier;

    setRingingTitle(title);
    setRingingBody(body);
    startRinging();

    setAlarms((prev) => {
      const updated = prev.filter((alarm) => alarm.id !== id);
      AsyncStorage.setItem(`alarms_${userId}`, JSON.stringify(updated));
      return updated;
    });
  };

  const checkLastNotification = async () => {
    const response =
      await Notifications.getLastNotificationResponseAsync();

    if (response?.notification) {
      triggerAlarm(response.notification);
    }
  };

  const deleteAlarm = async (id) => {
    await Notifications.cancelScheduledNotificationAsync(id);
    setAlarms((prev) => {
      const updated = prev.filter((alarm) => alarm.id !== id);
      AsyncStorage.setItem(`alarms_${userId}`, JSON.stringify(updated));
      return updated;
    });
  };

  const startRinging = () => {
    if (isRinging) return;

    setIsRinging(true);

    vibrationRef.current = setInterval(() => {
      Vibration.vibrate([0, 1000, 500], true);
    }, 1500);
  };

  const stopRinging = () => {
    Vibration.cancel();
    clearInterval(vibrationRef.current);
    setIsRinging(false);
  };

  const scheduleAlarm = async () => {
    if (alarmDate <= new Date()) {
      Alert.alert("Escolha uma data futura.");
      return;
    }

    if (editingId) {
      await Notifications.cancelScheduledNotificationAsync(editingId);
    }

    const notificationId =
      await Notifications.scheduleNotificationAsync({
        content: {
          title: alarmTitle || "⏰ DESPERTADOR",
          body: alarmDescription || "Alarme tocando!",
          sound: "default",
        },
        trigger: {
          type: "date",
          date: alarmDate,
          channelId: "alarm-channel",
        },
      });

    let updated = alarms.filter((a) => a.id !== editingId);

    updated.push({
      id: notificationId,
      date: alarmDate,
      title: alarmTitle,
      description: alarmDescription,
    });

    await saveAlarms(updated);

    setEditingId(null);
    setAlarmTitle("");
    setAlarmDescription("");

    Alert.alert(editingId ? "Alarme atualizado!" : "Alarme criado!");
  };

  const handleEdit = (alarm) => {
    setAlarmTitle(alarm.title);
    setAlarmDescription(alarm.description);
    setAlarmDate(new Date(alarm.date));
    setEditingId(alarm.id);
  };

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

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <ImageBackground
          source={require("../assets/Rectangle 1.png")}
          style={styles.headerBackground}
        >
          <View style={styles.headerContent}>
            <Image
              source={require("../assets/icon de relogio.png")}
              style={styles.iconClock}
            />
            <Text style={styles.headerText}>Despertador</Text>
          </View>
        </ImageBackground>

        <View style={styles.view2}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={styles.text2}>
              {alarmDate.toLocaleString()}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ paddingHorizontal: 20 }}>
          <TextInput
            placeholder="Título"
            value={alarmTitle}
            onChangeText={setAlarmTitle}
            style={styles.input}
          />

          <TextInput
            placeholder="Descrição"
            value={alarmDescription}
            onChangeText={setAlarmDescription}
            style={[styles.input, { height: 80 }]}
            multiline
          />

          <View style={styles.view2}>
            <TouchableOpacity
              style={styles.button}
              onPress={scheduleAlarm}
            >
              <Text style={styles.text2}>
                {editingId ? "Atualizar Alarme" : "Criar Alarme"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
          <Text style={{ fontWeight: "bold", fontSize: 18 }}>
            Próximos Alarmes
          </Text>

          {alarms.map((alarm) => (
            <TouchableOpacity
              key={alarm.id}
              style={styles.card}
              onPress={() =>
                Alert.alert(
                  alarm.title || "Alarme",
                  "O que deseja fazer?",
                  [
                    { text: "Editar", onPress: () => handleEdit(alarm) },
                    {
                      text: "Excluir",
                      style: "destructive",
                      onPress: () => deleteAlarm(alarm.id),
                    },
                    { text: "Cancelar", style: "cancel" },
                  ]
                )
              }
            >
              <Text style={styles.cardTitle}>
                {alarm.title || "⏰ DESPERTADOR"}
              </Text>
              <Text style={styles.cardDate}>
                {new Date(alarm.date).toLocaleString()}
              </Text>
              <Text style={styles.cardDescription}>
                {alarm.description}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={alarmDate}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={(event, selectedDate) => {
              setShowDatePicker(false);
              if (selectedDate) {
                const updated = new Date(alarmDate);
                updated.setFullYear(
                  selectedDate.getFullYear(),
                  selectedDate.getMonth(),
                  selectedDate.getDate()
                );
                setAlarmDate(updated);
                setTimeout(() => setShowTimePicker(true), 300);
              }
            }}
          />
        )}

        {showTimePicker && (
          <DateTimePicker
            value={alarmDate}
            mode="time"
            is24Hour
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={(event, selectedTime) => {
              setShowTimePicker(false);
              if (selectedTime) {
                const updated = new Date(alarmDate);
                updated.setHours(
                  selectedTime.getHours(),
                  selectedTime.getMinutes(),
                  0
                );
                setAlarmDate(updated);
              }
            }}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF6EE" },
  headerBackground: {
    width: "100%",
    height: 150,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 25,
    borderRadius: 5,
    overflow: "hidden",
  },
  headerContent: { flexDirection: "row", alignItems: "center" },
  iconClock: { width: 70, height: 70, marginRight: 10 },
  headerText: { fontSize: 24, fontWeight: "bold" },
  button: {
    alignItems: "center",
    backgroundColor: "#89EBF6",
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 55,
    elevation: 4,
    marginTop: 20,
  },
  text2: { fontSize: 16, fontWeight: "bold" },
  view2: { alignItems: "center", marginBottom: 20 },
  input: {
    borderColor: "#CCC",
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginVertical: 10,
    backgroundColor: "#FFF",
    fontSize: 16,
  },
  card: {
    backgroundColor: "#1C6789",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 3,
  },
  cardTitle: { fontSize: 16, fontWeight: "bold", color: "#fff" },
  cardDate: { fontSize: 14, color: "#ffffff", marginVertical: 4 },
  cardDescription: { fontSize: 14, color: "#ffffff" },
  ringingContainer: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  ringingTitle: { fontSize: 28, color: "#fff", marginBottom: 10 },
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
  stopText: { color: "#fff", fontWeight: "bold", fontSize: 18 },

});
