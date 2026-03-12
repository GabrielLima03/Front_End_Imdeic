import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';

import AsyncStorage from "@react-native-async-storage/async-storage";
import { ProfileContext } from '../components/ProfileContext';

export default function Login({ navigation }) {

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { updateUserName } = useContext(ProfileContext);

  const BASE_URL = "https://back-end-i-medic.onrender.com";

  const handleLogin = async () => {

    if (!email || !senha) {
      Alert.alert("Atenção", "Preencha email e senha");
      return;
    }

    setLoading(true);
    setError('');

    try {

      console.log("🔵 Iniciando login...");
      console.log("📧 Email:", email);

      const response = await fetch(`${BASE_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email.trim(),
          senha: senha
        })
      });

      console.log("📡 Status:", response.status);

      let data;

      try {
        data = await response.json();
        console.log("📦 Resposta API:", data);
      } catch (jsonError) {
        console.log("❌ Erro ao converter JSON:", jsonError);
        setError("Erro ao interpretar resposta do servidor.");
        setLoading(false);
        return;
      }

      if (!response.ok) {
        console.log("❌ HTTP inválido:", response.status);
        setError(data?.message || "Email ou senha inválidos.");
        setLoading(false);
        return;
      }

      if (!data.token) {
        console.log("❌ Token não retornado:", data);
        setError("Servidor não retornou token.");
        setLoading(false);
        return;
      }

      console.log("✅ Login bem sucedido");

      await AsyncStorage.setItem("token", data.token);
      await AsyncStorage.setItem("role", data.user?.role || "user");

      if (data.user?.nome) {
        await updateUserName(data.user.nome);
      }

      navigation.reset({
        index: 0,
        routes: [
          { name: data.user?.role === "admin" ? "AdminDashboard" : "TabBar" }
        ],
      });

    } catch (err) {

      console.log("🔥 ERRO DE REDE:", err);

      if (err.message.includes("Network")) {
        setError("Erro de conexão com o servidor.");
      } else {
        setError("Erro inesperado no login.");
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>

        <View style={styles.logoContainer}>
          <Image
            source={require('../assets/imediclogo.png')}
            style={styles.logo}
          />
        </View>

        <View style={styles.formContainer}>

          <TextInput
            style={styles.input}
            placeholder="E-mail"
            placeholderTextColor="#A9A9A9"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <TextInput
            style={styles.input}
            placeholder="Senha"
            placeholderTextColor="#A9A9A9"
            value={senha}
            onChangeText={setSenha}
            secureTextEntry
          />

          <Pressable>
            <Text style={styles.forgot}>Esqueci a senha</Text>
          </Pressable>

          {error ? (
            <Text style={styles.error}>{error}</Text>
          ) : null}

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleLogin}
            disabled={loading}
          >
            <Text style={styles.primaryText}>
              {loading ? "Carregando..." : "Login"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => navigation.navigate("Cadastro")}
          >
            <Text style={styles.secondaryText}>
              Não possuo cadastro
            </Text>
          </TouchableOpacity>

        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#FFF6EE',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 25
  },

  logoContainer: {
    alignItems: 'center',
    marginBottom: 40
  },

  logo: {
    width: 200,
    height: 200,
    resizeMode: 'contain'
  },

  formContainer: {
    width: '100%',
    alignItems: 'center'
  },

  input: {
    width: '100%',
    height: 48,
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#34C0FF',
    paddingHorizontal: 20,
    fontSize: 16,
    marginBottom: 15
  },

  forgot: {
    alignSelf: 'flex-start',
    color: '#A9A9A9',
    fontSize: 14,
    marginBottom: 20
  },

  primaryButton: {
    width: '100%',
    height: 48,
    backgroundColor: '#89EBF6',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#34C0FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 6
  },

  primaryText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000'
  },

  secondaryButton: {
    width: '100%',
    height: 48,
    backgroundColor: '#D9D9D9',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center'
  },

  secondaryText: {
    fontSize: 14,
    color: '#8B8B8B'
  },

  error: {
    color: 'red',
    marginBottom: 15,
    textAlign: 'center'
  }

});