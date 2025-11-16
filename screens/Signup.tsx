import {StyleSheet, Text, View, TextInput, TouchableOpacity, Alert} from 'react-native'
import React from 'react'
import {useState} from 'react'
import { useFonts, Roboto_400Regular, Roboto_700Bold } from '@expo-google-fonts/roboto'
import CustomTextField from '../components/CustomTextField'
import axios from "axios";
import {BASE_URL} from '@env'
import {useNavigation} from '@react-navigation/native'
import {NativeStackNavigationProp} from "@react-navigation/native-stack";
import {RootStackParamList} from "../types";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const Signup = () => {
    const navigation = useNavigation<NavigationProp>();

    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [fontsLoaded] = useFonts({
        Roboto_400Regular,
        Roboto_700Bold,
    })

    if (!fontsLoaded) {
        return null
    }
    const handleSubmit = async () => {
        if(!name || !email || !password || !confirmPassword){
            Alert.alert('Error','Please fill all the fields')
            return
        }
        if(password !== confirmPassword){
            Alert.alert('Error','Passwords do not match')
            return
        }
        try{
            const response = await axios.post(`${BASE_URL}/api/auth/register`,{
                name,
                email,
                password
            })
            Alert.alert('Success','User registered successfully')
        } catch(error){
            if(axios.isAxiosError(error)){
                Alert.alert('Error',error.response?.data?.message||'Sign Up Failed')
            }
            else{
                Alert.alert('Error','Something went wrong. Please try again.')
            }
            console.log(error)
        }

    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Signup</Text>
            <CustomTextField
                label="Full Name"
                onChangeText = {setName}
                value = {name}
                placeholder = "Enter your full name"
            />
            <CustomTextField
                label="Email"
                keyboardType="email-address"
                onChangeText = {setEmail}
                value = {email}
                placeholder = "Enter your email address"
            />
            <CustomTextField
                label="Password"
                onChangeText = {setPassword}
                value = {password}
                secureTextEntry = {true}
                placeholder = "Enter your password"
            />
            <CustomTextField
                label="Confirm Password"
                onChangeText = {setConfirmPassword}
                value = {confirmPassword}
                secureTextEntry = {true}
                placeholder = "Confirm your password"
            />
            <TouchableOpacity onPress={() => navigation.navigate ('LoginScreen')}>
                <Text style = {styles.loginText}>Already have an account? Log In</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleSubmit}>
            <View style = {styles.buttonContainer}>
                <Text style={styles.buttonText}>Sign Up</Text>
            </View>
                </TouchableOpacity>
        </View>
    )
}

export default Signup

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    title: {
        textAlign: 'center',
        fontFamily: 'Roboto_700Bold',
        fontSize: 25,
        color: '#333',
        marginTop: 60,
        marginBottom: 30,
    },
    buttonContainer: {
        borderRadius: 12,
        alignSelf: 'center',
        height: 50,
        width: 300,
        paddingHorizontal: 20,
        marginTop: 40,
        backgroundColor: '#1443C3',
    },
    buttonText: {
        fontFamily: 'Roboto_400Regular',
        fontSize: 16,
        color: '#FFFFFF',
        textAlign: 'center',
        paddingVertical: 12,
    },
    loginText: {
        textAlign: 'center',
        marginTop: 20,
        color: '#1443C3',
        fontSize: 14,
    }

})