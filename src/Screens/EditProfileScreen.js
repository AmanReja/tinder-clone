import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
} from "react-native";
import * as ImagePicker from "react-native-image-picker";
import {
  SafeAreaProvider,
  SafeAreaView,
} from "react-native-safe-area-context";

export default function EditProfileScreen() {
  const [form, setForm] = useState({
    email: "",
    password: "",
    name: "",
    gender: "",
    bio: "",
    image: null,
    tags: [],
  });

  const [tagInput, setTagInput] = useState("");

  const handleChange = (key, value) => {
    setForm({ ...form, [key]: value });
  };

  const pickImage = () => {
    ImagePicker.launchImageLibrary({ mediaType: "photo" }, (response) => {
      if (response.assets?.length > 0) {
        handleChange("image", response.assets[0].uri);
      }
    });
  };

  const addTag = () => {
    if (tagInput.trim() && !form.tags.includes(tagInput)) {
      setForm({ ...form, tags: [...form.tags, tagInput.trim()] });
      setTagInput("");
    }
  };

  const removeTag = (tag) => {
    setForm({
      ...form,
      tags: form.tags.filter((t) => t !== tag),
    });
  };

  const handleSubmit = () => {
    console.log("Updated Profile:", form);
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
        <ScrollView contentContainerStyle={styles.container}>
          
          <Text style={styles.title}>Edit Profile</Text>

          {/* Profile Image */}
          <TouchableOpacity onPress={pickImage} style={styles.imageWrapper}>
            <Image
              source={{
                uri:
                  form.image ||
                  "https://i.pravatar.cc/300",
              }}
              style={styles.image}
            />
            <View style={styles.editBadge}>
              <Text style={{ color: "#fff", fontSize: 12 }}>Edit</Text>
            </View>
          </TouchableOpacity>

          {/* Inputs */}
          <TextInput
            placeholder="Name"
            style={styles.input}
            value={form.name}
            onChangeText={(v) => handleChange("name", v)}
          />

          <TextInput
            placeholder="Email"
            style={styles.input}
            value={form.email}
            onChangeText={(v) => handleChange("email", v)}
          />

          <TextInput
            placeholder="Password"
            secureTextEntry
            style={styles.input}
            value={form.password}
            onChangeText={(v) => handleChange("password", v)}
          />

          {/* Gender */}
          <View style={styles.genderRow}>
            {["Male", "Female", "Other"].map((g) => (
              <TouchableOpacity
                key={g}
                style={[
                  styles.genderBtn,
                  form.gender === g && styles.genderSelected,
                ]}
                onPress={() => handleChange("gender", g)}
              >
                <Text
                  style={{
                    color: form.gender === g ? "#fff" : "#333",
                  }}
                >
                  {g}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Bio */}
          <TextInput
            placeholder="Bio"
            multiline
            style={[styles.input, { height: 90 }]}
            value={form.bio}
            onChangeText={(v) => handleChange("bio", v)}
          />

          {/* Tags */}
          <View style={styles.tagInputRow}>
            <TextInput
              placeholder="Add interest"
              style={[styles.input, { flex: 1 }]}
              value={tagInput}
              onChangeText={setTagInput}
            />
            <TouchableOpacity style={styles.addBtn} onPress={addTag}>
              <Text style={{ color: "#fff" }}>Add</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.tagsContainer}>
            {form.tags.map((tag) => (
              <TouchableOpacity
                key={tag}
                style={styles.tag}
                onPress={() => removeTag(tag)}
              >
                <Text style={{ color: "#fff" }}>{tag} ✕</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Submit */}
          <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
            <Text style={styles.submitText}>Save Changes</Text>
          </TouchableOpacity>

        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 14,
  },

  title: {
    fontSize: 26,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 10,
  },

  imageWrapper: {
    alignSelf: "center",
    position: "relative",
  },

  image: {
    height: 140,
    width: 140,
    borderRadius: 70,
  },

  editBadge: {
    position: "absolute",
    bottom: 5,
    right: 5,
    backgroundColor: "#ff4458",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  input: {
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 12,
    padding: 14,
    backgroundColor: "#fafafa",
  },

  genderRow: {
    flexDirection: "row",
    gap: 10,
  },

  genderBtn: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    alignItems: "center",
  },

  genderSelected: {
    backgroundColor: "#ff4458",
    borderColor: "#ff4458",
  },

  tagInputRow: {
    flexDirection: "row",
    gap: 10,
  },

  addBtn: {
    backgroundColor: "#ff4458",
    paddingHorizontal: 16,
    justifyContent: "center",
    borderRadius: 10,
  },

  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  tag: {
    backgroundColor: "#ff4458",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },

  submitBtn: {
    backgroundColor: "#ff4458",
    padding: 16,
    borderRadius: 30,
    marginTop: 20,
  },

  submitText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "700",
    fontSize: 16,
  },
});