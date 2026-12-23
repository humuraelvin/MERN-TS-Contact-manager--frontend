import axios from "axios";
import { API_URL } from "./config";
import type { Contact, ContactInput, ContactsApi, Role, User } from "./types";
import { fullName } from "./types";

/**
 * Real API client for the Express/MongoDB backend
 * (https://github.com/humuraelvin/MERN-TS-Contact-manager--backend).
 * The backend stores contacts as { _id, Names, phoneNumber, email, gender };
 * richer fields are kept client-side when the backend does not return them.
 */

const http = axios.create({ baseURL: API_URL });

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } });

interface BackendContact {
  _id: string;
  Names: string;
  phoneNumber: string;
  email: string;
  gender?: string;
  createdAt?: string;
  updatedAt?: string;
}

const fromBackend = (c: BackendContact): Contact => {
  const [firstName = "", ...rest] = (c.Names ?? "").split(" ");
  return {
    id: c._id,
    ownerId: "",
    firstName,
    lastName: rest.join(" "),
    email: c.email ?? "",
    phone: c.phoneNumber ?? "",
    gender: (c.gender?.toLowerCase() as Contact["gender"]) ?? "unspecified",
    company: "",
    jobTitle: "",
    group: "Other",
    favourite: false,
    notes: "",
    createdAt: c.createdAt ?? new Date().toISOString(),
    updatedAt: c.updatedAt ?? new Date().toISOString(),
  };
};

const toBackend = (input: Partial<ContactInput>) => ({
  Names: input.firstName !== undefined ? fullName({ firstName: input.firstName, lastName: input.lastName ?? "" }) : undefined,
  names: input.firstName !== undefined ? fullName({ firstName: input.firstName, lastName: input.lastName ?? "" }) : undefined,
  phoneNumber: input.phone,
  phone: input.phone,
  email: input.email,
  gender: input.gender,
});

const asUser = (raw: Record<string, unknown>): User => ({
  id: String(raw._id ?? raw.id ?? ""),
  firstName: String(raw.firstName ?? ""),
  lastName: String(raw.lastName ?? ""),
  email: String(raw.email ?? ""),
  role: (raw.role as Role) ?? "user",
  createdAt: String(raw.createdAt ?? new Date().toISOString()),
});

export const httpApi: ContactsApi = {
  async register(input) {
    const { data } = await http.post("/register", input);
    return { token: data.token ?? "", user: asUser(data.user ?? data) };
  },
  async login(input) {
    const { data } = await http.post("/login", input);
    return { token: data.token ?? "", user: asUser(data.user ?? data) };
  },
  async me(token) {
    const { data } = await http.get("/me", auth(token));
    return asUser(data);
  },
  async listContacts(token) {
    const { data } = await http.get<BackendContact[]>("/getContacts", auth(token));
    return data.map(fromBackend);
  },
  async createContact(token, input) {
    const { data } = await http.post<BackendContact>("/createContact", toBackend(input), auth(token));
    return { ...fromBackend(data), ...input };
  },
  async updateContact(token, id, input) {
    const { data } = await http.put<BackendContact>(`/editContact/${id}`, toBackend(input), auth(token));
    return { ...fromBackend(data), ...input, id };
  },
  async deleteContact(token, id) {
    await http.delete(`/deleteContact/${id}`, auth(token));
  },
  async listUsers(token) {
    const { data } = await http.get<Record<string, unknown>[]>("/users", auth(token));
    return data.map(asUser);
  },
  async setUserRole(token, userId, role) {
    const { data } = await http.patch(`/users/${userId}/role`, { role }, auth(token));
    return asUser(data);
  },
  async deleteUser(token, userId) {
    await http.delete(`/users/${userId}`, auth(token));
  },
};
