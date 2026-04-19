import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from "react-native-vector-icons/Ionicons";
import { View, StyleSheet } from "react-native";

// Screens (create these)
import SwipeScreen from "../Screens/SwipeScreen";
import ChatScreen from "../Screens/ChatScreen";
import ProfileScreen from "../Screens/ProfileScreen";
import MatchScreen  from "../Screens/MatchScreen";
import LikeScreen  from "../Screens/LikeScreen";


import EditProfileScreen from "../Screens/EditProfileScreen";





const Tab = createBottomTabNavigator();

const BottomTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarShowLabel: false,

        tabBarStyle: styles.tabBar,

        tabBarIcon: ({ focused }) => {
          let iconName;

          if (route.name === "SwipeScreen") {
            iconName = "flame";
          } else if (route.name === "Match") {
            iconName = "heart";
         
          } else if (route.name === "Chat") {
            iconName = "chatbubbles";
          } else if (route.name === "Profile") {
            iconName = "person";
          }

          return (
            <Ionicons
              name={iconName}
              size={26}
              color={focused ? "#f25d67" : "#0a0505"}
            />
          );
        },
      })}
    >
      <Tab.Screen name="SwipeScreen" component={SwipeScreen} />
      <Tab.Screen name="Match" component={ MatchScreen} />
      <Tab.Screen name="Chat" component={ChatScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
      
      
    </Tab.Navigator>
  );
};

export default BottomTabs;

const styles = StyleSheet.create({
  tabBar: {
    height: 65,
    borderTopWidth: 0,
    elevation: 10,
    backgroundColor: "#fff",
    position: "absolute",
    left: 20,
    right: 20,
    bottom: 0,
    borderRadius: 0,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
});