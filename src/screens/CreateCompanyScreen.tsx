import { View, Text, StyleSheet, Button, Alert } from 'react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { useTheme } from '../hooks/useTheme';
import FormikInput from '../components/FormikInput';
import { createCompanyAndAssignUser } from '../services/userService';

const CompanySchema = Yup.object().shape({
  companyName: Yup.string()
    .min(3, 'Too Short!')
    .required('Company name is required'),
});

const CreateCompanyScreen = () => {
  const { colors } = useTheme();

  const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: colors.background },
    title: {
      fontSize: 18,
      color: colors.subtleText,
      textAlign: 'center',
      marginBottom: 20,
    },
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Give your company a name to get started.</Text>
      <Formik
        initialValues={{ companyName: '' }}
        validationSchema={CompanySchema}
        onSubmit={async (values, { setSubmitting }) => {
          try {
            await createCompanyAndAssignUser(values.companyName);
            // On success, the RootNavigator will switch to the main app
          } catch (error: any) {
            Alert.alert('Error', error.message);
          }
          setSubmitting(false);
        }}
      >
        {({ handleSubmit, isSubmitting }) => (
          <>
            <FormikInput
              fieldName="companyName"
              placeholder="e.g., Innovate Ghana Ltd."
              autoCapitalize="words"
            />
            <Button
              onPress={() => handleSubmit()}
              title="Create Company"
              disabled={isSubmitting}
              color={colors.primary}
            />
          </>
        )}
      </Formik>
    </View>
  );
};

export default CreateCompanyScreen;
