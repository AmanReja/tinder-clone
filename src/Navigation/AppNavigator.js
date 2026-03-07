import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import CreateInvoice from "../Screens/CreateInvoice";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";



import GetStartedScreen from "../Screens/GetStartedScreen";
import MainTabs from "./MainTabs";

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  return (
  
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="login" component={GetStartedScreen} />
          <Stack.Screen name="Main" component={MainTabs} />
<Stack.Screen
  name="CreateInvoice"
  component={CreateInvoice}
  options={{
    headerShown: true,
    header: ({ navigation }) => (
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#000" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Create Invoice</Text>

        <TouchableOpacity>
          <Text style={styles.saveBtn}>Save</Text>
        </TouchableOpacity>
      </View>
    ),
  }}
/>
        </Stack.Navigator>
      </NavigationContainer>

  );
};

export default AppNavigator;


const styles = StyleSheet.create({
  header: {
    height: 90,
    backgroundColor: "#fff",
    paddingTop: 40,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    elevation: 4,
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#000",
  },

  saveBtn: {
    color: "#2B5FC7",
    fontWeight: "600",
    fontSize: 16,
  },
});