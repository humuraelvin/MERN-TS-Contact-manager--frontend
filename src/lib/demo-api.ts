import type {
  Contact,
  ContactInput,
  ContactsApi,
  Credentials,
  RegisterInput,
  Role,
  Session,
  User,
} from "./types";
import { seedContacts, seedUsers, DEMO_USER_ID } from "./seed";

/**
 * Client-side implementation of the Contacts API backed by localStorage.
 * Mirrors the Express/MongoDB backend's behaviour (JWT-style sessions, per-user
 * contacts, admin role that can see everything) so the UI code is identical in
 * both modes.
 */

const KEY = "contacts-manager:v1";

interface Db {
  users: User[];
  passwords: Record<string, string>;
  contacts: Contact[];
  sessions: Record<string, string>; // token -> userId
}

const freshDb = (): Db => ({
  users: structuredClone(seedUsers),
  passwords: {
    [DEMO_USER_ID]: "demo1234",
    u_admin: "admin1234",
    u_3: "jean1234",
  },
  contacts: structuredClone(seedContacts),
  sessions: {},
});

let cache: Db | null = null;

const load = (): Db => {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      cache = JSON.parse(raw) as Db;
      return cache;
    }
  } catch {
    /* corrupt storage: fall through to a fresh db */
  }
  cache = freshDb();
  persist();
  return cache;
};

const persist = () => {
  if (cache) localStorage.setItem(KEY, JSON.stringify(cache));
};

const delay = (ms = 220) => new Promise((r) => setTimeout(r, ms));
const uid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 10)}`;
const now = () => new Date().toISOString();

class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const requireUser = (token: string): User => {
  const db = load();
  const userId = db.sessions[token];
  const user = db.users.find((u) => u.id === userId);
  if (!user) throw new ApiError(401, "Session expired. Please sign in again.");
  return user;
};

const requireAdmin = (token: string): User => {
  const user = requireUser(token);
  if (user.role !== "admin") throw new ApiError(403, "Admin access required.");
  return user;
};

const issueSession = (user: User): Session => {
  const db = load();
  const token = uid("tok");
  db.sessions[token] = user.id;
  persist();
  return { token, user };
};

export const demoApi: ContactsApi = {
  async register(input: RegisterInput) {
    await delay();
    const db = load();
    const email = input.email.trim().toLowerCase();
    if (db.users.some((u) => u.email === email)) {
      throw new ApiError(409, "An account with that email already exists.");
    }
    const user: User = {
      id: uid("u"),
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      email,
      role: "user",
      createdAt: now(),
    };
    db.users.push(user);
    db.passwords[user.id] = input.password;
    persist();
    return issueSession(user);
  },

  async login(input: Credentials) {
    await delay();
    const db = load();
    const email = input.email.trim().toLowerCase();
    const existing = db.users.find((u) => u.email === email);
    if (existing) {
      // Seeded accounts accept any password in demo mode; registered ones check it.
      const stored = db.passwords[existing.id];
      const seeded = seedUsers.some((u) => u.id === existing.id);
      if (!seeded && stored !== input.password) {
        throw new ApiError(401, "Incorrect password.");
      }
      return issueSession(existing);
    }
    // Unknown email: demo mode auto-provisions an account so any credentials work.
    const [local] = email.split("@");
    const user: User = {
      id: uid("u"),
      firstName: local ? local.charAt(0).toUpperCase() + local.slice(1) : "Guest",
      lastName: "",
      email,
      role: "user",
      createdAt: now(),
    };
    db.users.push(user);
    db.passwords[user.id] = input.password;
    persist();
    return issueSession(user);
  },

  async me(token: string) {
    return requireUser(token);
  },

  async listContacts(token: string) {
    await delay(160);
    const user = requireUser(token);
    const db = load();
    const rows = user.role === "admin" ? db.contacts : db.contacts.filter((c) => c.ownerId === user.id);
    return structuredClone(rows);
  },

  async createContact(token: string, input: ContactInput) {
    await delay();
    const user = requireUser(token);
    const db = load();
    const contact: Contact = { ...input, id: uid("c"), ownerId: user.id, createdAt: now(), updatedAt: now() };
    db.contacts.unshift(contact);
    persist();
    return structuredClone(contact);
  },

  async updateContact(token: string, id: string, input: Partial<ContactInput>) {
    await delay();
    const user = requireUser(token);
    const db = load();
    const idx = db.contacts.findIndex((c) => c.id === id);
    if (idx === -1) throw new ApiError(404, "Contact not found.");
    const existing = db.contacts[idx];
    if (existing.ownerId !== user.id && user.role !== "admin") {
      throw new ApiError(403, "You can only edit your own contacts.");
    }
    const updated: Contact = { ...existing, ...input, id, ownerId: existing.ownerId, updatedAt: now() };
    db.contacts[idx] = updated;
    persist();
    return structuredClone(updated);
  },

  async deleteContact(token: string, id: string) {
    await delay();
    const user = requireUser(token);
    const db = load();
    const existing = db.contacts.find((c) => c.id === id);
    if (!existing) throw new ApiError(404, "Contact not found.");
    if (existing.ownerId !== user.id && user.role !== "admin") {
      throw new ApiError(403, "You can only delete your own contacts.");
    }
    db.contacts = db.contacts.filter((c) => c.id !== id);
    persist();
  },

  async listUsers(token: string) {
    await delay(120);
    requireAdmin(token);
    return structuredClone(load().users);
  },

  async setUserRole(token: string, userId: string, role: Role) {
    await delay();
    requireAdmin(token);
    const db = load();
    const user = db.users.find((u) => u.id === userId);
    if (!user) throw new ApiError(404, "User not found.");
    user.role = role;
    persist();
    return structuredClone(user);
  },

  async deleteUser(token: string, userId: string) {
    await delay();
    const admin = requireAdmin(token);
    if (admin.id === userId) throw new ApiError(400, "You cannot delete your own account.");
    const db = load();
    db.users = db.users.filter((u) => u.id !== userId);
    db.contacts = db.contacts.filter((c) => c.ownerId !== userId);
    delete db.passwords[userId];
    persist();
  },
};

/** Demo-only helpers (not part of the API contract). */
export const demoExtras = {
  /** Switch the current session's role without re-authenticating (demo role switch). */
  async switchRole(token: string, role: Role): Promise<User> {
    await delay(120);
    const user = requireUser(token);
    const db = load();
    const row = db.users.find((u) => u.id === user.id)!;
    row.role = role;
    persist();
    return structuredClone(row);
  },
  /** Wipe all browser data and restore the seed. */
  reset() {
    cache = freshDb();
    persist();
  },
  usersById(): Record<string, User> {
    return Object.fromEntries(load().users.map((u) => [u.id, u]));
  },
};
