import {StyleSheet, Text, TouchableOpacity, View} from 'react-native'
import React from 'react'
import {useNavigation} from '@react-navigation/native'
import {RootStackParamList} from "../types";
import {NativeStackNavigationProp} from "@react-navigation/native-stack";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const HomeScreen = () => {
    const navigation = useNavigation<NavigationProp>();

    return (
        <View style = {styles.container}>
            <Text style={styles.centerText}>WELCOME TO THE DIGITAL SIGNATURE APP</Text>

            <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
                <View style={styles.buttonContainer}>
                    <Text style={{color: '#FFFFFF', fontSize: 20,textAlign:'center',paddingTop:20}}>Sign Up</Text>
                </View>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('LoginScreen')}>
                <View style={styles.buttonContainer}>
                    <Text style={{color: '#FFFFFF', fontSize: 20,textAlign:'center',paddingTop:20}}>LOG IN</Text>
                </View>
            </TouchableOpacity>
        </View>
    )
}

export default HomeScreen

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
        flex: 1,
        backgroundColor: '#FFFFFF',
        marginBottom: 100,
    },
    centerText: {
        marginBottom: 150,
        paddingHorizontal:1,
        flexDirection: 'column',
        fontSize: 30,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    buttonContainer: {
        backgroundColor: '#1443C3',
        borderRadius: 12,
        alignSelf: 'center',
        height: 70,
        width: 250,
        paddingHorizontal: 20,
        marginTop: 40,
    }
})