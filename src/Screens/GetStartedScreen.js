import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  StatusBar,
 
} from "react-native";
import {getToken} from "../utils/authStorage";



import LinearGradient from "react-native-linear-gradient";
import tw from "twrnc";
import LoginSheet from "../Components/LoginSheet";
import OtpSheet from "../Components/OtpSheet"


const { width, height } = Dimensions.get("window");

const GetStartedScreen = ({ navigation }) => {

  

  const [isloginpopopen, setIsloginpopopen] = useState(false);
  const [isotppopopen, setIsotppopopen] = useState(false);
  const [mobnum, setMobnum] = useState("");

  return (
    <LinearGradient  colors={["#d7dde9", "#c0d1f3"]} style={{ flex: 1, backgroundColor: "#d7dde9" }}>
      <StatusBar barStyle="dark-content" backgroundColor="#d7dde9" />
      <LinearGradient
        colors={["#d7dde9", "#c0d1f3"]}
        style={styles.container}
      >
        <LinearGradient colors={["#d7dde9", "#c0d1f3"]} style={[styles.card]}>
          <Text style={{color:"#233F78",fontSize:26,fontFamily:"Poppins-SemiBold",fontWeight:600}}>
            Ledger Book
          </Text>

          <Text style={styles.title}>
            Seamlessly manage{"\n"}your Invoices
          </Text>

          <Text style={styles.subtitle}>
            Discover the revolutionary semi automated
            Invoice management experience.
          </Text>

          <LinearGradient style={styles.button} colors={["#5278C7", "#233F78"]}>
            <TouchableOpacity
              style={{width:"100%"}}
              onPress={() =>
                
                
                // setIsloginpopopen(true)

                navigation.replace("Main")





              }
            >
              <Text style={styles.buttonText}>Get Started →</Text>
            </TouchableOpacity>
          </LinearGradient>

          <Image
            source={require("../assets/images/startlogo.png")} 
            style={styles.image}
            resizeMode="contain"
          />

          <View style={tw`bg-tranparent w-full py-4 items-center`}>
            <View style={tw`flex-row items-center justify-center mb-3`}>
              <Image
                source={require("../assets/images/1.png")}
                style={tw`w-[70px] h-[70px] rounded-full border-4 border-white`}
              />
              <Image
                source={require("../assets/images/2.png")}
                style={tw`w-[70px] h-[70px] rounded-full border-4 border-white -ml-4`}
              />
              <Image
                source={require("../assets/images/3.png")}
                style={tw`w-[70px] h-[70px] rounded-full border-4 border-white -ml-4`}
              />
              <Image
                source={require("../assets/images/4.png")}
                style={tw`w-[70px] h-[70px] rounded-full border-4 border-white -ml-4`}
              />
            </View>

            <Text style={tw`text-[20px] font-semibold text-gray-700`}>
              20 Lakh+ Businesses <Text style={tw`text-red-500`}>❤️</Text> us.
            </Text>
          </View>
        </LinearGradient>
      </LinearGradient>

      <LoginSheet 
        isloginpopopen={isloginpopopen}
        setIsloginpopopen={setIsloginpopopen} 
         setIsotppopopen={setIsotppopopen} 
        mobnum ={mobnum}
        setMobnum ={setMobnum}
         navigation={navigation}
      />
      <OtpSheet 
      
        isotppopopen={isotppopopen}
        setIsotppopopen={setIsotppopopen} 
        mobnum ={mobnum}
        setMobnum ={setMobnum}
        navigation={navigation}
      />
    </LinearGradient>
  );
};

export default GetStartedScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    width: width * 0.9,
    height: height * 0.88,
    backgroundColor: "#fff",
    borderRadius: 30,
    paddingVertical: 30,
    paddingHorizontal: 25,
    alignItems: "center",
    justifyContent: "space-between", 

  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 10,
    color:"#232323",
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
    color: "#3f3d41",
    marginTop: 10,
    paddingHorizontal: 10,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 35,
    borderRadius: 10,
    marginTop: 15,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 25,
    textAlign: "center",
  },
  image: {
    width: width * 1,
    height: height * 0.35,
    marginTop: 10,
  },
});