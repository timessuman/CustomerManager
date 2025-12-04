import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { useUser } from '../context/UserContext';
import { getCompanyStaff } from '../services/userService';
import { AppUser } from '../types/entities';
import InviteStaffModal from '../components/InviteStaffModal';

const StaffScreen = () => {
  const { colors } = useTheme();
  const { userProfile } = useUser();
  const [staff, setStaff] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalVisible, setModalVisible] = useState(false);

  const fetchStaff = async () => {
    if (userProfile) {
      setLoading(true);
      try {
        const staffList = await getCompanyStaff(userProfile.companyId);

        setStaff(staffList);
      } catch (error: any) {
      if (error.code === 'firestore/permission-denied' || error.code === 'permission-denied') {
      Alert.alert('You do not have permission to fetch staff data.');
      console.error(error.message);
      }
      } finally {
        setLoading(false);
      }
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchStaff();
    }, [userProfile]),
  );

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    itemContainer: {
      flexDirection: 'row',
      padding: 15,
      alignItems: 'center',
      backgroundColor: colors.card,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    infoContainer: { flex: 1 },
    name: { fontSize: 16, color: colors.text, fontWeight: 'bold' },
    email: { fontSize: 14, color: colors.subtleText },
    roleBadge: {
      backgroundColor: colors.primary,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 10,
    },
    roleText: { color: 'white', fontSize: 12, fontWeight: 'bold' },
    fab: {
      position: 'absolute',
      width: 60,
      height: 60,
      alignItems: 'center',
      justifyContent: 'center',
      right: 30,
      bottom: 30,
      backgroundColor: colors.primary,
      borderRadius: 30,
      elevation: 8,
    },
  });

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const renderItem = ({ item }: { item: AppUser }) => (
    <View style={styles.itemContainer}>
      <View style={styles.infoContainer}>
        <Text style={styles.name}>{item.email}</Text>
        <Text style={styles.email}>
          {item.id === userProfile?.id ? '(You)' : ''}
        </Text>
      </View>
      <View style={styles.roleBadge}>
        <Text style={styles.roleText}>{item.role}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={staff}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
      />
      <InviteStaffModal
        visible={isModalVisible}
        onClose={() => setModalVisible(false)}
        onInviteSent={fetchStaff}
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() =>
          setModalVisible(true)
        }
      >
        <MaterialIcons name="person-add" size={24} color="white" />
      </TouchableOpacity>
    </View>
  );
};

export default StaffScreen;
