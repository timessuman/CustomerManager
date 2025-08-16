import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

// IMPORTANT: Get this from your Google Cloud Console credentials page
const WEB_CLIENT_ID =
  '352438493466-k17cpcqm5kc9jheo40oi9kjnhjda9ucr.apps.googleusercontent.com';

GoogleSignin.configure({
  webClientId: WEB_CLIENT_ID,
});

export const handleGoogleSignIn =
  async (): Promise<FirebaseAuthTypes.UserCredential> => {
    try {
      await GoogleSignin.hasPlayServices();
      const result = await GoogleSignin.signIn();

      // Updated structure for @react-native-google-signin/google-signin
      const idToken = result.data?.idToken;

      if (!idToken) {
        throw new Error('No ID token received from Google Sign-In');
      }

      // Create Google credential using React Native Firebase
      const googleCredential = auth.GoogleAuthProvider.credential(idToken);
      console.log('Google credential created:', googleCredential);

      // Sign in with the credential
      return auth().signInWithCredential(googleCredential);
    } catch (error) {
      console.error('Google Sign-In Error:', error);
      throw error;
    }
  };

export const handleEmailSignUp = (
  email: string,
  password: string,
): Promise<FirebaseAuthTypes.UserCredential> => {
  return auth().createUserWithEmailAndPassword(email, password);
};

export const handleEmailSignIn = (
  email: string,
  password: string,
): Promise<FirebaseAuthTypes.UserCredential> => {
  return auth().signInWithEmailAndPassword(email, password);
};

export const handleSignOut = async (): Promise<void> => {
  // Sign out from Firebase
  await auth().signOut();
  // Also sign out from Google locally to allow account switching
  await GoogleSignin.signOut();
  // return auth().signOut();
};

// Additional helper functions that are useful with React Native Firebase

export const getCurrentUser = (): FirebaseAuthTypes.User | null => {
  return auth().currentUser;
};

export const onAuthStateChanged = (
  callback: (user: FirebaseAuthTypes.User | null) => void,
): (() => void) => {
  return auth().onAuthStateChanged(callback);
};

// Password reset function
export const sendPasswordResetEmail = (email: string): Promise<void> => {
  return auth().sendPasswordResetEmail(email);
};

// Email verification
export const sendEmailVerification = (): Promise<void> => {
  const user = auth().currentUser;
  if (!user) {
    throw new Error('No authenticated user found');
  }
  return user.sendEmailVerification();
};

// Update user profile
export const updateUserProfile = (profile: {
  displayName?: string;
  photoURL?: string;
}): Promise<void> => {
  const user = auth().currentUser;
  if (!user) {
    throw new Error('No authenticated user found');
  }
  return user.updateProfile(profile);
};

export type User = FirebaseAuthTypes.User;
