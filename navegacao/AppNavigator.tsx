import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '../telas/HomeScreen';
import { DetailsScreen } from '../telas/DetailsScreen';
import { Product } from '../tipos/product';
import { StatusBar } from 'expo-status-bar';
import { CORES } from '../config/tema';

export type RootStackParamList = {
  Home: undefined;
  Details: { product: Product };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator = () => {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
        <Stack.Screen
          name="Details"
          component={DetailsScreen}
          options={{
            title: 'Detalhes do Item',
            headerStyle: { backgroundColor: CORES.painel },
            headerTintColor: CORES.dourado,
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};