import React from "react";
import { View, Text, Modal, Image, TouchableOpacity, StyleSheet } from "react-native";

const MatchModal = ({ visible, user, onClose, onChat }) => {
  if (!user) return null;
   console.log("🔍 MatchModel rendered - visible:", visible, "user:", user);

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        
        {/* Title */}
        <Text style={styles.title}>🎉 It's a Match!</Text>

        {/* Images */}
        <View style={styles.imageContainer}>
          <Image
           source={user.image}
            style={[styles.image, { transform: [{ rotate: "-10deg" }] }]}
          />
          <Image
            source={{ uri: user.profile_image }}
            style={[styles.image, { transform: [{ rotate: "10deg" }] }]}
          />
        </View>

        {/* Name */}
        <Text style={styles.subtitle}>
          You and {user.name} liked each other
        </Text>

        {/* Buttons */}
        <TouchableOpacity style={styles.chatBtn} onPress={onChat}>
          <Text style={styles.chatText}>Send Message</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.keepBtn} onPress={onClose}>
          <Text style={styles.keepText}>Keep Swiping</Text>
        </TouchableOpacity>

      </View>
    </Modal>
  );
};

export default MatchModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.85)",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 20,
  },
  imageContainer: {
    flexDirection: "row",
    marginBottom: 20,
  },
  image: {
    width: 120,
    height: 160,
    borderRadius: 15,
    marginHorizontal: 10,
  },
  subtitle: {
    color: "#fff",
    fontSize: 16,
    marginBottom: 25,
    textAlign: "center",
  },
  chatBtn: {
    backgroundColor: "#ff4d6d",
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 25,
    marginBottom: 10,
  },
  chatText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  keepBtn: {
    borderWidth: 1,
    borderColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 25,
  },
  keepText: {
    color: "#fff",
    fontSize: 16,
  },
    topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
  }, 
});