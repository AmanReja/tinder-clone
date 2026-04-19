import { useNavigation } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity ,RefreshControl} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { getMyProfile } from "../Redux/action";
import { disconnectSocket } from "../helpers/socket";
import { removeToken } from "../utils/authStorage";


export default function ProfileScreen() {

 const dispatch = useDispatch()
 const [load,setLoad] =useState()

const {me} = useSelector((state)=>(state.users))
console.log("me",me?.profile_image);


 useEffect(()=>{
dispatch(getMyProfile())
 },[dispatch])

const handleLogout = async () => {
  try {
    // 🔴 1. Disconnect socket first
    await disconnectSocket();

    // 🔴 2. Remove token
    await removeToken();

    // 🔴 3. Reset navigation stack (IMPORTANT)
    navigation.reset({
      index: 0,
      routes: [{ name: "Signup" }],
    });

  } catch (error) {
    console.log("Logout error:", error);
  }
};



  const navigation = useNavigation()
  return (
    <View style={styles.container}>
      <Image
        source={{uri:me?.profile_image||null}}
        style={styles.avatar}
      />

      <Text style={styles.name}>{me?.name}</Text>


      <TouchableOpacity onPress={()=>{navigation.navigate("EditProfile")}} style={styles.editBtn}>
        <Text style={styles.editText}>Edit Profile</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={()=>{handleLogout()}} style={styles.logoutBtn}>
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