import { createNativeStackNavigator } from "@react-navigation/native-stack";
import GetStartedScreen from "../Screens/GetStartedScreen";
import { NavigationContainer } from '@react-navigation/native';

const Stack = createNativeStackNavigator();

export default function AuthNavigator() {
  return (
    <NavigationContainer>

<Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" component={GetStartedScreen} />
    </Stack.Navigator>
    </NavigationContainer>
    
  );
}