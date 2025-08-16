import React from 'react';
import {
  TextInput,
  Text,
  StyleSheet,
  View,
  TextInputProps,
} from 'react-native';
import { useField } from 'formik';
import { useTheme } from '../hooks/useTheme';

interface FormikInputProps extends TextInputProps {
  fieldName: string;
}

const FormikInput: React.FC<FormikInputProps> = ({ fieldName, ...props }) => {
  const [field, meta] = useField(fieldName);
  const { colors } = useTheme();

  const styles = StyleSheet.create({
    container: { marginBottom: 15 },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      padding: 10,
      borderRadius: 5,
      color: colors.text,
      backgroundColor: colors.card,
    },
    errorInput: { borderColor: colors.error },
    errorText: { color: colors.error, marginTop: 5 },
  });

  return (
    <View style={styles.container}>
      <TextInput
        style={[
          styles.input,
          meta.touched && meta.error ? styles.errorInput : null,
        ]}
        onChangeText={field.onChange(fieldName)}
        onBlur={field.onBlur(fieldName)}
        value={field.value}
        placeholderTextColor={colors.text}
        {...props}
      />
      {meta.touched && meta.error && (
        <Text style={styles.errorText}>{meta.error}</Text>
      )}
    </View>
  );
};


export default FormikInput;
