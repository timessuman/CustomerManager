import React, { useState, useEffect } from 'react';
// import { onAuthStateChanged, User } from 'firebase/auth';
// import { auth } from '../services/firebase';
import firestore from '@react-native-firebase/firestore';
import { onAuthStateChanged, User } from '../services/auth';
import { AppUser } from '../types/entities';
import { getUserProfile } from '../services/userService';
import MainNavigator from './MainNavigator';
import AuthNavigator from './AuthNavigator';
import OnboardingNavigator from './OnboardingNavigator';
import { View, ActivityIndicator } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { UserProvider } from '../context/UserContext';

const RootNavigator = () => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const { colors } = useTheme();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(async (user) => {
      setUser(user);
      if (!user) {
        setUserProfile(null);
        setLoading(false);
      } 
    });
    return () => unsubscribe(); // Cleanup on unmount
  }, []);

  useEffect(() => {
    const userDocRef = firestore().collection('users').doc(user?.uid);

    const profileSubscriber = userDocRef.onSnapshot(
      (documentSnapshot) => {
        if (documentSnapshot.exists()) {
          setUserProfile({id: documentSnapshot.id, ...documentSnapshot.data()} as AppUser);
        } else {
          setUserProfile(null);
        }
        setLoading(false);
      },
      (error) => {
        console.error('Firestore onSnapshot Error: ', error);
        setUserProfile(null);
        setLoading(false);
      }
    );

    return () => profileSubscriber();
  }, [user]);

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (user && userProfile) {
    return (
      <UserProvider>
        <MainNavigator />
      </UserProvider>
    );
  } else if (user) {
    return <OnboardingNavigator />;
  } else {
    return <AuthNavigator />;
  }
};

export default RootNavigator;
