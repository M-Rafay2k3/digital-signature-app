import {StyleSheet, Text, View, Image, TouchableOpacity, Alert} from 'react-native'
import React, {useEffect} from 'react'
import {useState} from 'react'
import { useFonts, Roboto_400Regular, Roboto_700Bold } from '@expo-google-fonts/roboto'
import axios from "axios";
import {BASE_URL} from "@env";
import * as SecureStore from 'expo-secure-store'
import {useNavigation} from '@react-navigation/native'
import {NativeStackNavigationProp} from "@react-navigation/native-stack";
import {RootStackParamList} from "../types";
import {FlatList} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import {STORAGE_KEY} from "../constants/storageKeys";
import Spacer from "../components/Spacer";
import SignatureCard from "../components/SignatureCard";

interface Signature {
    id:number;
    user_id:number;
    signature_name:string;
    signature_data:string;
    created_at:string;
}


const SignatureLibrary = () => {

    const [signatures, setSignatures] = useState<Signature[]>([])
    const [loading, setLoading] = useState(true)


    useEffect(() => {
        displaySignature();
    }, []);

    const displaySignature = async () => {
        try {
            const token = await SecureStore.getItemAsync(STORAGE_KEY.TOKEN)
            if (token) {
                const payload = JSON.parse(atob(token.split('.')[1]))
                console.log('User ID', payload.id)
            }
            const result = await axios.get(`${BASE_URL}/api/signatures`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            )
            if (!result) {
                console.log('No signatures found')
            }
            if (result.data && result.data.signatures) {
                setSignatures(result.data.signatures);
                console.log('Signatures Loaded Successfully!', result.data.signatures)
                console.log('First signature data length:', result.data.signatures[0]?.signature_data?.length);
                console.log('First signature data prefix:', result.data.signatures[0]?.signature_data?.substring(0, 50));
            } else {
                console.log('No signatures found');
            }
        } catch (error) {
            if (axios.isAxiosError(error)) {
                console.log('Error loading signatures', error.response?.data?.message)
            }
        } finally {
            setLoading(false)
        }
    }
    const deleteSignature = async (id:number) => {
        try {
            const token = await SecureStore.getItemAsync(STORAGE_KEY.TOKEN)
            console.log('Deleting signature with ID:',id)
            console.log('URL',`${BASE_URL}`)
            const result = await axios.delete(`${BASE_URL}/api/signatures/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
            if(result.status === 200){
                Alert.alert('Success','Signature deleted successfully')
                displaySignature();
            }
        }catch (error) {
            console.log('Error deleting signature', error)
        }
    }

    return (
        <SafeAreaView style={{flex: 1}}>
            <View style={styles.container}>
                {loading ? (
                    <Text style={{textAlign: 'center', marginTop: 50, fontSize: 24}}>Loading...</Text>
                ) : signatures.length === 0 ? (
                    <Text style={{textAlign: 'center', marginTop: 50, fontSize: 24}}>No signatures found</Text>
                ) : (
                    <FlatList
                        data={signatures}
                        keyExtractor={item => item.id.toString()}
                        renderItem={({item}) => <SignatureCard signature={item} onDelete={deleteSignature}/>}
                    />
                )}
            </View>
        </SafeAreaView>
    )
}
export default SignatureLibrary
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        height: 100,
        backgroundColor: '#1443C3',
    },
    headerText: {
        fontSize: 25,
        color: '#FFFFFF',
        textAlign: 'center',
        marginTop: 30,
        fontFamily: 'Roboto_700Bold',
    },
    signatureItem: {
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E5E5',
    },
    signatureImage: {
        width: 100,
        height: 100,
    },
    signatureName: {
        marginLeft: 20,
        fontFamily: 'Roboto_400Regular',
        fontSize: 20,
        color: '#333',
    },
    button: {
        backgroundColor: '#fff',
        height: 30,
        width: 100,
        borderRadius: 12,
        marginTop: 20,
        justifyContent: 'center',
        alignItems: 'flex-end',
    },
    buttonText: {}

})
