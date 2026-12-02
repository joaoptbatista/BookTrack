import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { C } from "../theme";
import HomeScreen from "../screens/HomeScreen";
import LibraryScreen from "../screens/LibraryScreen";
import DiscoverScreen from "../screens/DiscoverScreen";
import SessionsScreen from "../screens/SessionsScreen";
import GoalsScreen from "../screens/GoalsScreen";
import DetailsScreen from "../screens/DetailsScreen";
import BookFormScreen from "../screens/BookFormScreen";
import SessionFormScreen from "../screens/SessionFormScreen";
import GoalFormScreen from "../screens/GoalFormScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const tabIcon = (name) => ({ color, size }) => <Ionicons name={name} size={size} color={color} />;

// Bottom Tab Navigation: principais áreas do app
function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.green,
        tabBarInactiveTintColor: C.muted,
        tabBarStyle: { backgroundColor: "#fff", borderTopColor: C.line },
        tabBarLabelStyle: { fontSize: 11 },
      }}
    >
      <Tab.Screen name="Início" component={HomeScreen} options={{ tabBarIcon: tabIcon("home-outline") }} />
      <Tab.Screen name="Biblioteca" component={LibraryScreen} options={{ tabBarIcon: tabIcon("library-outline") }} />
      <Tab.Screen name="Descobrir" component={DiscoverScreen} options={{ tabBarIcon: tabIcon("search-outline") }} />
      <Tab.Screen name="Leitura" component={SessionsScreen} options={{ tabBarIcon: tabIcon("book-outline") }} />
      <Tab.Screen name="Metas" component={GoalsScreen} options={{ tabBarIcon: tabIcon("trophy-outline") }} />
    </Tab.Navigator>
  );
}

// Stack Navigation: telas de detalhe e formulários (avançar/voltar, com parâmetros)
export default function Navigation() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: C.bg },
          headerTintColor: C.ink,
          headerTitleStyle: { fontWeight: "700" },
          contentStyle: { backgroundColor: C.bg },
        }}
      >
        <Stack.Screen name="Principal" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen name="Detalhes" component={DetailsScreen} options={{ title: "Detalhes do livro" }} />
        <Stack.Screen name="LivroForm" component={BookFormScreen} options={{ title: "Livro" }} />
        <Stack.Screen name="SessaoForm" component={SessionFormScreen} options={{ title: "Sessão de leitura" }} />
        <Stack.Screen name="MetaForm" component={GoalFormScreen} options={{ title: "Meta de leitura" }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
