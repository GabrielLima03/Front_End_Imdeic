
import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  ScrollView,
  Animated,
  Dimensions
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { MaterialIcons } from "@expo/vector-icons";
import { LineChart } from "react-native-chart-kit";

const screenWidth = Dimensions.get("window").width;

export default function AdminDashboard({ navigation }) {

  /* ====
     ESTADOS
  ===== */

  const [menuAberto, setMenuAberto] = useState(false);

  const slideAnim = useRef(new Animated.Value(-260)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;

  const fadeCards = useRef(new Animated.Value(0)).current;
  const translateCards = useRef(new Animated.Value(40)).current;

  const fadeChart = useRef(new Animated.Value(0)).current;
  const translateChart = useRef(new Animated.Value(60)).current;

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalAdmins: 0,
    totalTratamentos: 0,
    backendStatus: "offline"
  });

  const BASE_URL = "https://back-end-i-medic.onrender.com";

  /* ====
     USE EFFECT
  ===== */

  useEffect(() => {
    carregarDashboard();
    animarEntrada();
  }, []);

  /* ====
     ANIMAÇÕES
  ===== */

  const animarEntrada = () => {
    Animated.stagger(200, [
      Animated.parallel([
        Animated.timing(fadeCards, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true
        }),
        Animated.timing(translateCards, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true
        })
      ]),
      Animated.parallel([
        Animated.timing(fadeChart, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true
        }),
        Animated.timing(translateChart, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true
        })
      ])
    ]).start();
  };

  const toggleMenu = () => {
    if (menuAberto) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -260,
          duration: 300,
          useNativeDriver: false
        }),
        Animated.timing(overlayOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false
        })
      ]).start(() => setMenuAberto(false));
    } else {
      setMenuAberto(true);
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false
        }),
        Animated.timing(overlayOpacity, {
          toValue: 0.4,
          duration: 300,
          useNativeDriver: false
        })
      ]).start();
    }
  };

  /* ====
     API
  ===== */

  const carregarDashboard = async () => {
    try {
      const token = await AsyncStorage.getItem("token");

      const response = await fetch(`${BASE_URL}/admin/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();

      setStats({
        totalUsers: data.estatisticas?.usuarios || 0,
        totalAdmins: data.estatisticas?.admins || 0,
        totalTratamentos: data.estatisticas?.tratamentos || 0,
        backendStatus: data.sistema?.status || "offline"
      });

    } catch {
      setStats(prev => ({ ...prev, backendStatus: "offline" }));
    }
  };

  /* ====
     LOGOUT
  ===== */

  const logout = async () => {
    await AsyncStorage.removeItem("token");
    await AsyncStorage.removeItem("role");

    navigation.reset({
      index: 0,
      routes: [{ name: "Login" }]
    });
  };

  /* ====
     DADOS DO GRÁFICO
  ===== */

  const chartData = {
    labels: ["Usuários", "Admins", "Tratamentos"],
    datasets: [{
      data: [
        stats.totalUsers,
        stats.totalAdmins,
        stats.totalTratamentos
      ]
    }]
  };

  /* ====
     COMPONENTE CARD ANIMADO
  ===== */

  const AnimatedCard = ({ children, onPress }) => {
    const scale = useRef(new Animated.Value(1)).current;

    const onPressIn = () => {
      Animated.spring(scale, {
        toValue: 0.96,
        useNativeDriver: true
      }).start();
    };

    const onPressOut = () => {
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true
      }).start();
    };

    return (
      <Animated.View style={{ transform: [{ scale }] }}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          onPress={onPress}
          style={styles.card}
        >
          {children}
        </TouchableOpacity>
      </Animated.View>
    );
  };

  /* ====
     RENDER
  ===== */

  return (
    <View style={{ flex: 1, backgroundColor: "#FFF6EE" }}>

      {menuAberto && (
        <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
          <TouchableOpacity style={{ flex: 1 }} onPress={toggleMenu} />
        </Animated.View>
      )}

      <Animated.View style={[styles.drawer, { left: slideAnim }]}>
        <Text style={styles.drawerTitle}>Painel Admin</Text>

        <TouchableOpacity style={styles.drawerItem} onPress={toggleMenu}>
          <MaterialIcons name="dashboard" size={22} color="#1C6789" />
          <Text style={styles.drawerText}>Dashboard</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.drawerItem}
          onPress={() => {
            toggleMenu();
            navigation.navigate("AdminUsuarios");
          }}
        >
          <MaterialIcons name="people" size={22} color="#1C6789" />
          <Text style={styles.drawerText}>Usuários</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.drawerItem}
          onPress={() => {
            toggleMenu();
            navigation.navigate("AdminTarjas");
          }}
        >
          <MaterialIcons name="add-box" size={22} color="#1C6789" />
          <Text style={styles.drawerText}>Inserir Tarja</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.drawerItem}
          onPress={() => {
            toggleMenu();
            navigation.navigate("TabBar"); // ajuste se necessário
          }}
        >
          <MaterialIcons name="medical-services" size={22} color="#1C6789" />
          <Text style={styles.drawerText}>Modo Usuário</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.drawerItem, { marginTop: 30 }]}
          onPress={logout}
        >
          <MaterialIcons name="logout" size={22} color="#FF6B6B" />
          <Text style={[styles.drawerText, { color: "#FF6B6B" }]}>
            Sair
          </Text>
        </TouchableOpacity>
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false}>

        <ImageBackground
          source={require("../../assets/Rectangle 1.png")}
          style={styles.header}
        >
          <TouchableOpacity style={styles.menuIcon} onPress={toggleMenu}>
            <MaterialIcons name="menu" size={38} color="#000" />
          </TouchableOpacity>

          <Text style={styles.headerText}>
            Dashboard Administrativo 👑
          </Text>
        </ImageBackground>

        <Animated.View
          style={{
            opacity: fadeCards,
            transform: [{ translateY: translateCards }]
          }}
        >
          <View style={styles.statsContainer}>

            <AnimatedCard onPress={() => navigation.navigate("AdminUsuarios")}>
              <Text style={styles.cardTitle}>👥 Usuários</Text>
              <Text style={styles.cardValue}>{stats.totalUsers}</Text>
            </AnimatedCard>

            <AnimatedCard>
              <Text style={styles.cardTitle}>👑 Admins</Text>
              <Text style={styles.cardValue}>{stats.totalAdmins}</Text>
            </AnimatedCard>

            <AnimatedCard>
              <Text style={styles.cardTitle}>💊 Tratamentos</Text>
              <Text style={styles.cardValue}>{stats.totalTratamentos}</Text>
            </AnimatedCard>

          </View>
        </Animated.View>

        <Animated.View
          style={{
            opacity: fadeChart,
            transform: [{ translateY: translateChart }]
          }}
        >
          <Text style={styles.graphTitle}>
            📊 Visão Geral do Sistema
          </Text>

          <LineChart
            data={chartData}
            width={screenWidth}
            height={220}
            chartConfig={{
              backgroundGradientFrom: "#FFF6EE",
              backgroundGradientTo: "#FFF6EE",
              decimalPlaces: 0,
              color: () => "#1C6789"
            }}
          />
        </Animated.View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({

  header: {
    width: "100%",
    height: 160,
    justifyContent: "center",
    alignItems: "center"
  },

  menuIcon: {
    position: "absolute",
    left: 20,
    top: 40
  },

  headerText: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#000"
  },

  statsContainer: {
    paddingHorizontal: 20,
    marginTop: 20
  },

  card: {
    backgroundColor: "#FFF2C9",
    borderRadius: 18,
    padding: 20,
    marginVertical: 10,
    elevation: 6
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5
  },

  cardValue: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#1C6789"
  },

  graphTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 20,
    marginTop: 20
  },

  drawer: {
    position: "absolute",
    top: 0,
    width: 260,
    height: "100%",
    backgroundColor: "#FFF6EE",
    paddingTop: 80,
    paddingHorizontal: 20,
    elevation: 10,
    zIndex: 1000
  },

  drawerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 30
  },

  drawerItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20
  },

  drawerText: {
    marginLeft: 15,
    fontSize: 16,
    fontWeight: "bold",
    color: "#1C6789"
  },

  overlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
    backgroundColor: "#000",
    zIndex: 500
  }


import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  ScrollView,
  Animated,
  Dimensions
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { MaterialIcons } from "@expo/vector-icons";
import { LineChart } from "react-native-chart-kit";

const screenWidth = Dimensions.get("window").width;

export default function AdminDashboard({ navigation }) {

  /* ====
     ESTADOS
  ===== */

  const [menuAberto, setMenuAberto] = useState(false);

  const slideAnim = useRef(new Animated.Value(-260)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;

  const fadeCards = useRef(new Animated.Value(0)).current;
  const translateCards = useRef(new Animated.Value(40)).current;

  const fadeChart = useRef(new Animated.Value(0)).current;
  const translateChart = useRef(new Animated.Value(60)).current;

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalAdmins: 0,
    totalTratamentos: 0,
    backendStatus: "offline"
  });

  const BASE_URL = "https://back-end-i-medic.onrender.com";

  /* ====
     USE EFFECT
  ===== */

  useEffect(() => {
    carregarDashboard();
    animarEntrada();
  }, []);

  /* ====
     ANIMAÇÕES
  ===== */

  const animarEntrada = () => {
    Animated.stagger(200, [
      Animated.parallel([
        Animated.timing(fadeCards, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true
        }),
        Animated.timing(translateCards, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true
        })
      ]),
      Animated.parallel([
        Animated.timing(fadeChart, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true
        }),
        Animated.timing(translateChart, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true
        })
      ])
    ]).start();
  };

  const toggleMenu = () => {
    if (menuAberto) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -260,
          duration: 300,
          useNativeDriver: false
        }),
        Animated.timing(overlayOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false
        })
      ]).start(() => setMenuAberto(false));
    } else {
      setMenuAberto(true);
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false
        }),
        Animated.timing(overlayOpacity, {
          toValue: 0.4,
          duration: 300,
          useNativeDriver: false
        })
      ]).start();
    }
  };

  /* ====
     API
  ===== */

  const carregarDashboard = async () => {
    try {
      const token = await AsyncStorage.getItem("token");

      const response = await fetch(`${BASE_URL}/admin/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();

      setStats({
        totalUsers: data.estatisticas?.usuarios || 0,
        totalAdmins: data.estatisticas?.admins || 0,
        totalTratamentos: data.estatisticas?.tratamentos || 0,
        backendStatus: data.sistema?.status || "offline"
      });

    } catch {
      setStats(prev => ({ ...prev, backendStatus: "offline" }));
    }
  };

  /* ====
     LOGOUT
  ===== */

  const logout = async () => {
    await AsyncStorage.removeItem("token");
    await AsyncStorage.removeItem("role");

    navigation.reset({
      index: 0,
      routes: [{ name: "Login" }]
    });
  };

  /* ====
     DADOS DO GRÁFICO
  ===== */

  const chartData = {
    labels: ["Usuários", "Admins", "Tratamentos"],
    datasets: [{
      data: [
        stats.totalUsers,
        stats.totalAdmins,
        stats.totalTratamentos
      ]
    }]
  };

  /* ====
     COMPONENTE CARD ANIMADO
  ===== */

  const AnimatedCard = ({ children, onPress }) => {
    const scale = useRef(new Animated.Value(1)).current;

    const onPressIn = () => {
      Animated.spring(scale, {
        toValue: 0.96,
        useNativeDriver: true
      }).start();
    };

    const onPressOut = () => {
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true
      }).start();
    };

    return (
      <Animated.View style={{ transform: [{ scale }] }}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          onPress={onPress}
          style={styles.card}
        >
          {children}
        </TouchableOpacity>
      </Animated.View>
    );
  };

  /* ====
     RENDER
  ===== */

  return (
    <View style={{ flex: 1, backgroundColor: "#FFF6EE" }}>

      {menuAberto && (
        <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
          <TouchableOpacity style={{ flex: 1 }} onPress={toggleMenu} />
        </Animated.View>
      )}

      <Animated.View style={[styles.drawer, { left: slideAnim }]}>
        <Text style={styles.drawerTitle}>Painel Admin</Text>

        <TouchableOpacity style={styles.drawerItem} onPress={toggleMenu}>
          <MaterialIcons name="dashboard" size={22} color="#1C6789" />
          <Text style={styles.drawerText}>Dashboard</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.drawerItem}
          onPress={() => {
            toggleMenu();
            navigation.navigate("AdminUsuarios");
          }}
        >
          <MaterialIcons name="people" size={22} color="#1C6789" />
          <Text style={styles.drawerText}>Usuários</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.drawerItem}
          onPress={() => {
            toggleMenu();
            navigation.navigate("AdminTarjas");
          }}
        >
          <MaterialIcons name="add-box" size={22} color="#1C6789" />
          <Text style={styles.drawerText}>Inserir Tarja</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.drawerItem}
          onPress={() => {
            toggleMenu();
            navigation.navigate("TabBar"); // ajuste se necessário
          }}
        >
          <MaterialIcons name="medical-services" size={22} color="#1C6789" />
          <Text style={styles.drawerText}>Modo Usuário</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.drawerItem, { marginTop: 30 }]}
          onPress={logout}
        >
          <MaterialIcons name="logout" size={22} color="#FF6B6B" />
          <Text style={[styles.drawerText, { color: "#FF6B6B" }]}>
            Sair
          </Text>
        </TouchableOpacity>
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false}>

        <ImageBackground
          source={require("../../assets/Rectangle 1.png")}
          style={styles.header}
        >
          <TouchableOpacity style={styles.menuIcon} onPress={toggleMenu}>
            <MaterialIcons name="menu" size={38} color="#000" />
          </TouchableOpacity>

          <Text style={styles.headerText}>
            Dashboard Administrativo 👑
          </Text>
        </ImageBackground>

        <Animated.View
          style={{
            opacity: fadeCards,
            transform: [{ translateY: translateCards }]
          }}
        >
          <View style={styles.statsContainer}>

            <AnimatedCard onPress={() => navigation.navigate("AdminUsuarios")}>
              <Text style={styles.cardTitle}>👥 Usuários</Text>
              <Text style={styles.cardValue}>{stats.totalUsers}</Text>
            </AnimatedCard>

            <AnimatedCard>
              <Text style={styles.cardTitle}>👑 Admins</Text>
              <Text style={styles.cardValue}>{stats.totalAdmins}</Text>
            </AnimatedCard>

            <AnimatedCard>
              <Text style={styles.cardTitle}>💊 Tratamentos</Text>
              <Text style={styles.cardValue}>{stats.totalTratamentos}</Text>
            </AnimatedCard>

          </View>
        </Animated.View>

        <Animated.View
          style={{
            opacity: fadeChart,
            transform: [{ translateY: translateChart }]
          }}
        >
          <Text style={styles.graphTitle}>
            📊 Visão Geral do Sistema
          </Text>

          <LineChart
            data={chartData}
            width={screenWidth}
            height={220}
            chartConfig={{
              backgroundGradientFrom: "#FFF6EE",
              backgroundGradientTo: "#FFF6EE",
              decimalPlaces: 0,
              color: () => "#1C6789"
            }}
          />
        </Animated.View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({

  header: {
    width: "100%",
    height: 160,
    justifyContent: "center",
    alignItems: "center"
  },

  menuIcon: {
    position: "absolute",
    left: 20,
    top: 40
  },

  headerText: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#000"
  },

  statsContainer: {
    paddingHorizontal: 20,
    marginTop: 20
  },

  card: {
    backgroundColor: "#FFF2C9",
    borderRadius: 18,
    padding: 20,
    marginVertical: 10,
    elevation: 6
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5
  },

  cardValue: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#1C6789"
  },

  graphTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 20,
    marginTop: 20
  },

  drawer: {
    position: "absolute",
    top: 0,
    width: 260,
    height: "100%",
    backgroundColor: "#FFF6EE",
    paddingTop: 80,
    paddingHorizontal: 20,
    elevation: 10,
    zIndex: 1000
  },

  drawerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 30
  },

  drawerItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20
  },

  drawerText: {
    marginLeft: 15,
    fontSize: 16,
    fontWeight: "bold",
    color: "#1C6789"
  },

  overlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
    backgroundColor: "#000",
    zIndex: 500
  }


});
