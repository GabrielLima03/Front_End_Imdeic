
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

  const { setUserName } = useContext(ProfileContext);

  const BASE_URL = "https://back-end-i-medic.onrender.com";

  const handlelogin = async () => {

    if (!email || !senha) {
      Alert.alert("Atenção", "Preencha email e senha");
      return;
    }

    setLoading(true);
    setError('');

    try {

      const response = await fetch(`${BASE_URL}/login/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, senha })
      });

      const data = await response.json();
      setLoading(false);

      if (data.token) {

        await AsyncStorage.setItem("token", data.token);
        await AsyncStorage.setItem("role", data.user?.role || "user");

        if (data.user?.nome) {
          setUserName(data.user.nome);
        }

        navigation.reset({
          index: 0,
          routes: [
            { name: data.user?.role === "admin" ? "AdminDashboard" : "TabBar" }
          ],
        });

      } else {
        setError(data.message || "Falha no login");
      }

    } catch (err) {
      setLoading(false);
      setError("Erro de conexão. Tente novamente");
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>

        {/* LOGO */}
        <View style={styles.logoContainer}>
          <Image
            source={require('../assets/imediclogo.png')}
            style={styles.logo}
          />
        </View>

        {/* FORM */}
        <View style={styles.formContainer}>

          <TextInput
            style={styles.input}
            placeholder="E-mail"
            placeholderTextColor="#A9A9A9"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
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
            onPress={handlelogin}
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

/* ==== STYLES ==== */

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

  const { setUserName } = useContext(ProfileContext);

  const BASE_URL = "https://back-end-i-medic.onrender.com";

  const handlelogin = async () => {

    if (!email || !senha) {
      Alert.alert("Atenção", "Preencha email e senha");
      return;
    }

    setLoading(true);
    setError('');

    try {

      const response = await fetch(`${BASE_URL}/login/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, senha })
      });

      const data = await response.json();
      setLoading(false);

      if (data.token) {

        await AsyncStorage.setItem("token", data.token);
        await AsyncStorage.setItem("role", data.user?.role || "user");

        if (data.user?.nome) {
          setUserName(data.user.nome);
        }

        navigation.reset({
          index: 0,
          routes: [
            { name: data.user?.role === "admin" ? "AdminDashboard" : "TabBar" }
          ],
        });

      } else {
        setError(data.message || "Falha no login");
      }

    } catch (err) {
      setLoading(false);
      setError("Erro de conexão. Tente novamente");
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.container}>

        {/* LOGO */}
        <View style={styles.logoContainer}>
          <Image
            source={require('../assets/imediclogo.png')}
            style={styles.logo}
          />
        </View>

        {/* FORM */}
        <View style={styles.formContainer}>

          <TextInput
            style={styles.input}
            placeholder="E-mail"
            placeholderTextColor="#A9A9A9"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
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
            onPress={handlelogin}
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

/* ==== STYLES ==== */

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
