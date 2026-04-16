import React, { useState, useRef, useEffect } from "react";
import { View, TextInput, Animated, StyleSheet } from "react-native";

const PRIMARY_COLOR = "#f25d67";

const FloatingLabelInput = ({
  label,
  value,
  onChangeText,
  secureTextEntry = false,
  keyboardType = "default",
  multiline = false,
  numberOfLines = 1,
}) => {
  const [focused, setFocused] = useState(false);

  const animatedValue = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: focused || value ? 1 : 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [focused, value]);

  const labelTop = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [multiline ? 18 : 20, 0],
  });

  const labelSize = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [15, 11],
  });

  const labelColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["#aaa", PRIMARY_COLOR],
  });

  return (
    <View
      style={[
        styles.container,
        focused && styles.focused,
        multiline && styles.multilineContainer,
      ]}
    >
      <Animated.Text
        style={[
          styles.label,
          {
            top: labelTop,
            fontSize: labelSize,
            color: labelColor,
          },
        ]}
      >
        {label}
      </Animated.Text>

      <TextInput
        style={[styles.input, multiline && styles.multilineInput]}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        multiline={multiline}
        numberOfLines={numberOfLines}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoCapitalize="none"
        placeholder=""
      />
    </View>
  );
};

export default FloatingLabelInput;


const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 2,
    borderBottomColor: "#e0e0e0",
    paddingTop: 18,
    paddingBottom: 6,
    marginBottom: 16,
    position: "relative",
  },

  focused: {
    borderBottomColor: "#f25d67",
  },

  multilineContainer: {
    borderWidth: 1.5,
    borderColor: "#e0e0e0",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingTop: 22,
    paddingBottom: 10,
  },

  label: {
    position: "absolute",
    left: 0,
    fontWeight: "500",
  },

  input: {
    fontSize: 16,
    color: "#1a1a1a",
    paddingVertical: 2,
    fontWeight: "500",
  },

  multilineInput: {
    height: 100,
    textAlignVertical: "top",
  },
});