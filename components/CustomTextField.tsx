import {StyleSheet, Text, TextInput, TextInputProps, View} from 'react-native'
import React from 'react'

type CustomTextFieldProps = TextInputProps &{
    label?: string
}

const CustomTextField = ({label, ...rest}:CustomTextFieldProps) => {
    return (

            <View style = {styles.inputContainer}>
                <Text style = {styles.label}>{label}</Text>
                <TextInput style={styles.textInput}{...rest}></TextInput>
            </View>
    )
}
export default CustomTextField
const styles = StyleSheet.create({
    inputContainer: {
        marginTop: 15,
        paddingHorizontal: 20,
    },
    textInput:{
        height: 50,
        backgroundColor: '#F5F6FA',
        paddingHorizontal: 16,
        fontSize: 16,
        color: '#000',
        borderRadius: 12,
        fontFamily: 'Roboto_400Regular',
        borderWidth: 1,
        borderColor: '#E6E6F0',
    },
    label: {
        fontFamily: 'Roboto_400Regular',
        fontSize: 15,
        color: '#000',
        marginBottom: 5,
    }
})
