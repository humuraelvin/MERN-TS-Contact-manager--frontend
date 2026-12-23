export type Role = "user" | "admin";

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  createdAt: string;
}

export type Gender = "female" | "male" | "other" | "unspecified";

export const GROUPS = ["Family", "Friends", "Work", "Clients", "Other"] as const;
export type Group = (typeof GROUPS)[number];

export interface Contact {
  id: string;
  ownerId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: Gender;
  company: string;
  jobTitle: string;
  group: Group;
  favourite: boolean;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type ContactInput = Omit<Contact, "id" | "ownerId" | "createdAt" | "updatedAt">;

export interface Credentials {
  email: string;
  password: string;
}

export interface RegisterInput extends Credentials {
  firstName: string;
  lastName: string;
}

export interface Session {
  token: string;
  user: User;
}

export type SortKey = "name" | "recent" | "company";

export interface ContactsApi {
  register(input: RegisterInput): Promise<Session>;
  login(input: Credentials): Promise<Session>;
  me(token: string): Promise<User>;
  listContacts(token: string): Promise<Contact[]>;
  createContact(token: string, input: ContactInput): Promise<Contact>;
  updateContact(token: string, id: string, input: Partial<ContactInput>): Promise<Contact>;
  deleteContact(token: string, id: string): Promise<void>;
  // admin
  listUsers(token: string): Promise<User[]>;
  setUserRole(token: string, userId: string, role: Role): Promise<User>;
  deleteUser(token: string, userId: string): Promise<void>;
}

export const fullName = (c: { firstName: string; lastName: string }) =>
  `${c.firstName} ${c.lastName}`.trim();

export const initials = (c: { firstName: string; lastName: string }) =>
  `${c.firstName.charAt(0)}${c.lastName.charAt(0)}`.toUpperCase() || "?";
