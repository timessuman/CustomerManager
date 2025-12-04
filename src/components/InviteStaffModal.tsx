import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Button, Alert } from 'react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { UserRole } from '../types/entities';
import { inviteStaffMember } from '../services/userService';
import FormikInput from './FormikInput';

interface InviteStaffModalProps {
  visible: boolean;
  onClose: () => void;
  onInviteSent: () => void;
}

const InviteSchema = Yup.object().shape({
  email: Yup.string().email('Invalid email').required('Email is required'),
  role: Yup.string().oneOf(['Editor', 'Viewer'], 'Invalid role').required('Role is required'),
});

const InviteStaffModal: React.FC<InviteStaffModalProps> = ({ visible, onClose, onInviteSent }) => {
  const { colors } = useTheme();

  const styles = StyleSheet.create({
    centeredView: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
    modalView: { margin: 20, backgroundColor: colors.card, borderRadius: 20, padding: 25, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4, elevation: 5, width: '90%' },
    closeButton: { position: 'absolute', top: 15, right: 15 },
    title: { fontSize: 20, fontWeight: 'bold', color: colors.text, marginBottom: 20 },
    roleSelectorContainer: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginBottom: 20 },
    roleButton: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 20, borderWidth: 1, borderColor: colors.border },
    roleButtonSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
    roleText: { color: colors.subtleText },
    roleTextSelected: { color: 'white' },
  });

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.centeredView}>
        <View style={styles.modalView}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close-circle" size={30} color={colors.subtleText} />
          </TouchableOpacity>
          <Text style={styles.title}>Invite New Staff</Text>

          <Formik
            initialValues={{ email: '', role: 'Viewer' as UserRole }}
            validationSchema={InviteSchema}
            onSubmit={async (values, { setSubmitting, resetForm }) => {
              try {
                await inviteStaffMember(values.email, values.role);
                Alert.alert('Success', 'Invitation sent successfully!');
                resetForm();
                onInviteSent(); // This will refresh the staff list
                onClose();
              } catch (error: any) {
                Alert.alert('Error', error.message);
              }
              setSubmitting(false);
            }}
          >
            {({ handleSubmit, isSubmitting, values, setFieldValue }) => (
              <>
                <FormikInput
                  fieldName="email"
                  placeholder="staff.member@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                <View style={styles.roleSelectorContainer}>
                  {(['Editor', 'Viewer'] as UserRole[]).map((role) => (
                    <TouchableOpacity
                      key={role}
                      style={[styles.roleButton, values.role === role && styles.roleButtonSelected]}
                      onPress={() => setFieldValue('role', role)}
                    >
                      <Text style={[styles.roleText, values.role === role && styles.roleTextSelected]}>{role}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <Button
                  onPress={() => handleSubmit()}
                  title="Send Invite"
                  disabled={isSubmitting}
                  color={colors.primary}
                />
              </>
            )}
          </Formik>
        </View>
      </View>
    </Modal>
  );
};

export default InviteStaffModal;
