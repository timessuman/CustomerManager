import {
  View,
  Text,
  StyleSheet,
  Button,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import FormikInput from '../components/FormikInput';
import { AuthStackParamList } from '../navigation/AuthNavigator';
import {
  handleGoogleSignIn,
  handleEmailSignIn,
  onAuthStateChanged,
} from '../services/auth';
import { useTheme } from '../hooks/useTheme';
import { useEffect } from 'react';

const LoginSchema = Yup.object().shape({
  email: Yup.string().email('Invalid email').required('Required'),
  password: Yup.string().min(6, 'Too Short!').required('Required'),
});

type LoginNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  'Login'
>;

const LoginScreen = () => {
  const navigation = useNavigation<LoginNavigationProp>();
  const { colors, fonts } = useTheme();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      padding: 20,
      backgroundColor: colors.background,
    },
    title: {
      fontSize: 24,
      fontWeight: fonts.bold.fontWeight,
      textAlign: 'center',
      marginBottom: 30,
    },
    googleButton: {
      backgroundColor: colors.googleButton,
      padding: 12,
      borderRadius: 5,
      marginTop: 20,
      alignItems: 'center',
    },
    googleButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    switchText: { color: colors.primary, textAlign: 'center', marginTop: 20 },
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged((user) => {
      if (user) {
        console.log('User is signed in:', user.uid);
      } else {
        console.log('User is signed out');
      }
    });

    return unsubscribe; // Cleanup function
  }, []);
  

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome Back!</Text>

      <Formik
        initialValues={{ email: '', password: '' }}
        validationSchema={LoginSchema}
        onSubmit={async (values, { setSubmitting }) => {
          try {
            await handleEmailSignIn(values.email, values.password);
            // On successful login, the main navigator will take over
          } catch (error: any) {
            Alert.alert('Login Error', error.message);
          }
          setSubmitting(false);
        }}
      >
        {({ handleSubmit, isSubmitting }) => (
          <>
            <FormikInput
              fieldName="email"
              placeholder="Email"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <FormikInput
              fieldName="password"
              placeholder="Password"
              secureTextEntry
            />
            <Button
              onPress={() => handleSubmit()}
              title="Login"
              disabled={isSubmitting}
            />
          </>
        )}
      </Formik>

      <TouchableOpacity
        onPress={() => handleGoogleSignIn()}
        style={styles.googleButton}
      >
        <Text style={styles.googleButtonText}>Sign in with Google</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
        <Text style={styles.switchText}>Don't have an account? Sign Up</Text>
      </TouchableOpacity>
    </View>
  );
};

export default LoginScreen;
