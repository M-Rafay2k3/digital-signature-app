// App.tsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import LoginScreen from './screens/LoginScreen';
import Signup from './screens/Signup';
import Signature from './screens/Signature';
import HomeScreen from "./screens/HomeScreen";
import SignatureLibrary from "./screens/SignatureLibrary";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
    return (
        <NavigationContainer>
            <Stack.Navigator initialRouteName="HomeScreen">
                <Stack.Screen name="HomeScreen" component={HomeScreen} options={{ headerShown: false,}} />
                <Stack.Screen name="Signup" component={Signup} options={{ headerShown: true, title: 'Sign Up For A New Account'}} />
                <Stack.Screen name="LoginScreen" component={LoginScreen} options={{ headerShown: true, }} />
                <Stack.Screen name="Signature" component={Signature} options={{ headerShown: false, gestureEnabled:false }} />
                <Stack.Screen name="SignatureLibrary" component={SignatureLibrary} options={{ headerShown: true, gestureEnabled:false }}/>
            </Stack.Navigator>
        </NavigationContainer>
    );
}
