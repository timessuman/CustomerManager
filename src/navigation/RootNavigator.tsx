import React, { useState, useEffect } from 'react';
// import { onAuthStateChanged, User } from 'firebase/auth';
// import { auth } from '../services/firebase';
import { onAuthStateChanged, User } from '../services/auth';
import MainNavigator from './MainNavigator';
import AuthNavigator from './AuthNavigator';

const RootNavigator = () => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged((user) => {
      setUser(user);
    });
    return () => unsubscribe(); // Cleanup on unmount
  }, []);
  console.log(user);
  

  return user ? <MainNavigator /> : <AuthNavigator />;
};

export default RootNavigator;
