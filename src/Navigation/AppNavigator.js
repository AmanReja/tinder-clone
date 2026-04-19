import React from 'react';

import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { View, Text, TouchableOpacity, StyleSheet ,TextInput} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import BottomTabs from "./BottomTabs"
import EditProfileScreen from "../Screens/EditProfileScreen"
import Login from "../Screens/Login"
import Chatbubblescreen from "../Screens/Chatbubblescreen"




import Signup from "../Screens/Signup";
import SwipeScreen from "../Screens/SwipeScreen"
import LikeScreen  from '../Screens/LikeScreen';

import tw from "twrnc"

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  return (
  
     
        <Stack.Navigator initialRouteName='Signup' screenOptions={{ headerShown: false }}>
         
          <Stack.Screen name="Signup" component={Signup} />
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="SwipeScreen" component={SwipeScreen} />
          <Stack.Screen name="MainApp" component={BottomTabs} />
          <Stack.Screen name="EditProfile" component={EditProfileScreen} />
          <Stack.Screen name="ChatBubble" component={Chatbubblescreen} />
          <Stack.Screen name="Like" component={LikeScreen} />
         
        </Stack.Navigator>
     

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
    searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 10,
    marginHorizontal: 10,
    paddingHorizontal: 10,
    height: 38,
  },

  searchInput: {
    flex: 1,
    marginLeft: 6,
    fontSize: 14,
    paddingVertical: 0,
  },

  

});