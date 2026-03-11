
import React, { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  Image,
  TouchableOpacity,
  Text,
  View,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable
} from 'react-native';
import { TextInputMask } from 'react-native-masked-text';

export default function Cadastro({ navigation }) {

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirma_Senha, setConfirma_Senha] = useState('');
  const [data_nasc, setDataNasc] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCadastro = () => {

    if (!nome || !email || !data_nasc || !senha || !confirma_Senha) {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }

    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Atenção', 'Por favor, insira um e-mail válido.');
      return;
    }

    if (senha.length < 8 || senha.length > 10) {
      Alert.alert('Atenção', 'A senha deve ter entre 8 e 10 caracteres.');
      return;
    }

    if (senha !== confirma_Senha) {
      Alert.alert('Atenção', 'As senhas devem ser iguais.');
      return;
    }

    const dataRegex = /^\d{2}\/\d{2}\/\d{4}$/;
    if (!dataRegex.test(data_nasc)) {
      Alert.alert('Atenção', 'Formato de data inválido. Use DD/MM/AAAA');
      return;
    }

    setLoading(true);

    fetch("https://back-end-i-medic.onrender.com/user/", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        nome,
        email,
        data_nasc,
        senha
      }),
    })
      .then((response) => {
        setLoading(false);
        if (!response.ok) throw new Error("Erro no cadastro");
        return response.json();
      })
      .then(() => {
        Alert.alert("Sucesso", "Cadastro realizado com sucesso!");
        setNome('');
        setEmail('');
        setSenha('');
        setConfirma_Senha('');
        setDataNasc('');
        navigation.navigate("Login");
      })
      .catch((error) => {
        setLoading(false);
        console.error("Erro ao cadastrar:", error);
        Alert.alert("Erro", "Falha ao realizar o cadastro. Tente novamente.");
      });
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >

        <View style={styles.logoContainer}>
          <Image
            style={styles.logo}
            source={require("../assets/imediclogo.png")}
          />
        </View>

        <View style={styles.formContainer}>

          <TextInput
            placeholder='Nome'
            placeholderTextColor='#A9A9A9'
            style={styles.input}
            value={nome}
            onChangeText={setNome}
          />

          <TextInput
            placeholder='E-mail'
            placeholderTextColor='#A9A9A9'
            keyboardType='email-address'
            style={styles.input}
            value={email}
            onChangeText={setEmail}
          />

          <TextInputMask
            placeholder='Data de Nascimento'
            placeholderTextColor='#A9A9A9'
            style={styles.input}
            value={data_nasc}
            onChangeText={setDataNasc}
            type={'datetime'}
            options={{ format: 'DD/MM/YYYY' }}
          />

          <TextInput
            placeholder='Senha'
            placeholderTextColor='#A9A9A9'
            secureTextEntry
            style={styles.input}
            value={senha}
            onChangeText={setSenha}
          />

          <TextInput
            placeholder='Confirmação da senha'
            placeholderTextColor='#A9A9A9'
            secureTextEntry
            style={styles.input}
            value={confirma_Senha}
            onChangeText={setConfirma_Senha}
          />

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleCadastro}
            disabled={loading}
          >
            <Text style={styles.primaryText}>
              {loading ? "Cadastrando..." : "Cadastrar"}
            </Text>
          </TouchableOpacity>

          <Pressable
            style={styles.secondaryButton}
            onPress={() => navigation.navigate("Login")}
          >
            <Text style={styles.secondaryText}>
              Já possuo cadastro
            </Text>
          </Pressable>

        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/* ==== STYLES ==== */

const styles = StyleSheet.create({

  scrollContainer: {
    flexGrow: 1,
    backgroundColor: '#FFF6EE',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingVertical: 40
  },

  logoContainer: {
    marginBottom: 30,
    alignItems: 'center'
  },

  logo: {
    width: 180,
    height: 180,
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

  primaryButton: {
    width: '100%',
    height: 48,
    backgroundColor: '#89EBF6',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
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
  }


import React, { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  Image,
  TouchableOpacity,
  Text,
  View,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable
} from 'react-native';
import { TextInputMask } from 'react-native-masked-text';

export default function Cadastro({ navigation }) {

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirma_Senha, setConfirma_Senha] = useState('');
  const [data_nasc, setDataNasc] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCadastro = () => {

    if (!nome || !email || !data_nasc || !senha || !confirma_Senha) {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }

    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Atenção', 'Por favor, insira um e-mail válido.');
      return;
    }

    if (senha.length < 8 || senha.length > 10) {
      Alert.alert('Atenção', 'A senha deve ter entre 8 e 10 caracteres.');
      return;
    }

    if (senha !== confirma_Senha) {
      Alert.alert('Atenção', 'As senhas devem ser iguais.');
      return;
    }

    const dataRegex = /^\d{2}\/\d{2}\/\d{4}$/;
    if (!dataRegex.test(data_nasc)) {
      Alert.alert('Atenção', 'Formato de data inválido. Use DD/MM/AAAA');
      return;
    }

    setLoading(true);

    fetch("https://back-end-i-medic.onrender.com/user/", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        nome,
        email,
        data_nasc,
        senha
      }),
    })
      .then((response) => {
        setLoading(false);
        if (!response.ok) throw new Error("Erro no cadastro");
        return response.json();
      })
      .then(() => {
        Alert.alert("Sucesso", "Cadastro realizado com sucesso!");
        setNome('');
        setEmail('');
        setSenha('');
        setConfirma_Senha('');
        setDataNasc('');
        navigation.navigate("Login");
      })
      .catch((error) => {
        setLoading(false);
        console.error("Erro ao cadastrar:", error);
        Alert.alert("Erro", "Falha ao realizar o cadastro. Tente novamente.");
      });
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >

        <View style={styles.logoContainer}>
          <Image
            style={styles.logo}
            source={require("../assets/imediclogo.png")}
          />
        </View>

        <View style={styles.formContainer}>

          <TextInput
            placeholder='Nome'
            placeholderTextColor='#A9A9A9'
            style={styles.input}
            value={nome}
            onChangeText={setNome}
          />

          <TextInput
            placeholder='E-mail'
            placeholderTextColor='#A9A9A9'
            keyboardType='email-address'
            style={styles.input}
            value={email}
            onChangeText={setEmail}
          />

          <TextInputMask
            placeholder='Data de Nascimento'
            placeholderTextColor='#A9A9A9'
            style={styles.input}
            value={data_nasc}
            onChangeText={setDataNasc}
            type={'datetime'}
            options={{ format: 'DD/MM/YYYY' }}
          />

          <TextInput
            placeholder='Senha'
            placeholderTextColor='#A9A9A9'
            secureTextEntry
            style={styles.input}
            value={senha}
            onChangeText={setSenha}
          />

          <TextInput
            placeholder='Confirmação da senha'
            placeholderTextColor='#A9A9A9'
            secureTextEntry
            style={styles.input}
            value={confirma_Senha}
            onChangeText={setConfirma_Senha}
          />

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleCadastro}
            disabled={loading}
          >
            <Text style={styles.primaryText}>
              {loading ? "Cadastrando..." : "Cadastrar"}
            </Text>
          </TouchableOpacity>

          <Pressable
            style={styles.secondaryButton}
            onPress={() => navigation.navigate("Login")}
          >
            <Text style={styles.secondaryText}>
              Já possuo cadastro
            </Text>
          </Pressable>

        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/* ==== STYLES ==== */

const styles = StyleSheet.create({

  scrollContainer: {
    flexGrow: 1,
    backgroundColor: '#FFF6EE',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingVertical: 40
  },

  logoContainer: {
    marginBottom: 30,
    alignItems: 'center'
  },

  logo: {
    width: 180,
    height: 180,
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

  primaryButton: {
    width: '100%',
    height: 48,
    backgroundColor: '#89EBF6',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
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
  }


});
