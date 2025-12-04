import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { AppUser, Company, Invite, UserRole } from '../types/entities';

const usersCollection = firestore().collection('users');
const companiesCollection = firestore().collection('companies');
const invitesCollection = firestore().collection('invites');

/**
 * Fetches the AppUser profile from the /users collection.
 * @returns AppUser object or null if not found.
 */
export const getUserProfile = async (): Promise<AppUser | null> => {
  const currentUser = auth().currentUser;
  if (!currentUser) return null;

  const userDoc = await usersCollection.doc(currentUser.uid).get();
  if (userDoc.exists()) {
    return { id: userDoc.id, ...userDoc.data() } as AppUser;
  }
  return null;
};

/**
 * Creates a new company and a corresponding user document for the creator.
 * @param companyName The name of the new company.
 */
export const createCompanyAndAssignUser = async (companyName: string) => {
  const currentUser = auth().currentUser;
  if (!currentUser || !currentUser.email) {
    throw new Error('No authenticated user found.');
  }

  // Use a batch write to ensure both operations succeed or fail together
  const batch = firestore().batch();

  // 1. Create the new company document
  const companyRef = companiesCollection.doc();
  const newCompany: Omit<Company, 'id'> = {
    name: companyName,
    ownerId: currentUser.uid,
  };
  batch.set(companyRef, newCompany);

  // 2. Create the user document
  const userRef = usersCollection.doc(currentUser.uid);
  const newUser: Omit<AppUser, 'id'> = {
    email: currentUser.email,
    companyId: companyRef.id,
    role: 'Admin', // The creator is always an Admin
  };
  batch.set(userRef, newUser);

  await batch.commit();
};

/**
 * Checks for a pending invite for the current user's email,
 * creates their user profile, and deletes the invite.
 * @returns True if an invite was accepted, false otherwise.
 */
export const checkAndAcceptInvite = async (): Promise<boolean> => {
  const currentUser = auth().currentUser;
  if (!currentUser || !currentUser.email) {
    throw new Error('No authenticated user found.');
  }

  const inviteQuery = await invitesCollection
    .where('email', '==', currentUser.email)
    .limit(1)
    .get();

  if (inviteQuery.empty) {
    return false; // No invite found
  }

  const inviteDoc = inviteQuery.docs[0];
  const inviteData = inviteDoc.data() as Omit<Invite, 'id'>;

  const batch = firestore().batch();

  // 1. Create the new user document from the invite
  const userRef = usersCollection.doc(currentUser.uid);
  const newUser: Omit<AppUser, 'id'> = {
    email: currentUser.email,
    companyId: inviteData.companyId,
    role: inviteData.role,
  };
  batch.set(userRef, newUser);

  // 2. Delete the used invite
  batch.delete(inviteDoc.ref);

  await batch.commit();
  return true;
};

/**
 * Gets all user profiles associated with a given company.
 * @param companyId The ID of the company.
 * @returns An array of AppUser objects.
 */
export const getCompanyStaff = async (companyId: string): Promise<AppUser[]> => {
  const staffQuery = await usersCollection.where('companyId', '==', companyId).get();
  if (staffQuery.empty) {
    return [];
  }
  return staffQuery.docs.map(doc => ({ id: doc.id, ...doc.data() } as AppUser));
};

/**
 * Creates a new invitation document in the /invites collection.
 * @param email The email of the person to invite.
 * @param role The role to assign to the new user.
 */
export const inviteStaffMember = async (email: string, role: UserRole) => {
  const currentUser = auth().currentUser;
  const inviterProfile = await getUserProfile();

  if (!currentUser || !inviterProfile) {
    throw new Error('Inviter profile not found.');
  }
  if (inviterProfile.role !== 'Admin') {
    throw new Error('Only Admins can invite new staff.');
  }

  // Check if user already exists
  const existingUserQuery = await usersCollection.where('email', '==', email.toLowerCase()).get();
  if (!existingUserQuery.empty) {
    throw new Error('A user with this email already exists.');
  }

  // Check for existing invite
  const existingInviteQuery = await invitesCollection.where('email', '==', email.toLowerCase()).get();
  if (!existingInviteQuery.empty) {
    throw new Error('This user has already been invited.');
  }

  const companyDoc = await companiesCollection.doc(inviterProfile.companyId).get();
  if (!companyDoc.exists) {
    throw new Error('Company not found.');
  }

  const newInvite: Omit<Invite, 'id'> = {
    email: email.toLowerCase(),
    companyId: inviterProfile.companyId,
    companyName: companyDoc.data()?.name,
    role,
    invitedBy: currentUser.uid,
  };

  await invitesCollection.add(newInvite);
};
