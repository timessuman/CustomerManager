import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithCredential,
  signInWithRedirect,
  signOut,
  getRedirectResult,
  AuthError,
} from 'firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { auth } from './firebase';

// IMPORTANT: Get this from your Google Cloud Console credentials page
const WEB_CLIENT_ID =
  '352438493466-k17cpcqm5kc9jheo40oi9kjnhjda9ucr.apps.googleusercontent.com';

GoogleSignin.configure({
  webClientId: WEB_CLIENT_ID,
});

export const handleGoogleSignIn = async () => {
  try {
    await GoogleSignin.hasPlayServices();
    const result = await GoogleSignin.signIn();
    const idToken = result.data?.idToken
    const googleCredential = GoogleAuthProvider.credential(idToken);
    console.log(googleCredential);
    return signInWithCredential(auth, googleCredential);
  } catch (error) {
    console.error('Google Sign-In Error', error);
    throw error;
  }
};

export const handleEmailSignUp = (email: string, pass: string) => {
  return createUserWithEmailAndPassword(auth, email, pass);
};

export const handleEmailSignIn = (email: string, pass: string) => {
  return signInWithEmailAndPassword(auth, email, pass);
};

export const handleSignOut = () => {
  return signOut(auth);
};
