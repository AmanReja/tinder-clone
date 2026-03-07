import React, { useRef, useState, useMemo, useCallback, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Keyboard,
  Platform,
  TextInput
} from "react-native";

import { useDispatch } from "react-redux";
import { verify_otp } from "../Redux/action";
import tw from "twrnc";

import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
  BottomSheetScrollView
} from "@gorhom/bottom-sheet";

import {
  LoaderKitView,
} from 'react-native-loader-kit';


const { width, height } = Dimensions.get("window");

const OtpSheet = ({ isotppopopen, setIsotppopopen, mobnum,navigation }) => {
  const dispatch = useDispatch();
  const bottomSheetRef = useRef(null);
  const scrollViewRef = useRef(null);
  
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [load, setLoad] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  
  const inputs = useRef([]);

  // Snap points - dynamic based on keyboard
  const snapPoints = useMemo(() => {
    if (Platform.OS === 'ios') {
      return keyboardVisible ? ['75%'] : ['100%'];
    }
    return ['100%'];
  }, [keyboardVisible]);

  // Listen to keyboard events
  useEffect(() => {
    const keyboardWillShow = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        setKeyboardVisible(true);
        setKeyboardHeight(e.endCoordinates.height);
      }
    );
    
    const keyboardWillHide = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setKeyboardVisible(false);
        setKeyboardHeight(0);
      }
    );

    return () => {
      keyboardWillShow.remove();
      keyboardWillHide.remove();
    };
  }, []);

  // Open/close sheet based on prop
  useEffect(() => {
    if (isotppopopen) {
      bottomSheetRef.current?.present();
      // Focus first input when sheet opens
      setTimeout(() => {
        inputs.current[0]?.focus();
      }, 300);
    } else {
      bottomSheetRef.current?.dismiss();
    }
  }, [isotppopopen]);

  // Focus first input when sheet opens
  useEffect(() => {
    if (isotppopopen) {
      inputs.current[0]?.focus();
    }
  }, [isotppopopen]);

  const handleSheetChanges = useCallback((index) => {
    if (index === -1) {
      setIsotppopopen(false);
      // Reset OTP when sheet closes
      setOtp(["", "", "", "", "", ""]);
    }
  }, []);

  const handleChange = (text, index) => {
    const newOtp = [...otp];

    // If user pasted full OTP
    if (text.length > 1) {
      const pasted = text.slice(0, 6).split("");
      setOtp(pasted);

      pasted.forEach((digit, i) => {
        if (inputs.current[i]) {
          inputs.current[i].setNativeProps({ text: digit });
        }
      });

      inputs.current[5]?.focus();
      return;
    }

    newOtp[index] = text;
    setOtp(newOtp);

    // Move forward
    if (text !== "" && index < 5) {
      inputs.current[index + 1]?.focus();
    }

    // Handle backspace
    if (text === "" && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handelverify_otp = () => {
    try {
      const details = {
        otp: otp.join(""),
        mobile: mobnum
      };
      dispatch(verify_otp(details, setLoad, setIsotppopopen,navigation));
    } catch (error) {
      console.log(error);
    }
  };

  const renderBackdrop = useCallback(
    (props) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.4}
      />
    ),
    []
  );

  // Check if OTP is complete (all 6 digits filled)
  const isOtpComplete = otp.every(digit => digit !== "");

  return (
    <BottomSheetModal
      ref={bottomSheetRef}
      index={0}
      snapPoints={snapPoints}
      enablePanDownToClose={!keyboardVisible}
      onChange={handleSheetChanges}
      backdropComponent={renderBackdrop}
      keyboardBehavior={Platform.OS === 'ios' ? 'interactive' : 'extend'}
      android_keyboardInputMode="adjustResize"
      backgroundStyle={{ backgroundColor: "transparent" }}
      handleIndicatorStyle={{ display: "none" }}
      topInset={Platform.OS === 'ios' ? 44 : 0}
    >
      <BottomSheetView 
        style={[
          tw`bg-white rounded-tr-[25px] rounded-tl-[25px]`,
          { flex: 1 }
        ]}
      >
        <BottomSheetScrollView 
          ref={scrollViewRef}
          contentContainerStyle={tw`p-[20px] pb-[${keyboardVisible ? 200 : 80}px]`}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <Text style={styles.brand}>Ledger Book 🇮🇳</Text>

          <Text style={styles.otpTitle}>Enter OTP Sent to</Text>

          <Text style={styles.phoneNumber}>{mobnum}</Text>

          {/* OTP Boxes */}
          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => (inputs.current[index] = ref)}
                style={styles.otpBox}
                keyboardType="number-pad"
                maxLength={1}
                value={digit}
                onChangeText={(text) => handleChange(text, index)}
                onKeyPress={({ nativeEvent }) => {
                  if (nativeEvent.key === 'Backspace' && index > 0 && otp[index] === '') {
                    inputs.current[index - 1]?.focus();
                  }
                }}
              />
            ))}
          </View>

          <Text style={styles.resendText}>
            Resend OTP in <Text style={{fontWeight:"600"}}>00:12</Text>
          </Text>

          <View style={styles.helpRow}>
            <Text style={styles.helpText}>Facing issue with OTP?</Text>
            <Text style={styles.contactText}>Contact Us</Text>
          </View>

          <TouchableOpacity 
            onPress={handelverify_otp}
            // disabled={!isOtpComplete || load}
            style={[
              styles.verifyBtn,
              isOtpComplete && { backgroundColor: "#3B4CCA" }
            ]}
          >
            <Text
              style={[
                styles.verifyText,
                isOtpComplete && { color: "#fff" }
              ]}
            >
                 {load?<LoaderKitView
                  style={{ width: 50, height: 50 }}
                  name={'BallPulse'}
                  animationSpeedMultiplier={1.0} // speed up/slow down animation, default: 1.0, larger is faster
                  color={'white'} // Optional: color can be: 'red', 'green',... or '#ddd', '#ffffff',...
                />:"Verify and Continue"}
            
            </Text>
          </TouchableOpacity>

          {/* Extra bottom padding for keyboard */}
          {keyboardVisible && Platform.OS === 'android' && (
            <View style={{ height: keyboardHeight * 0.3 }} />
          )}
        </BottomSheetScrollView>
      </BottomSheetView>
    </BottomSheetModal>
  );
};

export default OtpSheet;

// Keep all your existing styles exactly as they were
const styles = StyleSheet.create({
  brand: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
  },
  otpTitle: {
    fontSize: 18,
    color: "#6B7280",
    marginBottom: 8,
  },
  phoneNumber: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 30,
  },
  otpContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 25,
  },
  otpBox: {
    width: 45,
    height: 55,
    borderBottomWidth: 3,
    borderColor: "#3B4CCA",
    fontSize: 22,
    textAlign: "center",
    fontWeight: "600",
  },
  resendText: {
    fontSize: 15,
    color: "#6B7280",
    marginBottom: 20,
  },
  helpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 25,
  },
  helpText: {
    fontSize: 14,
    color: "#6B7280",
  },
  contactText: {
    fontSize: 14,
    color: "#6C63FF",
    fontWeight: "600",
  },
  verifyBtn: {
    backgroundColor: "#E5E7EB",
    paddingVertical: 16,
    borderRadius: 15,
    alignItems: "center",
  },
  verifyText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#9CA3AF",
  },
});