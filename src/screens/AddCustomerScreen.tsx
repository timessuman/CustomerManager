import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  Button,
  StyleSheet,
  Image,
  Text,
  Alert,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { uploadImageToCloudinary } from '../services/cloudinary';
import { addCustomer, updateCustomer } from '../services/firestore';
import { MainNavigatorStackParamList } from '../navigation/MainNavigator';
import { useTheme } from '../hooks/useTheme';
import { Customer } from '../types/customer';

type AddCustomerScreenRouteProp = RouteProp<MainNavigatorStackParamList, 'AddCustomer'>;

const AddCustomerScreen = () => {
  const navigation = useNavigation();
  const route = useRoute<AddCustomerScreenRouteProp>();
  const existingCustomer = route.params?.customer;
  const prefillData = route.params?.prefill;

  const [name, setName] = useState(
    prefillData?.name || existingCustomer?.name || '',
  );
  const [email, setEmail] = useState(
    prefillData?.email || existingCustomer?.email || '',
  );
  const [phone, setPhone] = useState(
    prefillData?.phone || existingCustomer?.phone || '',
  );
  const [imageUri, setImageUri] = useState<string | null>(
    existingCustomer?.imageUrl || null,
  );

  const [location, setLocation] = useState<Customer['location']>(
    existingCustomer?.location || undefined,
  );
  const [address, setAddress] = useState<string>(
    existingCustomer?.address || '',
  );
  const [loading, setLoading] = useState(false);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);

  const { colors } = useTheme();

  const styles = StyleSheet.create({
    container: {
      padding: 20,
      alignItems: 'center',
      backgroundColor: colors.background,
      flex: 1,
    },
    imagePicker: {
      width: 150,
      height: 150,
      borderRadius: 75,
      backgroundColor: colors.border,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 20,
      overflow: 'hidden',
    },
    imagePickerText: { color: colors.subtleText },
    image: { width: '100%', height: '100%' },
    input: {
      width: '100%',
      height: 44,
      borderColor: colors.border,
      borderWidth: 1,
      marginBottom: 15,
      paddingHorizontal: 10,
      borderRadius: 5,
      color: colors.text,
      backgroundColor: colors.card,
    },
    locationContainer: { width: '100%', marginBottom: 15 },
    addressText: { color: colors.subtleText, marginBottom: 5, fontSize: 12 },
    locationButton: {
      backgroundColor: '#5cb85c',
      padding: 10,
      borderRadius: 5,
      alignItems: 'center',
    },
    locationButtonText: { color: 'white', fontWeight: 'bold' },
  });

  React.useLayoutEffect(() => {
    navigation.setOptions({
      title: existingCustomer ? 'Edit Customer' : 'Add Customer',
    });
  }, [navigation, existingCustomer]);

  const handleChoosePhoto = () => {
    Alert.alert('Select Image', 'Choose an option', [
      {
        text: 'Take Photo',
        onPress: takePhoto,
      },
      {
        text: 'Choose from Library',
        onPress: chooseFromLibrary,
      },
      {
        text: 'Cancel',
        style: 'cancel',
      },
    ]);
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Denied',
        'Sorry, we need camera permissions to make this work!',
      );
      return;
    }

    let result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const chooseFromLibrary = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Denied',
        'Sorry, we need camera roll permissions to make this work!',
      );
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleGetLocation = async () => {
    setIsFetchingLocation(true);
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission denied',
        'Permission to access location was denied',
      );
      setIsFetchingLocation(false);
      return;
    }

    try {
      const isLocationEnabled = await Location.hasServicesEnabledAsync();
      if (!isLocationEnabled) {
        Alert.alert(
          'Location Services Disabled',
          'Please enable location services in your device settings.',
        );
        setIsFetchingLocation(false);
        return;
      }
      
      let currentLocation = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = currentLocation.coords;
      setLocation({ latitude, longitude });

      // Reverse geocode to get address
      let addressResponse = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });
      if (addressResponse.length > 0) {
        const addr = addressResponse[0];
        const formattedAddress = `${addr.street}, ${addr.city}, ${addr.region} ${addr.postalCode}`;
        setAddress(formattedAddress);
      }
    } catch (error) {
      Alert.alert(
        'Error',
        'Could not fetch location. Please ensure location services are enabled.',
      );
      console.error(error);
    } finally {
      setIsFetchingLocation(false);
    }
  };

  const handleSave = async () => {
    if (!name || !email) {
      Alert.alert('Error', 'Name and Email are required.');
      return;
    }

    setLoading(true);
    try {
      let finalImageUrl = existingCustomer?.imageUrl || '';

      if (imageUri && imageUri !== existingCustomer?.imageUrl) {
        finalImageUrl = await uploadImageToCloudinary(imageUri);
      }

      const customerData = {
        name,
        email,
        phone,
        imageUrl: finalImageUrl,
        address,
        location,
      };

      if (existingCustomer) {
        await updateCustomer(existingCustomer.id, customerData);
        Alert.alert('Success', 'Customer updated successfully!');
      } else {
        if (!finalImageUrl) {
          Alert.alert('Error', 'Please select an image for a new customer.');
          setLoading(false);
          return;
        }
        await addCustomer(customerData);
        Alert.alert('Success', 'Customer added successfully!');
      }

      navigation.goBack();
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to save customer.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity onPress={handleChoosePhoto} style={styles.imagePicker}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.image} />
        ) : (
          <Text style={styles.imagePickerText}>Select Photo</Text>
        )}
      </TouchableOpacity>

      <TextInput
        style={styles.input}
        placeholder="Name"
        placeholderTextColor={colors.text}
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor={colors.text}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        placeholder="Phone"
        placeholderTextColor={colors.text}
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />

      <View style={styles.locationContainer}>
        <TouchableOpacity
          style={styles.locationButton}
          onPress={handleGetLocation}
          disabled={isFetchingLocation}
        >
          {isFetchingLocation ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.locationButtonText}>Get Current Location</Text>
          )}
        </TouchableOpacity>
        {address ? (
          <Text style={styles.addressText}>Address: {address}</Text>
        ) : null}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <Button
          title={existingCustomer ? 'Update Customer' : 'Save Customer'}
          onPress={handleSave}
        />
      )}
    </ScrollView>
  );
};

export default AddCustomerScreen;
