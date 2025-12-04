import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { OnboardingStackParamList } from '../navigation/OnboardingNavigator';
import { handleSignOut } from '../services/auth';
import { checkAndAcceptInvite } from '../services/userService'; // We will create this service next

type WelcomeNavigationProp = NativeStackNavigationProp<OnboardingStackParamList, 'Welcome'>;

const WelcomeScreen = () => {
  const navigation = useNavigation<WelcomeNavigationProp>();
  const { colors } = useTheme();

  const onCheckForInvite = async () => {
    const accepted = await checkAndAcceptInvite();
    if (!accepted) {
      Alert.alert(
        "No Pending Invites",
        "We couldn't find any pending invitations for your email address."
      );
    }
    // If accepted, the RootNavigator will automatically switch to the main app.
  };

  const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: colors.background },
    title: { fontSize: 24, fontWeight: 'bold', color: colors.text, textAlign: 'center', marginBottom: 10 },
    subtitle: { fontSize: 16, color: colors.subtleText, textAlign: 'center', marginBottom: 40 },
    button: { backgroundColor: colors.card, padding: 20, borderRadius: 10, alignItems: 'center', width: '100%', marginBottom: 20, flexDirection: 'row', borderWidth: 1, borderColor: colors.border },
    buttonText: { fontSize: 18, color: colors.text, marginLeft: 15 },
    logoutButton: { position: 'absolute', top: 60, right: 20 },
  });

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={handleSignOut} style={styles.logoutButton}>
        <Ionicons name="log-out-outline" size={30} color={colors.notification} />
      </TouchableOpacity>
      <Text style={styles.title}>You're Almost In!</Text>
      <Text style={styles.subtitle}>Create a company profile or check for an invitation to join an existing one.</Text>

      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('CreateCompany')}>
        <MaterialCommunityIcons name="office-building" size={24} color={colors.primary} />
        <Text style={styles.buttonText}>Create a New Company</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={onCheckForInvite}>
        <Ionicons name="mail-open-outline" size={24} color={colors.primary} />
        <Text style={styles.buttonText}>Check for Invites</Text>
      </TouchableOpacity>
    </View>
  );
};

export default WelcomeScreen;
