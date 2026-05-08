import "react-native-get-random-values";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { StatusBar } from "expo-status-bar";
import { HomeScreen } from "./src/screens/HomeScreen";
import { SendScreen } from "./src/screens/SendScreen";
import { PacketsScreen } from "./src/screens/PacketsScreen";
import { BridgeScreen } from "./src/screens/BridgeScreen";
import { colors } from "./src/theme";

export type RootTabParamList = {
  Home: undefined;
  Send: undefined;
  Packets: undefined;
  Bridge: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Tab.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTitleStyle: { color: colors.ink, fontWeight: "700" },
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.muted,
          tabBarStyle: { backgroundColor: colors.surface }
        }}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Send" component={SendScreen} />
        <Tab.Screen name="Packets" component={PacketsScreen} />
        <Tab.Screen name="Bridge" component={BridgeScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
