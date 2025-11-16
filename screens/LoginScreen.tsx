import {Alert, StyleSheet, Text, TouchableOpacity, View} from 'react-native'
import React, {useState} from 'react'
import axios from 'axios'
import * as SecureStore from 'expo-secure-store'
import {useNavigation,CommonActions} from '@react-navigation/native'
import CustomTextField from '../components/CustomTextField'
import {Roboto_400Regular, Roboto_700Bold, useFonts} from "@expo-google-fonts/roboto"
import {BASE_URL} from '@env'
import {NativeStackNavigationProp} from "@react-navigation/native-stack"
import {RootStackParamList} from "../types"
import {STORAGE_KEY} from "../constants/storageKeys";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const LoginScreen = () => {
    const navigation = useNavigation<NavigationProp>();
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [fontsLoaded] = useFonts({
        Roboto_400Regular,
        Roboto_700Bold,
    })
    if (!fontsLoaded) {
        return null
    }
    const handleSubmit = async () => {
        if(!email || !password){
            Alert.alert('Error','Please fill all the fields')
            return
        }
        try{
            setLoading(true)
            const response = await axios.post(`${BASE_URL}/api/auth/login`, {
                email,
                password
            })
            // Save token securely
          await SecureStore.setItemAsync(STORAGE_KEY.TOKEN, response.data.token)
            await SecureStore.setItemAsync(STORAGE_KEY.EMAIL, response.data.user.email)
            await SecureStore.setItemAsync(STORAGE_KEY.USER_NAME, response.data.user.name || 'USERNAME')
            await SecureStore.setItemAsync(STORAGE_KEY.USER_ID, response.data.user.id.toString())
            navigation.dispatch(
                CommonActions.reset({
                    index: 0,
                    routes: [{name: 'Signature'}],
                })
            )
            Alert.alert('Success', 'Logged in successfully!', )
        } catch(error){
            if(axios.isAxiosError(error)){
                Alert.alert('Error', error.response?.data?.message || 'Login Failed')
            } else {
                Alert.alert('Error', 'Something went wrong. Please try again.')
            }
            console.log(error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>LOG IN</Text>
            <CustomTextField
                label="Email"
                keyboardType="email-address"
                onChangeText={setEmail}
                value={email}
                placeholder="Enter your email address"
                autoCapitalize="none"
            />
            <CustomTextField
                label="Password"
                onChangeText={setPassword}
                value={password}
                secureTextEntry={true}
                placeholder="Enter your password"
            />

            <TouchableOpacity onPress={handleSubmit} disabled={loading}>
                <View style={styles.buttonContainer}>
                    <Text style={styles.buttonText}>
                        {loading ? 'LOGGING IN...' : 'LOG IN'}
                    </Text>
                </View>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
                <Text style={styles.signupText}>
                    Don't have an account? Sign Up
                </Text>
            </TouchableOpacity>
        </View>
    )
}

export default LoginScreen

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
    signupText: {
        textAlign: 'center',
        marginTop: 20,
        color: '#1443C3',
        fontSize: 14,
    }
})