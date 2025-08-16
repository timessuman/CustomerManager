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

import FormikInput from '../components/FormikInput';
import { handleEmailSignUp } from '../services/auth';
import { useTheme } from '../hooks/useTheme';

const SignupSchema = Yup.object().shape({
  email: Yup.string().email('Invalid email').required('Required'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password')], 'Passwords must match')
    .required('Required'),
});

const SignupScreen = () => {
  const navigation = useNavigation();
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
    switchText: { color: colors.primary, textAlign: 'center', marginTop: 20 },
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Account</Text>

      <Formik
        initialValues={{ email: '', password: '', confirmPassword: '' }}
        validationSchema={SignupSchema}
        onSubmit={async (values, { setSubmitting }) => {
          try {
            await handleEmailSignUp(values.email, values.password);
            // On successful signup, the main navigator will take over
          } catch (error: any) {
            Alert.alert('Signup Error', error.message);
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
            <FormikInput
              fieldName="confirmPassword"
              placeholder="Confirm Password"
              secureTextEntry
            />
            <Button
              onPress={() => handleSubmit()}
              title="Sign Up"
              disabled={isSubmitting}
            />
          </>
        )}
      </Formik>

      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.switchText}>Already have an account? Login</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
  },
  switchText: { color: 'blue', textAlign: 'center', marginTop: 20 },
});

export default SignupScreen;
