import React, {
  createContext,
  useContext,
  ReactNode,
  useState,
  useEffect,
} from 'react';
import { AppUser } from '../types/entities';
import auth from '@react-native-firebase/auth';
import { getUserProfile } from '../services/userService';

interface UserContextType {
  userProfile: AppUser | null;
  isLoading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [userProfile, setUserProfile] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // This listener ensures the profile is always up-to-date
    // Different approach was used in RootNavigator
    const subscriber = auth().onAuthStateChanged(async (user) => {
      if (user) {
        const profile = await getUserProfile();
        setUserProfile(profile);
      } else {
        setUserProfile(null);
      }
      setIsLoading(false);
    });
    return subscriber;
  }, []);

  return (
    <UserContext.Provider value={{ userProfile, isLoading }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
