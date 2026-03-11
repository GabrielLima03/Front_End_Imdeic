import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";

import SplashScreen from "./src/pages/splash";
import DashboardScreen from "./src/pages/TelaComecar";
import Login from "./src/pages/login";
import TabBar from "./src/pages/TabBar";
import Cadastro from "./src/pages/cadastro";
import InserirTratamento from "./src/pages/InserirTratamento";
import QRCode from "./src/pages/QRCode";
import PromoTela from "./src/pages/promoTela";
import PerfilScreen from "./src/pages/telaPerfil";
import Setting from "./src/pages/configuracaoScreen";
import AtualizarTratamento from "./src/pages/AtualizarTratamento";

// 👑 ADMIN
import AdminDashboard from "./src/pages/admin/adminDashboard";
import AdminUsuarios from "./src/pages/admin/adminUsuarios";
import AdminUsuarioDetalhe from "./src/pages/admin/adminUsuarioDetalhe";
import AdminTarjas from "./src/pages/admin/adminTarjas";

import { TreatmentProvider } from "./src/components/TreatmentContext";
import { ProfileProvider } from "./src/components/ProfileContext";

const Stack = createStackNavigator();

export default function App() {
  return (
    <TreatmentProvider>
      <ProfileProvider>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Splash" component={SplashScreen} />
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
            <Stack.Screen name="Login" component={Login} />
            <Stack.Screen name="Cadastro" component={Cadastro} />
            <Stack.Screen name="TabBar" component={TabBar} />
            <Stack.Screen name="InserirTratamento" component={InserirTratamento} />
            <Stack.Screen name="QRCode" component={QRCode} />
            <Stack.Screen name="PromoTela" component={PromoTela} />
            <Stack.Screen name="PerfilScreen" component={PerfilScreen} />
            <Stack.Screen name="Setting" component={Setting} />
            <Stack.Screen name="AtualizarTratamento" component={AtualizarTratamento} />

            {/* 👑 ADMIN */}
            <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
            <Stack.Screen name="AdminUsuarios" component={AdminUsuarios} />
            <Stack.Screen name="AdminUsuarioDetalhe" component={AdminUsuarioDetalhe} />
            <Stack.Screen name="AdminTarjas" component={AdminTarjas} />
          </Stack.Navigator>
        </NavigationContainer>
      </ProfileProvider>
    </TreatmentProvider>
  );
}
