import { useNavigation } from "@react-navigation/native";
import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";

export default function ProfileScreen() {
  const navigation = useNavigation()
  return (
    <View style={styles.container}>
      <Image
        source={{ uri: "https://i.pravatar.cc/300" }}
        style={styles.avatar}
      />

      <Text style={styles.name}>Aman Reja</Text>
      <Text style={styles.bio}>React Native Developer 🚀</Text>

      <TouchableOpacity onPress={()=>{navigation.navigate("EditProfile")}} style={styles.editBtn}>
        <Text style={styles.editText}>Edit Profile</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutBtn}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },

  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 20,
  },

  name: {
    fontSize: 22,
    fontWeight: "700",
  },

  bio: {
    marginTop: 5,
    color: "#666",
  },

  editBtn: {
    marginTop: 20,
    backgroundColor: "#f25d67",
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },

  editText: {
    color: "#fff",
    fontWeight: "600",
  },

  logoutBtn: {
    marginTop: 15,
  },

  logoutText: {
    color: "red",
    fontWeight: "600",
  },
});