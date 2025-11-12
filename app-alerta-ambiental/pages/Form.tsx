import React, { use, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

export default function Form() {
    // Pega alerta da rota se for para exibição
    const route = useRoute();
    console.log('Alerta recebido na rota:', route?.params);

    const { alerta }: any = route?.params;
        
    const navigation = useNavigation();
    const [onlyRead, setOnlyRead] = useState(!!alerta);
    const [tipo, setTipo] = useState('');
    const [descricao, setDescricao] = useState('');
    const [endereco, setEndereco] = useState('');

    // Salva alerta em banco
    const salvarAlerta = async () => {
        if (!tipo || !descricao || !endereco) {
            Alert.alert('Atenção', 'Preencha todos os campos!');
            return;
        }

        const alerta = { tipo, descricao, endereco };
        const options = { 
            method: 'POST', 
            body: JSON.stringify(alerta), 
            headers: { 'Content-Type': 'application/json' }
        };

        await fetch('http://192.168.100.62:5050/alertas', options)
            .then(response => {
                if (response.ok) {
                    Alert.alert('Sucesso', 'Alerta cadastrado com sucesso!');
                    navigation.navigate('Home' as never)
                } else {
                    console.error('Erro ao cadastrar alerta:', response);
                    Alert.alert('Erro', 'Erro ao cadastrar alerta!');
                }
            })
            .catch(error => {
                console.error('Erro ao cadastrar alerta:', error);
                Alert.alert('Erro', 'Erro ao cadastrar alerta! ' + error.message);
            });
    };

    // exlcui alerta em banco
    const excluirAlerta = async () => {
        const options = { 
            method: 'DELETE',  
        };

        await fetch(`http://192.168.100.62:5050/alertas/${alerta.id}`, options)
            .then(response => {
                if (response.ok) {
                    Alert.alert('Sucesso', 'Alerta excluído com sucesso!');
                    navigation.navigate('Home' as never)
                } else {
                    console.error('Erro ao excluir alerta:', response);
                    Alert.alert('Erro', 'Erro ao excluir alerta!');
                }
            })
            .catch(error => {
                console.error('Erro ao excluir alerta:', error);
                Alert.alert('Erro', 'Erro ao excluir alerta! ' + error.message);
            });
    };

    // Carrega dados do alerta para exibição
    React.useEffect(() => {
        if (alerta) {
            setTipo(alerta.tipo);
            setDescricao(alerta.descricao);
            setEndereco(alerta.endereco);
        }
    }, []);

    return (
        <View style={styles.container}>
        <Text style={styles.titulo}>Novo Alerta</Text>

        <Text style={styles.label}>Tipo do Alerta</Text>
        <TextInput
            placeholder="Ex: Lixo, Fumaça, Alagamento..."
            style={styles.input}
            value={tipo}
            onChangeText={setTipo}
            editable={!onlyRead}
        />

        <Text style={styles.label}>Descrição</Text>
        <TextInput
            placeholder="Descreva o problema encontrado"
            style={[styles.input, { height: 100 }]}
            value={descricao}
            onChangeText={setDescricao}
            multiline
            editable={!onlyRead}
        />

        <Text style={styles.label}>Endereço</Text>
        <TextInput
            placeholder="Digite o endereço"
            style={[styles.input]}
            value={endereco}
            onChangeText={setEndereco}
            editable={!onlyRead}
        />
        {
            !onlyRead ? 
            (<TouchableOpacity style={styles.botao} onPress={salvarAlerta}>
                <Text style={styles.textoBotao}>Salvar</Text>
            </TouchableOpacity>) :
            (<TouchableOpacity style={{...styles.botao, backgroundColor: "#FF0000"}} onPress={excluirAlerta}>
                <Text style={styles.textoBotao}>Excluir</Text>
            </TouchableOpacity>) 

        }
        </View>
    );
}

    const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F3F4F6', padding: 16 },
    titulo: { fontSize: 24, fontWeight: 'bold', color: '#222', textAlign: 'center', marginBottom: 20 },
    label: { fontSize: 16, color: '#333', marginBottom: 8, marginTop: 12 },
    input: {
        backgroundColor: '#fff',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 16,
        borderColor: '#ddd',
        borderWidth: 1,
    },
    botao: {
        backgroundColor: '#2E86DE',
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        width: '100%',
        marginTop: 30,
    },
    textoBotao: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    });
