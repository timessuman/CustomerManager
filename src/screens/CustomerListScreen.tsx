import { useState, useCallback, useLayoutEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  Button,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Contacts from 'expo-contacts';
import { deleteCustomer, getCustomers } from '../services/firestore';
import Icon from 'react-native-vector-icons/FontAwesome';
import { Customer } from '../types/customer';
import { MainNavigatorStackParamList } from '../navigation/MainNavigator';
import { useTheme } from '../hooks/useTheme';
import { handleSignOut } from '../services/auth';
import { useUser } from '../context/UserContext';

type CustomerListNavigationProp = NativeStackNavigationProp<
  MainNavigatorStackParamList,
  'CustomerList'
>;

const CustomerListScreen = () => {
  const navigation = useNavigation<CustomerListNavigationProp>();
  const { colors, fonts } = useTheme();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const { userProfile } = useUser();

  const handleImportContact = async () => {
    const { status } = await Contacts.requestPermissionsAsync();
    if (status === 'granted') {
      const { data } = await Contacts.getContactsAsync({
        fields: [
          Contacts.Fields.Emails,
          Contacts.Fields.PhoneNumbers,
          Contacts.Fields.Name,
        ],
      });

      if (data.length > 0) {
        // For simplicity, we'll just pick the first contact.
        // A more advanced implementation could show a list.
        const contact = data[0];
        const prefillData = {
          name: contact.name,
          email: contact.emails ? contact.emails[0]?.email : '',
          phone: contact.phoneNumbers ? contact.phoneNumbers[0]?.number : '',
        };
        // Navigate to AddCustomer with pre-filled data
        navigation.navigate('AddCustomer', { prefill: prefillData });
      } else {
        Alert.alert(
          'No Contacts Found',
          'Could not find any contacts on this device.',
        );
      }
    } else {
      Alert.alert(
        'Permission Denied',
        'Permission to access contacts was denied.',
      );
    }
  };

  // Add a header button dynamically
  useLayoutEffect(() => {
    navigation.setOptions({
      title: 'Customers',
      headerLeft: () => (
        <TouchableOpacity
          onPress={handleImportContact}
          style={{ marginLeft: 10 }}
        >
          <Text style={{ color: colors.primary, fontSize: 16 }}>Import</Text>
        </TouchableOpacity>
      ),
      headerRight: () => (
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity
            onPress={() => navigation.navigate('Settings')}
            style={{ marginRight: 15 }}
          >
            <Text style={{ color: colors.primary, fontSize: 16 }}>
              <Icon name="cog" size={22} />
            </Text>
          </TouchableOpacity>
          <Button
            onPress={handleSignOut}
            title="Logout"
            color={colors.notification}
          />
        </View>
      ),
    });
  }, [navigation, colors]);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getCustomers();
      setCustomers(data);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchCustomers();
    }, [fetchCustomers]),
  );

  const handleDelete = (id: string) => {
    Alert.alert(
      'Delete Customer',
      'Are you sure you want to delete this customer?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'OK',
          onPress: async () => {
            try {
              await deleteCustomer(id);
              // Optimistic UI update: remove from local state
              setCustomers((prevCustomers) =>
                prevCustomers.filter((customer) => customer.id !== id),
              );
            } catch (error) {
              Alert.alert('Error', 'Failed to delete customer.');
            }
          },
        },
      ],
    );
  };

  const handleEdit = (customer: Customer) => {
    navigation.navigate('AddCustomer', { customer: customer });
  };

  const renderItem = ({ item }: { item: Customer }) => {
    const canEdit =
      userProfile?.role === 'Admin' || userProfile?.role === 'Editor';
    const canDelete = userProfile?.role === 'Admin';

    return (
      <TouchableOpacity
        onPress={() =>
          navigation.navigate('CustomerDetail', { customer: item })
        }
      >
        <View style={styles.itemContainer}>
          <Image
            source={{ uri: item.imageUrl || 'https://via.placeholder.com/50' }}
            style={styles.avatar}
          />
          <View style={styles.infoContainer}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.email}>{item.email}</Text>
          </View>
          <View style={styles.actionsContainer}>
            {canEdit && (
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  handleEdit(item);
                }}
              >
                <Text style={styles.actionText}>
                  <Icon name="edit" size={18} />
                </Text>
              </TouchableOpacity>
            )}
            {canDelete && (
              <TouchableOpacity
                onPress={(e) => {
                  e.stopPropagation();
                  handleDelete(item.id);
                }}
              >
                <Text style={[styles.actionText, styles.deleteText]}>
                  <Icon name="trash" size={18} />
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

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
    avatar: { width: 50, height: 50, borderRadius: 25, marginRight: 15 },
    infoContainer: { flex: 1 },
    name: {
      fontSize: 18,
      fontWeight: fonts.bold.fontWeight,
      color: colors.text,
    },
    email: { color: colors.subtleText },
    actionsContainer: { justifyContent: 'center', alignItems: 'center' },
    actionText: { color: colors.primary, padding: 5 },
    deleteText: { color: colors.notification },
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
    fabText: { fontSize: 24, color: 'white' },
    emptyText: {
      textAlign: 'center',
      marginTop: 50,
      fontSize: 16,
      color: colors.subtleText,
    },
  });

  if (loading) {
    return <ActivityIndicator size="large" style={styles.loader} />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={customers}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No customers found. Add one!</Text>
        }
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddCustomer', {})}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

export default CustomerListScreen;
