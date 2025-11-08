import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/MaterialIcons';

import HomeScreen from '../screens/HomeScreen';
import MonitoredSitesScreen from '../screens/MonitoredSitesScreen';
import AddMonitoredSiteScreen from '../screens/AddMonitoredSiteScreen';
import PropertyDetailScreen from '../screens/PropertyDetailScreen';
import NotificationsScreen from '../screens/NotificationsScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="HomeMain"
        component={HomeScreen}
        options={{ title: '新着物件' }}
      />
      <Stack.Screen
        name="PropertyDetail"
        component={PropertyDetailScreen}
        options={{ title: '物件詳細' }}
      />
    </Stack.Navigator>
  );
}

function MonitoredSitesStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="MonitoredSitesMain"
        component={MonitoredSitesScreen}
        options={{ title: '監視中のサイト' }}
      />
      <Stack.Screen
        name="AddMonitoredSite"
        component={AddMonitoredSiteScreen}
        options={{ title: 'サイトを追加' }}
      />
    </Stack.Navigator>
  );
}

function NotificationsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="NotificationsMain"
        component={NotificationsScreen}
        options={{ title: '通知履歴' }}
      />
      <Stack.Screen
        name="PropertyDetail"
        component={PropertyDetailScreen}
        options={{ title: '物件詳細' }}
      />
    </Stack.Navigator>
  );
}

function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;

            if (route.name === 'Home') {
              iconName = 'home';
            } else if (route.name === 'MonitoredSites') {
              iconName = 'monitor';
            } else if (route.name === 'Notifications') {
              iconName = 'notifications';
            }

            return <Icon name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#007AFF',
          tabBarInactiveTintColor: 'gray',
          headerShown: false,
        })}>
        <Tab.Screen
          name="Home"
          component={HomeStack}
          options={{ tabBarLabel: 'ホーム' }}
        />
        <Tab.Screen
          name="MonitoredSites"
          component={MonitoredSitesStack}
          options={{ tabBarLabel: '監視サイト' }}
        />
        <Tab.Screen
          name="Notifications"
          component={NotificationsStack}
          options={{ tabBarLabel: '通知' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

export default AppNavigator;
