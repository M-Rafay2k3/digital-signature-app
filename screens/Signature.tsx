import React, {useEffect} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Alert,} from 'react-native';
import { Roboto_400Regular, Roboto_700Bold, useFonts } from "@expo-google-fonts/roboto";
import SignatureScreen from 'react-native-signature-canvas';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types"
import axios from 'axios';
import { BASE_URL } from '@env';
import {useRef,useState} from "react";
import * as SecureStore from 'expo-secure-store'


const Signature = () => {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const signatureRef = useRef<any>(null);
    const signatureDataRef = useRef<string | null>(null);
    const [fontsLoaded] = useFonts({
        Roboto_400Regular,
        Roboto_700Bold,
    });
    const [signatureData, setSignatureData] = useState<string|null>(null);
    const [userName, setUserName] = useState<string>('User');

    const loadUserName = async () => {
        try {
            const name = await SecureStore.getItemAsync('userName')
            if(name){
                setUserName(name)
            }
        } catch (error) {
            console.log('Error loading User Name',error)
        }
    }

    useEffect(() => {
        loadUserName();
    }, [])

    if (!fontsLoaded) {return null;}

    const handleSign =  (sig:string) => {
        console.log('Signature Have Been Captured');
        console.log('First 50 characters: ', sig.substring(0, 50));
        setSignatureData(sig);
        signatureDataRef.current = sig;
    }
    const handleClear = () => {
        signatureRef.current?.clearSignature();
        setSignatureData(null);
        signatureDataRef.current = null;
    }
    const handleSave = async () => {
        try{
            const token = await SecureStore.getItemAsync('userToken')
            if(!token){
                Alert.alert('Error','Please login First!')
                return;
            }
            signatureRef.current?.readSignature();
            await new Promise(resolve => setTimeout(resolve, 100));
            if(!signatureDataRef.current){
                Alert.alert('Error','Please draw your signature!')
                return;
            }
            const response = await axios.post(
                `${BASE_URL}/api/signatures`,
                {
                signatureData: signatureDataRef.current,
                signatureName: userName,
            },{
                headers:{
                    Authorization:`Bearer ${token}`}}
                )
            Alert.alert('Success','Signature saved successfully')
            console.log('Server Response: ', response.data)
        } catch(error){
            if(axios.isAxiosError(error)){
                const errorMessage = error.response?.data?.message ||
                    error.response?.data?.error ||
                    'Failed to save signature. Please try again.';
                console.log('Error:', errorMessage);
                Alert.alert('Error', errorMessage);
            } else {
                console.log('Unexpected error:', error);
                Alert.alert('Error', 'Something went wrong. Please try again.');
            }
        }
    }
    const handleLogOut = async () => {
        try {
            await SecureStore.deleteItemAsync('userToken')
            await SecureStore.deleteItemAsync('userEmail')
            await SecureStore.deleteItemAsync('userId')

            navigation.navigate('LoginScreen')
            Alert.alert('Success', 'Logged out successfully!')
        } catch (error) {
            console.log('Logout Error',error)
            Alert.alert('Error', 'Something went wrong. Please try again.')
        }
    }
    const canvaStyle = `
  html, body {
    height: 100%;
    margin: 0;
    padding: 0;
    overflow: hidden;
    background-color: #fff;
  }
  .m-signature-pad {
    box-shadow: none !important;
    border: none !important;
    height: 100% !important;
    width: 100% !important;
    margin: 0 !important;
  }
  .m-signature-pad--body {
    border: none !important;
    margin: 0 !important;
    height: 100% !important;
  }
  .m-signature-pad--footer {
    display: none !important;
  }
`;


    return (
        <View style={styles.container}>
            {/* Header Section */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Digital Signature</Text>
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogOut}>
                    <Text style={styles.logoutButtonText}>Logout</Text>
                </TouchableOpacity>

            </View>

            {/* Instructions */}
            <View style={styles.instructionContainer}>
                <Text style={styles.instructionText}>
                    Draw your signature below using your finger
                </Text>
            </View>

            {/* Signature Canvas Area */}
            <View style={styles.signatureContainer}>
                <SignatureScreen
                 ref = {signatureRef}
                 onOK = {handleSign}
                 webStyle = {canvaStyle}
                 backgroundColor = '#FFFFFF'
                 style={{flex:1,height:'100%',width:'100%'}}
                />
            </View>

            {/* Buttons Area - We'll add functionality later */}
            <View style={styles.buttonOuterContainer}>
                <TouchableOpacity style={styles.buttonContainer} onPress={handleSave}>
                <Text style={styles.buttonText}>SAVE</Text>
                    </TouchableOpacity>
                <TouchableOpacity onPress={handleClear} style={styles.buttonContainer}>
                <Text style={styles.buttonText}>CLEAR</Text>
                    </TouchableOpacity>
                </View>
            <TouchableOpacity
                onPress={() => navigation.navigate('SignatureLibrary')}
                style = {styles.SignatureButtonContainer}>
                <Text style={styles.buttonText}>Signatures</Text>
            </TouchableOpacity>
        </View>
    );
};

export default Signature;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 20,
        paddingTop: 50,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#ddd',
    },
    headerTitle: {
        fontSize: 24,
        fontFamily: 'Roboto_700Bold',
        color: '#333',
    },
    logoutText: {
        color: '#ff4444',
        fontFamily: 'Roboto_400Regular',
        fontSize: 12,
    },
    instructionContainer: {
        padding: 20,
    },
    instructionText: {
        fontSize: 16,
        fontFamily: 'Roboto_400Regular',
        color: '#666',
        textAlign: 'center',
    },
    signatureContainer: {
        flex: 1,
        marginHorizontal: 20,
        marginBottom: 20,
        borderRadius: 10,
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#1443C3',
        overflow:'hidden'
    },

    buttonContainer: {
        borderRadius: 12,
        height: 50,
        width: 150,
        marginLeft: 25,
        backgroundColor: '#1443C3',
        marginBottom: 10,
    },
    buttonOuterContainer:{
        marginBottom: 20,
        flexDirection:'row',
        justifyContent:'space-around',
        backgroundColor: '#fff',
        marginEnd:22,
    },
    buttonText:{
        color:'#fff',
        fontSize:16,
        fontFamily:'Roboto_400Regular',
        textAlign:'center',
        paddingVertical:12,
    },
    signaturePad: {
        flex: 1,
        height:'100%',
    },
    logoutButton: {
        backgroundColor: "#1443C3",
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 8,
    },
    logoutButtonText: {
        color: "#fff",
        fontWeight: "bold",
    },
    SignatureButtonContainer:{
       height:50,
        width:150,
        backgroundColor: '#1443C3',
        borderRadius: 12,
        alignSelf: 'center',
        marginBottom: 40,
    }
});