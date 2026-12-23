/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import toast from "react-hot-toast";
import { api, errorMessage } from "./api";
import { useAuth } from "./auth";
import type { Contact, ContactInput, Group, SortKey } from "./types";
import { fullName } from "./types";

export type GroupFilter = "all" | "favourites" | Group;

interface ContactsState {
  contacts: Contact[];
  loading: boolean;
  error: string | null;
  query: string;
  setQuery: (q: string) => void;
  sort: SortKey;
  setSort: (s: SortKey) => void;
  filter: GroupFilter;
  setFilter: (f: GroupFilter) => void;
  visible: Contact[];
  counts: Record<GroupFilter, number>;
  refresh: () => Promise<void>;
  create: (input: ContactInput) => Promise<Contact>;
  update: (id: string, input: Partial<ContactInput>) => Promise<Contact>;
  remove: (id: string) => Promise<void>;
  toggleFavourite: (id: string) => Promise<void>;
}

const ContactsContext = createContext<ContactsState | null>(null);

const compare: Record<SortKey, (a: Contact, b: Contact) => number> = {
  name: (a, b) => fullName(a).localeCompare(fullName(b)),
  recent: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
  company: (a, b) => (a.company || "\uffff").localeCompare(b.company || "\uffff") || fullName(a).localeCompare(fullName(b)),
};

export function ContactsProvider({ children }: { children: ReactNode }) {
  const { token, user } = useAuth();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("name");
  const [filter, setFilter] = useState<GroupFilter>("all");

  const refresh = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      setContacts(await api.listContacts(token));
    } catch (err) {
      setError(errorMessage(err, "Could not load contacts"));
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Reload whenever the signed-in user or their role changes.
  useEffect(() => {
    void refresh();
  }, [refresh, user?.id, user?.role]);

  const create = useCallback(
    async (input: ContactInput) => {
      if (!token) throw new Error("Not signed in");
      const created = await api.createContact(token, input);
      setContacts((prev) => [created, ...prev]);
      return created;
    },
    [token],
  );

  const update = useCallback(
    async (id: string, input: Partial<ContactInput>) => {
      if (!token) throw new Error("Not signed in");
      const updated = await api.updateContact(token, id, input);
      setContacts((prev) => prev.map((c) => (c.id === id ? updated : c)));
      return updated;
    },
    [token],
  );

  const remove = useCallback(
    async (id: string) => {
      if (!token) throw new Error("Not signed in");
      await api.deleteContact(token, id);
      setContacts((prev) => prev.filter((c) => c.id !== id));
    },
    [token],
  );

  const toggleFavourite = useCallback(
    async (id: string) => {
      const current = contacts.find((c) => c.id === id);
      if (!current) return;
      // optimistic
      setContacts((prev) => prev.map((c) => (c.id === id ? { ...c, favourite: !c.favourite } : c)));
      try {
        await update(id, { favourite: !current.favourite });
      } catch (err) {
        setContacts((prev) => prev.map((c) => (c.id === id ? current : c)));
        toast.error(errorMessage(err));
      }
    },
    [contacts, update],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return contacts
      .filter((c) => {
        if (filter === "favourites") return c.favourite;
        if (filter !== "all") return c.group === filter;
        return true;
      })
      .filter((c) => {
        if (!q) return true;
        return [fullName(c), c.email, c.phone, c.company, c.jobTitle, c.notes]
          .join(" ")
          .toLowerCase()
          .includes(q);
      })
      .sort(compare[sort]);
  }, [contacts, query, sort, filter]);

  const counts = useMemo(() => {
    const base: Record<GroupFilter, number> = {
      all: contacts.length,
      favourites: 0,
      Family: 0,
      Friends: 0,
      Work: 0,
      Clients: 0,
      Other: 0,
    };
    for (const c of contacts) {
      if (c.favourite) base.favourites += 1;
      base[c.group] += 1;
    }
    return base;
  }, [contacts]);

  const value = useMemo<ContactsState>(
    () => ({
      contacts,
      loading,
      error,
      query,
      setQuery,
      sort,
      setSort,
      filter,
      setFilter,
      visible,
      counts,
      refresh,
      create,
      update,
      remove,
      toggleFavourite,
    }),
    [contacts, loading, error, query, sort, filter, visible, counts, refresh, create, update, remove, toggleFavourite],
  );

  return <ContactsContext.Provider value={value}>{children}</ContactsContext.Provider>;
}

export const useContacts = (): ContactsState => {
  const ctx = useContext(ContactsContext);
  if (!ctx) throw new Error("useContacts must be used inside ContactsProvider");
  return ctx;
};
