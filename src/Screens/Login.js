import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  StatusBar,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Tindericon from "../assets/icons/tinder.svg";
import { useDispatch } from "react-redux";
import { login } from "../Redux/action";
import { useNavigation } from "@react-navigation/native";

// Reuse your FloatingLabelInput
import FloatingLabelInput from "../Components/FloatingLabelInput";

const TINDER_GRADIENT_TOP = "#f25d67";

export default function Login() {
  const dispatch = useDispatch();
  const navigation = useNavigation();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  // Animation on mount
  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleLogin = () => {
    if (!form.email || !form.password) return;

    
    dispatch(login(form, setLoading, navigation));
  };

  return (
<SafeAreaView style={styles.container}>
  <StatusBar barStyle="light-content" backgroundColor={TINDER_GRADIENT_TOP} />

  {/* Header */}
  <View style={styles.header}>
    <View style={styles.logoWrapper}>
      <Tindericon height={60} width={40} />
    </View>
    <Text style={styles.logoText}>Minder</Text>
  </View>

  <KeyboardAvoidingView
    style={{ flex: 1 }}
    behavior={Platform.OS === "ios" ? "padding" : undefined}
  >
    {/* 👇 Main Content */}
    <Animated.View
      style={[
        styles.content,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <Text style={styles.title}>Welcome Back 👋</Text>
      <Text style={styles.subtitle}>
        Log in to continue discovering people
      </Text>

      <FloatingLabelInput
        label="Email Address"
        value={form.email}
        onChangeText={(v) => setForm({ ...form, email: v })}
      />

      <FloatingLabelInput
        label="Password"
        value={form.password}
        onChangeText={(v) => setForm({ ...form, password: v })}
        secureTextEntry
      />

      <TouchableOpacity
        style={[
          styles.loginBtn,
          (!form.email || !form.password) && styles.disabledBtn,
        ]}
        onPress={handleLogin}
        disabled={!form.email || !form.password || loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Text style={styles.loginText}>Log In</Text>
        )}
      </TouchableOpacity>
    </Animated.View>

    {/* 👇 FOOTER (FIXED AT BOTTOM) */}
    <View style={styles.footer}>
      <TouchableOpacity onPress={() => navigation.navigate("Signup")}>
        <Text style={styles.signupText}>
          Don’t have an account?{" "}
          <Text style={styles.signupBold}>Sign up</Text>
        </Text>
      </TouchableOpacity>
    </View>
  </KeyboardAvoidingView>
</SafeAreaView>
  );
}



const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  header: {
    backgroundColor: "#f25d67",
    paddingVertical: 30,
    alignItems: "center",
  },

  logoWrapper: {
    backgroundColor: "#fff",
    height: 60,
    width: 60,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },

  logoText: {
    fontSize: 28,
    fontWeight: "800",
    color: "#fff",
    marginTop: 10,
  },

  content: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 40,
  },

  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#1a1a1a",
    marginBottom: 10,
  },

  subtitle: {
    fontSize: 14,
    color: "#888",
    marginBottom: 30,
  },

  loginBtn: {
    backgroundColor: "#f25d67",
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
  },

  disabledBtn: {
    backgroundColor: "#f0c0c8",
  },

  loginText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },

  signupLink: {
    marginTop: 20,
    alignItems: "center",
  },

  signupText: {
    color: "#888",
  },

  signupBold: {
    color: "#f25d67",
    fontWeight: "700",
  },footer: {
  paddingVertical: 16,
  borderTopWidth: 1,
  borderTopColor: "#eee",
  alignItems: "center",
  backgroundColor: "#fff",
},

signupText: {
  color: "#888",
  fontSize: 14,
},

signupBold: {
  color: "#f25d67",
  fontWeight: "700",
},
});