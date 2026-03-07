import React, { useContext } from "react";
import { Provider } from "react-redux";
import store from "./src/Redux/store";
import Toast from "react-native-toast-message";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { CompanyProvider } from "./src/Contexts/Company";
import { AuthProvider, useAuthContext } from "./src/Contexts/AuthContext";
import AppNavigator from "./src/Navigation/AppNavigator";
import AuthNavigator from "./src/Navigation/AuthNavigator";
import { BaseToast ,ErrorToast} from "react-native-toast-message";
import { ActivityIndicator, View } from "react-native";

const toastConfig = {
  success: (props) => (
    <BaseToast
      {...props}
      style={{
        // borderLeftColor: "#0F9D58", // Google green
        borderStyle:"none",
        backgroundColor: "#0c0b0b",
        borderRadius: 14,
        marginHorizontal: 15,
        elevation: 8,
      }}
      contentContainerStyle={{ paddingHorizontal: 15 }}
      text1Style={{
        fontSize: 15,
        fontWeight: "600",
        color: "#faf6f6",
      }}
      text2Style={{
        fontSize: 13,
        color: "#f5eeee",
      }}
    />
  ),

  error: (props) => (
    <ErrorToast
      {...props}
      style={{
        borderLeftColor: "#EA4335",
        borderRadius: 14,
        marginHorizontal: 15,
      }}
      text1Style={{
        fontSize: 15,
        fontWeight: "600",
      }}
      text2Style={{
        fontSize: 13,
      }}
    />
  ),
};

// const App = () => {
//   return (
//       <GestureHandlerRootView style={{ flex: 1 }}>
//     <BottomSheetModalProvider>
//    <Provider store={store}>
//       <AppNavigator />
//       <Toast config={toastConfig} />
//     </Provider>

//     </BottomSheetModalProvider>

//       </GestureHandlerRootView>

 
//   );
// };

// export default App;






const RootNavigation = () => {
  const { isLoggedIn } = useAuthContext()
  console.log(isLoggedIn);
  



if (isLoggedIn === null) {
  return (
    <View style={{ flex:1, justifyContent:"center", alignItems:"center" }}>
      <ActivityIndicator size="large" />
    </View>
  );
}

  return isLoggedIn ? <AppNavigator /> : <AuthNavigator />;
};

const App = () => {
  return (
    <Provider store={store}>
      <AuthProvider>
        <CompanyProvider>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <BottomSheetModalProvider>
              <RootNavigation />
              <Toast config={toastConfig} />
            </BottomSheetModalProvider>
          </GestureHandlerRootView>
        </CompanyProvider>
      </AuthProvider>
    </Provider>
  );
};

export default App;