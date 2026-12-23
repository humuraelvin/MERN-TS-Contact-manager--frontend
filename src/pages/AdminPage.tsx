import { ShieldCheck, Trash2, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Avatar } from "../components/Avatar";
import { Badge, Button, EmptyState, Modal, Spinner } from "../components/ui";
import { api, errorMessage } from "../lib/api";
import { useAuth } from "../lib/auth";
import { useContacts } from "../lib/contacts";
import { fullName, type Role, type User } from "../lib/types";

export function AdminPage() {
  const { token, user: me } = useAuth();
  const { contacts, refresh } = useContacts();
  const [users, setUsers] = useState<User[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<User | null>(null);

  const load = async () => {
    if (!token) return;
    try {
      setUsers(await api.listUsers(token));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const setRole = async (u: User, role: Role) => {
    if (!token) return;
    setBusy(u.id);
    try {
      const updated = await api.setUserRole(token, u.id, role);
      setUsers((list) => list?.map((x) => (x.id === u.id ? updated : x)) ?? null);
      toast.success(`${fullName(u) || u.email} is now ${role === "admin" ? "an admin" : "a user"}`);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    if (!token || !toDelete) return;
    setBusy(toDelete.id);
    try {
      await api.deleteUser(token, toDelete.id);
      setUsers((list) => list?.filter((x) => x.id !== toDelete.id) ?? null);
      toast.success("User removed");
      setToDelete(null);
      void refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const countFor = (id: string) => contacts.filter((c) => c.ownerId === id).length;

  return (
    <div className="mx-auto max-w-4xl animate-fade px-4 py-8 sm:px-6">
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-200">
          <ShieldCheck className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Users & roles</h1>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
            Admins can see every address book, promote or demote users, and remove accounts.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          ["Users", users?.length ?? "–"],
          ["Admins", users ? users.filter((u) => u.role === "admin").length : "–"],
          ["Contacts (all users)", contacts.length],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-ink-100 bg-white p-4 shadow-card dark:border-ink-800 dark:bg-ink-900">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">{label}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-card dark:border-ink-800 dark:bg-ink-900">
        {error ? (
          <EmptyState icon={<UserRound className="h-6 w-6" />} title="Could not load users" body={error} />
        ) : users === null ? (
          <div className="p-6">
            <Spinner label="Loading users" />
          </div>
        ) : (
          <ul className="divide-y divide-ink-100 dark:divide-ink-800">
            {users.map((u) => {
              const isMe = u.id === me?.id;
              return (
                <li key={u.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                  <Avatar person={u} />
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                      {fullName(u) || u.email}
                      {isMe && <Badge>You</Badge>}
                      <Badge tone={u.role === "admin" ? "brand" : "neutral"}>{u.role}</Badge>
                    </p>
                    <p className="truncate text-xs text-ink-500 dark:text-ink-400">
                      {u.email} · {countFor(u.id)} contacts · joined {new Date(u.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="secondary" disabled={isMe || busy === u.id} onClick={() => void setRole(u, u.role === "admin" ? "user" : "admin")}>
                      {u.role === "admin" ? "Make user" : "Make admin"}
                    </Button>
                    <Button size="sm" variant="secondary" className="text-rose-600 dark:text-rose-400" disabled={isMe || busy === u.id} onClick={() => setToDelete(u)} aria-label={`Delete ${fullName(u) || u.email}`}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Modal open={!!toDelete} onClose={() => setToDelete(null)} title={`Remove ${toDelete ? fullName(toDelete) || toDelete.email : ""}?`} description="Their account and all of their contacts will be deleted.">
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setToDelete(null)}>
            Cancel
          </Button>
          <Button variant="danger" loading={!!busy} onClick={() => void remove()}>
            Remove user
          </Button>
        </div>
      </Modal>
    </div>
  );
}
