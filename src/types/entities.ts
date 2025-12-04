// Defines the roles a user can have within a company
export type UserRole = 'Admin' | 'Editor' | 'Viewer';

// Represents a user's document in the /users collection
export interface AppUser {
  id: string; // Same as Firebase Auth UID
  email: string;
  companyId: string;
  role: UserRole;
  name?: string; // Optional user name
}

// Represents a company's document in the /companies collection
export interface Company {
  id: string;
  name: string;
  ownerId: string; // UID of the user who created the company
  // We can add more fields later, like subscription status, address, etc.
}

// Represents a pending invitation in the /invites collection
export interface Invite {
  id: string;
  email: string; // Email of the person being invited
  companyId: string;
  companyName: string; // Store company name for display on signup
  role: UserRole;
  invitedBy: string; // UID of the admin who sent the invite
}
