import { StyleSheet, Text, View, TouchableOpacity, Alert, Image, Platform } from 'react-native'
import React from 'react'
import * as FileSystem from 'expo-file-system';
import { printToFileAsync } from "expo-print";
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';

interface Signature {
    id: number;
    user_id: number;
    signature_name: string;
    signature_data: string;
    created_at: string;
}

interface SignatureCardProps {
    signature: Signature;
    onDelete:(id:number)=>void
}

export default function SignatureCard({ signature,onDelete }: SignatureCardProps) {

    const handleExportJPG = async () => {
     try{
            const filename = `signature_${signature.id}_${Date.now()}.jpg`;
            const fileUri = FileSystem.cacheDirectory + filename;
            const base64Data = signature.signature_data.split(',')[1];

            // Save to cache first
            await FileSystem.writeAsStringAsync(fileUri, base64Data, {
                encoding: FileSystem.EncodingType.Base64,
            });
            const isAvailable = await Sharing.isAvailableAsync();
            console.log('Sharing.isAvailableAsync', isAvailable);
            if (!isAvailable) {
                Alert.alert('Error', 'Sharing is not available on this device');
                return;
            }
            console.log('opening sharing menu');
            await Sharing.shareAsync(fileUri, {
                mimeType: 'image/jpeg',
                dialogTitle: 'Share Signature',
            });
           console.log('Shared Successfully!')

        } catch (error) {
            Alert.alert('Error', 'Failed to export signature as JPG');
            console.log('JPG Export Error:', error);
        }
    };
    const handleExportPDF = async () => {
        try {
            const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <style>
                    * {
                        margin: 0;
                        padding: 0;
                        box-sizing: border-box;
                    }
                    body {
                        width: 100%;
                        height: 100vh;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    }
                    .signature-image {
                        max-width: 90%;
                        max-height: 90vh;
                        object-fit: contain;
                    }
                </style>
            </head>
            <body>
                <img src="${signature.signature_data}" class="signature-image" alt="Signature" />
            </body>
            </html>
        `;

            // Generate PDF in cache
            const {uri} = await printToFileAsync({
                html: htmlContent,
                base64: false
            });

            // Creating a Custom FileName
            const timestamp = new Date().toISOString().split('T')[0];
            const signatureName = signature.signature_name || 'Signature';
            const filename =`${signatureName}_${timestamp}.pdf`;

            //Copying to cache with Custom FileName
            const fileUri = `${FileSystem.cacheDirectory}${filename}`;
            await FileSystem.copyAsync({from: uri, to: fileUri});

            // Check if sharing is available
            if(!(await Sharing.isAvailableAsync())){
                Alert.alert('Error','Sharing is not available on this device');
                return;
            }

            await Sharing.shareAsync(uri, {
                mimeType: 'application/pdf',
                dialogTitle: 'Share Signature PDF',
                UTI: 'com.adobe.pdf',
            });

            console.log('PDF Shared Successfully!')
        } catch (error) {
            Alert.alert('Error','Failed to export signature as PDF');
            console.log('PDF Export Error:', error);
        }
    };
    const handleDelete = () =>{
        Alert.alert('Delete Signature', 'Are you sure you want to delete this signature?', [
            {
                text: 'Cancel',
                style: 'cancel',
            },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: () => {
                    onDelete(signature.id)
                }
            }
        ])
    }
    return (
        <View style={styles.card}>
            <View style={styles.imageContainer}>
                <Image
                    source={{ uri: signature.signature_data }}
                    style={styles.signatureImage}
                    resizeMode="contain"
                />
            </View>

            <View style={styles.infoContainer}>
                <Text style={styles.signatureName}>
                    {signature.signature_name || 'Unnamed Signature'}
                </Text>
                <Text style={styles.signatureDate}>
                    {new Date(signature.created_at).toLocaleDateString()}
                </Text>
            </View>

            <View style={styles.buttonContainer}>
                <TouchableOpacity
                    style={styles.exportButton}
                    onPress={handleExportJPG}
                >
                    <Text style={styles.buttonText}>Save JPG</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.exportButton, styles.pdfButton]}
                    onPress={handleExportPDF}
                >
                    <Text style={styles.buttonText}>Save PDF</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={handleDelete}
                >
                    <Text style={styles.buttonText}>Delete</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        marginHorizontal: 16,
        marginVertical: 8,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    imageContainer: {
        backgroundColor: '#F8F8F8',
        borderRadius: 8,
        padding: 16,
        marginBottom: 16,
        alignItems: 'center',
    },
    signatureImage: {
        width: '100%',
        height: 150,
    },
    infoContainer: {
        marginBottom: 16,
    },
    signatureName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    signatureDate: {
        fontSize: 14,
        color: '#666',
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
    },
    exportButton: {
        backgroundColor: '#1443C3',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 8,
        alignItems: 'center',
    },
    pdfButton: {
        backgroundColor: '#E74C3C',
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    deleteButton: {
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 8,
        alignItems: 'center',
        backgroundColor: 'red',
    }
});