import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Home from './pages/Home'
import Form from './pages/Form';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="Home"
          component={Home}
          options={{ title: 'Alertas Urbanos', headerShown: false }}
        />
        <Stack.Screen
          name="AdicionarAlerta"
          component={Form}
          options={{ title: 'Novo Alerta' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
