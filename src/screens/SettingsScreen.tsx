import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../context/ThemeContext';
import { useTheme } from '../hooks/useTheme';
import { useUser } from '../context/UserContext';
import { MainNavigatorStackParamList } from '../navigation/MainNavigator';

type SettingsNavigationProp = NativeStackNavigationProp<MainNavigatorStackParamList, 'Settings'>;

const SettingsScreen = () => {
  const { theme, setTheme } = useAppTheme();
  const { colors } = useTheme();
  const { userProfile } = useUser();
  const navigation = useNavigation<SettingsNavigationProp>();

  const options: { key: 'light' | 'dark' | 'system'; label: string }[] = [
    { key: 'light', label: 'Light' },
    { key: 'dark', label: 'Dark' },
    { key: 'system', label: 'System Default' },
  ];

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      padding: 20,
      backgroundColor: colors.background,
    },
    title: {
      fontSize: 22,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 20,
    },
    option: {
      paddingVertical: 15,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    optionText: {
      fontSize: 18,
      color: colors.text,
    },
    checkMark: {
      fontSize: 18,
      color: colors.primary,
    },
    section: {
      marginTop: 30,
    },
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Appearance</Text>
      {options.map((opt) => (
        <TouchableOpacity
          key={opt.key}
          style={styles.option}
          onPress={() => setTheme(opt.key)}
        >
          <Text style={styles.optionText}>{opt.label}</Text>
          {theme === opt.key && <Text style={styles.checkMark}>✓</Text>}
        </TouchableOpacity>
      ))}

      {userProfile?.role === 'Admin' && (
        <View style={styles.section}>
          <Text style={styles.title}>Admin</Text>
          <TouchableOpacity
            style={styles.option}
            onPress={() => navigation.navigate('Staff')}
          >
            <Text style={styles.optionText}>Staff Management</Text>
            <Ionicons
              name="chevron-forward"
              size={24}
              color={colors.subtleText}
            />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

export default SettingsScreen;
