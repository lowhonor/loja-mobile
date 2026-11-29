import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '../telas/HomeScreen';
import { DetailsScreen } from '../telas/DetailsScreen';
import { Product } from '../tipos/product';

export type RootStackParamList = {
  Home: undefined;
  Details: { product: Product };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
        <Stack.Screen
          name="Details"
          component={DetailsScreen}
          options={{ title: 'Detalhes do Produto', headerStyle: { backgroundColor: '#FFE600' } }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};