import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Image,
  TouchableOpacity
} from "react-native";
import Carousel from "react-native-reanimated-carousel";
import Icon1 from "../assets/icons/bussiness.svg";
import Icon2 from "../assets/icons/delivery.svg";
import Icon3 from "../assets/icons/invoice.svg";
import Icon4 from "../assets/icons/ewaybill.svg";
import Icon5 from "../assets/icons/gst.svg";




const { width } = Dimensions.get("window");
const BANNER_HEIGHT = 200;

const data = [
  {
    title: "MULTIPLE BUSINESSES",
    btntext: "Add Now",
    subtitle: "Manage multiple accounts at one place",
    bg: "#CFE5FF",
    Icon: Icon1,
  },
  {
    title: "Delivery Challan",
    btntext: "Upgrade Now!",
    subtitle: "Monitor sales & purchases easily",
    bg: "#e4e96d",
    Icon: Icon2,
  },
  {
    title: "E-Invoicing",
    btntext: "Create Now!",
    subtitle: "Generate GST invoices instantly",
    bg: "#02a8ef8b",
    Icon: Icon3,
  },
  {
    title: "E-way bill",
    btntext: "Upgrade Now!",
    subtitle: "Generate GST invoices instantly",
    bg: "#cdff68",
    Icon: Icon4,
  },
  {
    title: "GST Report",
    btntext: "Upgrade Now!",
    subtitle: "Generate GST invoices instantly",
    bg: "#ffdf3d",
    Icon: Icon5,
  },
];

const HomeBannerSwiper = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <View style={{ marginBottom: 20 }}>
      <Carousel
        loop
        width={width - 32}
        height={BANNER_HEIGHT}
        autoPlay
        autoPlayInterval={3000}
        data={data}
        scrollAnimationDuration={800}
        onSnapToItem={(index) => setActiveIndex(index)}
        renderItem={({ item }) => {

           const IconComponent = item.Icon;
        return(
          <View
            style={[
              styles.banner,
              { backgroundColor: item.bg },
            ]}
          >
            {/* LEFT TEXT */}
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.subtitle}>{item.subtitle}</Text>
               <TouchableOpacity
                        
                style={styles.buttonContainer}
                         
                   
                            
              
              
              
                        >
                          <Text style={styles.buttonText}>{item.btntext}</Text>
                        </TouchableOpacity>
            </View>

            {/* RIGHT IMAGE */}
            <IconComponent width={200} height={120} />
          </View>

  )}}
      />

      {/* Pagination Dots */}
      <View style={styles.pagination}>
        {data.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              activeIndex === index && styles.activeDot,
            ]}
          />
        ))}
      </View>
    </View>
  );
};

export default HomeBannerSwiper;

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    height: "100%",
  },

  title: {
    fontSize: 22,        
    // fontWeight: "800",   
    marginBottom: 6,
    color: "#111",
    fontFamily:"Inter_18pt-ExtraBoldItalic"
  },

  subtitle: {
    fontSize: 14,
    color: "#333",
    marginBottom: 14,  
    fontFamily:"Roboto-MediumItalic"  
  },

  image: {
    width: 140,
    height: 140,
  },

  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 12,
  },

  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#ccc",
    marginHorizontal: 4,
  },

  activeDot: {
    width: 18,
    backgroundColor: "#000",
  },

  buttonContainer: {
    backgroundColor: "#000",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: "flex-start",   
  },

  buttonText: {
    color: "#fff",
    // fontWeight: "600",
    fontSize: 14,
    fontFamily:"Roboto-MediumItalic"
  },
});