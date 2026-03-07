import React, { useRef, useState, useMemo, useCallback, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Keyboard,
  Platform
} from "react-native";
import {
  LoaderKitView,
} from 'react-native-loader-kit';

import { useDispatch } from "react-redux";
import { send_otp } from "../Redux/action";
import tw from "twrnc";

import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
  BottomSheetTextInput,
  BottomSheetScrollView
} from "@gorhom/bottom-sheet";

const { width, height } = Dimensions.get("window");

const LoginSheet = ({ isloginpopopen, setIsloginpopopen,setIsotppopopen, mobnum,setMobnum }) => {
  const dispatch = useDispatch();
  const bottomSheetRef = useRef(null);
  const scrollViewRef = useRef(null);

  
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [load,setLoad] =useState(false);



  // Snap points - dynamic based on keyboard
  const snapPoints = useMemo(() => {
    if (Platform.OS === 'ios') {
      return keyboardVisible ? ['75%'] : ['45%'];
    }
    // Android handles differently
    return ['45%'];
  }, [keyboardVisible]);

  // Listen to keyboard events
  useEffect(() => {
    const keyboardWillShow = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        setKeyboardVisible(true);
        setKeyboardHeight(e.endCoordinates.height);
        
        // Scroll to input after keyboard shows
        setTimeout(() => {
          scrollViewRef.current?.scrollTo({
            y: 150,
            animated: true
          });
        }, 100);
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
    if (isloginpopopen) {
      bottomSheetRef.current?.present();
    } else {
      bottomSheetRef.current?.dismiss();
    }
  }, [isloginpopopen]);

  const handleSheetChanges = useCallback((index) => {
    if (index === -1) {
      setIsloginpopopen(false);
    }
  }, []);

  const handelOtpsend = () => {
    try {
      dispatch(send_otp(mobnum,setLoad,setIsloginpopopen,setIsotppopopen));

      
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

  // Focus input when sheet opens
  useEffect(() => {
    if (isloginpopopen) {
      // Small delay to ensure sheet is open
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({
          y: 0,
          animated: false
        });
      }, 300);
    }
  }, [isloginpopopen]);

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
      // Add top inset to avoid status bar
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
          scrollEnabled={true}
          bounces={false}
        >
          <Text style={styles.brand}>Ledger Book 🇮🇳</Text>
          <Text style={styles.welcome}>Welcome 🙏</Text>
          <Text style={styles.subText}>Enter your phone number</Text>

          <View
            style={[
              styles.inputContainer,
              { borderColor: mobnum.length > 0 ? "#5b48eb" : "#d6d6d6" }
            ]}
          >
            <Text style={styles.countryCode}>+91</Text>
            <BottomSheetTextInput
              value={mobnum}
              onChangeText={setMobnum}
              placeholder="Phone number"
              keyboardType="phone-pad"
              style={styles.phoneInput}
              maxLength={10}
              // Auto focus when sheet opens
              autoFocus={isloginpopopen}
              // Return key type
              returnKeyType="done"
            />
          </View>

          <TouchableOpacity
            style={[
              styles.continueButton,
              { backgroundColor: mobnum.length < 10 ? "#E0E0E0" : "#5353df" }
            ]}
            onPress={handelOtpsend}
            disabled={mobnum.length < 10}
            activeOpacity={0.8}
          >
            <Text style={styles.continueText}>
              {load?<LoaderKitView
  style={{ width: 50, height: 50 }}
  name={'BallClipRotate'}
  animationSpeedMultiplier={1.0} // speed up/slow down animation, default: 1.0, larger is faster
  color={'white'} // Optional: color can be: 'red', 'green',... or '#ddd', '#ffffff',...
/>:"Continue"}
            </Text>
          </TouchableOpacity>

          <Text style={styles.terms}>
            By continuing you agree to our{" "}
            <Text style={{ color: "#2962FF" }}>Terms & Policy</Text>
          </Text>

          <Text style={styles.footer}>Made with ❤️ from Bharat</Text>
          
          {/* Extra bottom padding for keyboard */}
          {keyboardVisible && Platform.OS === 'android' && (
            <View style={{ height: keyboardHeight * 0.5 }} />
          )}
        </BottomSheetScrollView>
      </BottomSheetView>
    </BottomSheetModal>
  );
};

export default LoginSheet;

const styles = StyleSheet.create({
  brand: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 15,
  },
  welcome: {
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 10,
  },
  subText: {
    fontSize: 15,
    color: "#666",
    marginBottom: 20,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    paddingBottom: 10,
    marginBottom: 25,
  },
  countryCode: {
    fontSize: 22,
    fontWeight: "600",
    marginRight: 10,
  },
  phoneInput: {
    flex: 1,
    fontSize: 18,
    paddingVertical: 8,
  },
  continueButton: {
    paddingVertical: 15,
    borderRadius: 15,
    alignItems: "center",
    marginBottom: 20,
  },
  continueText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fcfcfd",
  },
  terms: {
    fontSize: 13,
    textAlign: "center",
    color: "#666",
    marginBottom: 10,
  },
  footer: {
    fontSize: 14,
    textAlign: "center",
    fontWeight: "500",
  },
});