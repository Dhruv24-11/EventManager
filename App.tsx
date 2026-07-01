import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import EventHome from './src/screens/EventHome';
import RegisterEvent from './src/screens/RegisterEvent';
import EventQR from './src/screens/EventQR';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="EventHome"
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="EventHome" component={EventHome} />
        <Stack.Screen name="RegisterEvent" component={RegisterEvent} />
        <Stack.Screen name="EventQR" component={EventQR} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}