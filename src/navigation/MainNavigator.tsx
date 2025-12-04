import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Button, TouchableOpacity, Text } from 'react-native';
import CustomerListScreen from '../screens/CustomerListScreen';
import AddCustomerScreen from '../screens/AddCustomerScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { Customer } from '../types/customer';
import { useTheme } from '../hooks/useTheme';
import CustomerDetailScreen from '../screens/CustomerDetailScreen';
import StaffScreen from '../screens/StaffScreen';

export type MainNavigatorStackParamList = {
  CustomerList: undefined;
  AddCustomer: {
    customer?: Customer ;
    prefill?: { name: string; email?: string; phone?: string };
  };
  Settings: undefined;
  CustomerDetail: { customer: Customer };
  Staff: undefined;
};

const Stack = createNativeStackNavigator<MainNavigatorStackParamList>();

const MainNavigator = () => {
  const { colors } = useTheme();

  return (
    <Stack.Navigator
      initialRouteName="CustomerList"
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.text,
        headerTitleStyle: { color: colors.text },
      }}
    >
      <Stack.Screen name="CustomerList" component={CustomerListScreen} />
      <Stack.Screen
        name="AddCustomer"
        component={AddCustomerScreen}
        options={{ title: 'Add Customer' }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'Settings' }}
      />
      <Stack.Screen
        name="CustomerDetail"
        component={CustomerDetailScreen}
        options={({ route }) => ({ title: route.params.customer.name })}
      />
      <Stack.Screen
        name="Staff"
        component={StaffScreen}
        options={{ title: 'Staff Management' }}
      />
    </Stack.Navigator>
  );
};

export default MainNavigator;
