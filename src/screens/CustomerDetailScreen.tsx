import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  Linking,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useRoute, RouteProp } from '@react-navigation/native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { MainNavigatorStackParamList } from '../navigation/MainNavigator';
import { useTheme } from '../hooks/useTheme';

type CustomerDetailScreenRouteProp = RouteProp<
  MainNavigatorStackParamList,
  'CustomerDetail'
>;

const CustomerDetailScreen = () => {
  const route = useRoute<CustomerDetailScreenRouteProp>();
  const { customer } = route.params;
  const { colors } = useTheme();

  const openMaps = () => {
    if (!customer.location) return;
    const { latitude, longitude } = customer.location;
    const scheme = Platform.OS === 'ios' ? 'maps:' : 'geo:';
    const url = `${scheme}${latitude},${longitude}`;
    Linking.openURL(url);
  };

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    image: { width: '100%', height: 250 },
    contentContainer: { padding: 20 },
    name: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 10,
    },
    detailRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
    detailText: { fontSize: 16, color: colors.text, marginLeft: 10 },
    mapContainer: {
      marginTop: 20,
      height: 200,
      borderRadius: 10,
      overflow: 'hidden',
    },
    map: { width: '100%', height: '100%' },
    directionsButton: {
      backgroundColor: colors.primary,
      padding: 12,
      borderRadius: 5,
      marginTop: 10,
      alignItems: 'center',
    },
    directionsButtonText: { color: 'white', fontWeight: 'bold' },
    sectionTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.text,
      marginTop: 20,
      marginBottom: 10,
    },
  });

  return (
    <ScrollView style={styles.container}>
      <Image source={{ uri: customer.imageUrl }} style={styles.image} />
      <View style={styles.contentContainer}>
        <Text style={styles.name}>{customer.name}</Text>
        <View style={styles.detailRow}>
          <Text style={styles.detailText}>📧 {customer.email}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailText}>📞 {customer.phone}</Text>
        </View>

        {customer.location && (
          <>
            <Text style={styles.sectionTitle}>Location</Text>
            <View style={styles.detailRow}>
              <Text style={styles.detailText}>📍 {customer.address}</Text>
            </View>
            <View style={styles.mapContainer}>
              <MapView
                style={styles.map}
                provider={PROVIDER_GOOGLE}
                initialRegion={{
                  latitude: customer.location.latitude,
                  longitude: customer.location.longitude,
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                }}
              >
                <Marker coordinate={customer.location} title={customer.name} />
              </MapView>
            </View>
            <TouchableOpacity
              onPress={openMaps}
              style={styles.directionsButton}
            >
              <Text style={styles.directionsButtonText}>Get Directions</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </ScrollView>
  );
};

export default CustomerDetailScreen;
