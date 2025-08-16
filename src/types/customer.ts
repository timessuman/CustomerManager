export interface Customer {
  id: string; // Document ID from Firestore
  userId: string, // UID of user who created it
  name: string;
  email: string;
  phone: string;
  imageUrl: string;
  address?: string;
  location?: {
    latitude: number;
    longitude: number;
  }
}
