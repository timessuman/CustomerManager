import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { Customer } from '../types/customer';

const customersCollectionRef = collection(db, 'customers');

export const addCustomer = async (
  customerData: Omit<Customer, 'id' | 'userId'>,
) => {
  const userId = auth.currentUser?.uid;
  if (!userId) throw new Error('User not authenticated');

  try {
    const docRef = await addDoc(customersCollectionRef, {
      ...customerData,
      userId,
    });
    return docRef.id;
  } catch (error) {
    console.error('Error adding customer: ', error);
    throw error;
  }
};


export const getCustomers = async (): Promise<Customer[]> => {
  const userId = auth.currentUser?.uid;
  if (!userId) return [];

  try {
    const q = query(customersCollectionRef, where('userId', '==', userId));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return [];
    }
    const customers: Customer[] = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as Omit<Customer, 'id'>),
    }));
    return customers;
  } catch (error) {
    console.error('Error getting customers: ', error);
    throw error;
  }
};

export const updateCustomer = async (
  id: string,
  customerData: Partial<Omit<Customer, 'id'>>,
) => {
  try {
    const customerDoc = doc(db, 'customers', id);
    await updateDoc(customerDoc, customerData);
  } catch (error) {
    console.error('Error updating customer: ', error);
    throw error;
  }
};

export const deleteCustomer = async (id: string) => {
  try {
    const customerDoc = doc(db, 'customers', id);
    await deleteDoc(customerDoc);
  } catch (error) {
    console.error('Error deleting customer: ', error);
    throw error;
  }
};
