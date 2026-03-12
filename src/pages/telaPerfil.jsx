import React, { useContext } from 'react';
import { View, StyleSheet, Image, TouchableOpacity, Text, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ProfileContext } from '../components/ProfileContext';

export default function Perfil({ navigation }) {

    const { profileImage, updateProfileImage, userName } = useContext(ProfileContext);

    const pickImage = async () => {

        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (status !== 'granted') {
            Alert.alert('Permissão necessária', 'Precisamos de acesso às suas fotos.');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });

        if (!result.canceled) {
            const imageUri = result.assets[0].uri;
            updateProfileImage(imageUri);
        }
    };

    return (

        <View style={styles.container}>

            {/* HEADER */}
            <View style={styles.header}>
                <Image
                    source={require('../assets/Rectangle 1.png')}
                    style={styles.rectangle}
                />

                <Text style={styles.title}>Meu Perfil</Text>
            </View>


            {/* FOTO DE PERFIL */}
            <View style={styles.profileContainer}>

                <Image
                    style={styles.profileImage}
                    source={
                        profileImage
                            ? { uri: profileImage }
                            : require('../assets/PerfilLogo.png')
                    }
                />

            </View>


            {/* NOME DO USUÁRIO */}
            <Text style={styles.userName}>
                {userName || 'Usuário'}
            </Text>


            {/* BOTÕES */}

            <TouchableOpacity style={styles.button} onPress={pickImage}>
                <Text style={styles.buttonText}>Alterar foto de perfil</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.button}
                onPress={() => navigation.navigate('TabBar')}
            >
                <Text style={styles.buttonText}>Voltar</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.button}
                onPress={() => navigation.navigate('Setting')}
            >
                <Text style={styles.buttonText}>Configurações</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.logoutButton}
                onPress={() => navigation.navigate('Login')}
            >
                <Text style={styles.logoutText}>Sair da minha conta</Text>
            </TouchableOpacity>


            {/* FOOTER */}

            <View style={styles.footer}>

                <Text style={styles.footerText}>
                    Distribuído por:
                </Text>

                <Image
                    source={require('../assets/logoTechFlint.png')}
                    style={styles.brand}
                />

                <Text style={styles.footerText}>
                    2025
                </Text>

            </View>

        </View>

    );
}


const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: '#FFF3EC',
        alignItems: 'center'
    },

    header: {
        width: '100%',
        height: 150,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20
    },

    rectangle: {
        position: 'absolute',
        width: '100%',
        height: '100%',
        resizeMode: 'cover'
    },

    title: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#000'
    },

    profileContainer: {
        alignItems: 'center',
        marginBottom: 10
    },

    profileImage: {
        width: 180,
        height: 180,
        borderRadius: 100,
        borderWidth: 4,
        borderColor: '#89EBF6'
    },

    userName: {
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 20
    },

    button: {
        width: 240,
        height: 42,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#89EBF6',
        borderRadius: 20,
        marginTop: 10,

        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5
    },

    logoutButton: {
        width: 240,
        height: 42,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#1C6789',
        borderRadius: 20,
        marginTop: 15,

        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5
    },

    buttonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000'
    },

    logoutText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFF'
    },

    footer: {
        position: 'absolute',
        bottom: 20,
        alignItems: 'center'
    },

    footerText: {
        fontSize: 12,
        color: '#444'
    },

    brand: {
        width: 30,
        height: 30,
        resizeMode: 'contain',
        marginVertical: 4
    }

});