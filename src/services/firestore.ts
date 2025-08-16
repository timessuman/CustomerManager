import firestore, {
  FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { Customer } from '../types/customer';

// Reference to customers collection
const customersCollection = firestore().collection('customers');

export const addCustomer = async (
  customerData: Omit<Customer, 'id' | 'userId'>,
): Promise<string> => {
  const userId = auth().currentUser?.uid;
  if (!userId) throw new Error('User not authenticated');

  try {
    const docRef = await customersCollection.add({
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
  const userId = auth().currentUser?.uid;
  if (!userId) return [];

  try {
    const snapshot = await customersCollection
      .where('userId', '==', userId)
      .get();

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
): Promise<void> => {
  try {
    await customersCollection.doc(id).update(customerData);
  } catch (error) {
    console.error('Error updating customer: ', error);
    throw error;
  }
};

export const deleteCustomer = async (id: string): Promise<void> => {
  try {
    await customersCollection.doc(id).delete();
  } catch (error) {
    console.error('Error deleting customer: ', error);
    throw error;
  }
};

// Additional helper functions that are useful with React Native Firestore

export const getCustomerById = async (id: string): Promise<Customer | null> => {
  try {
    const doc = await customersCollection.doc(id).get();

    if (!doc.exists) {
      return null;
    }

    return {
      id: doc.id,
      ...(doc.data() as Omit<Customer, 'id'>),
    };
  } catch (error) {
    console.error('Error getting customer by ID: ', error);
    throw error;
  }
};

export const getCustomersRealtime = (
  callback: (customers: Customer[]) => void,
): (() => void) => {
  const userId = auth().currentUser?.uid;
  if (!userId) {
    callback([]);
    return () => {}; // Return empty cleanup function
  }

  const unsubscribe = customersCollection
    .where('userId', '==', userId)
    .onSnapshot(
      (snapshot) => {
        const customers: Customer[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<Customer, 'id'>),
        }));
        callback(customers);
      },
      (error) => {
        console.error('Error in realtime customer listener: ', error);
        callback([]); // Return empty array on error
      },
    );

  return unsubscribe;
};

// Batch operations for multiple customers
export const addMultipleCustomers = async (
  customersData: Omit<Customer, 'id' | 'userId'>[],
): Promise<string[]> => {
  const userId = auth().currentUser?.uid;
  if (!userId) throw new Error('User not authenticated');

  const batch = firestore().batch();
  const docIds: string[] = [];

  try {
    customersData.forEach((customerData) => {
      const docRef = customersCollection.doc(); // Create new doc reference
      batch.set(docRef, {
        ...customerData,
        userId,
      });
      docIds.push(docRef.id);
    });

    await batch.commit();
    return docIds;
  } catch (error) {
    console.error('Error adding multiple customers: ', error);
    throw error;
  }
};

export const deleteMultipleCustomers = async (ids: string[]): Promise<void> => {
  const batch = firestore().batch();

  try {
    ids.forEach((id) => {
      const docRef = customersCollection.doc(id);
      batch.delete(docRef);
    });

    await batch.commit();
  } catch (error) {
    console.error('Error deleting multiple customers: ', error);
    throw error;
  }
};
