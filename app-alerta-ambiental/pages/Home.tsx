import React from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { io } from 'socket.io-client';
  
export interface Alerta {
  id: string;
  tipo: string;
  descricao: string;
  endereco: string;
}

enum MessageType {
  SUCCESS = '#388E3C',
  ERROR = '#D32F2F',
  INFO = '#212121',
}

interface Message {
  type: MessageType;
  text: string;
}

export default function Home() {
   const navigation: any = useNavigation();

  const [alertas, setAlertas] = React.useState<Alerta[]>([]);
  const [message, setMessage] = React.useState<Message | null>(null);

  // Busca alertas do servidor
  React.useEffect(() => {
    setMessage({type: MessageType.INFO, text: 'Buscando alertas...'});

    fetch('http://192.168.100.62:5050/alertas', { method: 'GET' }).then(
      response => {
        response.json().then(data => setAlertas(data));
      }
    ).catch(error => setMessage({type: MessageType.ERROR, text: 'Erro ao buscar alertas! '+error.message}));
  }, []);

  // Abre um alerta
  const abreAlerta = (alerta: Alerta) => {
    navigation.navigate('AdicionarAlerta', { alerta });
  };

  const renderItem = ({ item }: { item: Alerta }) => (
     <TouchableOpacity style={styles.card} onPress={() => abreAlerta(item)}>
      <Text style={styles.tipo}>{item.tipo}</Text>
      <Text style={styles.descricao}>{item.descricao}</Text>
    </TouchableOpacity>
  );

  // Conexão web socket para atualizações em tempo real 
  React.useEffect(() => {
    const socket = io("http://192.168.100.62:5050");

    socket.on("connect", () => {
      console.log("Conectado ao servidor WebSocket");
    });

    socket.on("novo_alerta", (alerta: Alerta) => {
      Alert.alert('Atenção!', `Novo alerta recebido: ${alerta.tipo}`);
      setAlertas(prev => [alerta, ...prev]);
    });

    socket.on("disconnect", () => {
      console.log("Desconectado do servidor WebSocket");
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>ALERTAS URBANOS</Text>

      <TouchableOpacity style={styles.botao} onPress={() => navigation.navigate('AdicionarAlerta', { alerta:null })}>
        <Text style={styles.textoBotao}>Adicionar Alerta</Text>
      </TouchableOpacity>

      <FlatList
        data={alertas}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.lista}
      />

      <Text style={{color:message?.type}}>{message?.text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F3F4F6',
    padding: 16,
    height: '100%',
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#222',
    textAlign: 'center',
    marginVertical: 20,
  },
  botao: {
    backgroundColor: '#2E86DE',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    width: '100%',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  textoBotao: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  lista: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tipo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E86DE',
  },
  descricao: {
    fontSize: 15,
    color: '#444',
    marginTop: 4,
  },
});
