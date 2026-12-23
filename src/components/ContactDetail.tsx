import { ArrowLeft, Briefcase, Building2, Copy, Mail, Pencil, Phone, Star, Trash2, UserRound } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import { errorMessage } from "../lib/api";
import { useAuth } from "../lib/auth";
import { DEMO_MODE } from "../lib/config";
import { demoExtras } from "../lib/demo-api";
import { useContacts } from "../lib/contacts";
import { fullName, type Contact } from "../lib/types";
import { Avatar } from "./Avatar";
import { Badge, Button, EmptyState, Modal } from "./ui";

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });

function InfoRow({ icon, label, value, href, copy }: { icon: React.ReactNode; label: string; value: string; href?: string; copy?: boolean }) {
  if (!value) return null;
  const inner = href ? (
    <a href={href} className="focus-ring rounded text-sm font-medium text-brand-700 hover:underline dark:text-brand-200">
      {value}
    </a>
  ) : (
    <span className="text-sm font-medium">{value}</span>
  );
  return (
    <div className="flex items-start gap-3 py-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-300">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">{label}</p>
        <div className="truncate">{inner}</div>
      </div>
      {copy && (
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Copy ${label.toLowerCase()}`}
          onClick={() => {
            void navigator.clipboard?.writeText(value).then(() => toast.success("Copied"));
          }}
        >
          <Copy className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}

export function ContactDetail({ contact, onEdit }: { contact: Contact | null | undefined; onEdit: (c: Contact) => void }) {
  const { remove, toggleFavourite, loading } = useContacts();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (contact === undefined) {
    if (loading) return null;
    return (
      <EmptyState
        icon={<UserRound className="h-6 w-6" />}
        title="Contact not found"
        body="It may have been deleted, or the link is out of date."
        action={
          <Link to="/" className="text-sm font-medium text-brand-700 hover:underline dark:text-brand-200">
            Back to all contacts
          </Link>
        }
      />
    );
  }
  if (!contact) {
    return (
      <EmptyState
        icon={<UserRound className="h-6 w-6" />}
        title="Select a contact"
        body="Choose someone from the list to see their details, or press N to add a new contact."
      />
    );
  }

  const owner = DEMO_MODE && user?.role === "admin" && contact.ownerId !== user.id ? demoExtras.usersById()[contact.ownerId] : null;

  const onDelete = async () => {
    setDeleting(true);
    try {
      await remove(contact.id);
      toast.success(`${fullName(contact)} deleted`);
      setConfirm(false);
      navigate("/");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <article className="animate-fade">
      <div className="flex items-center gap-2 px-4 pt-3 md:hidden">
        <Link to="/" className="focus-ring inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm text-ink-600 dark:text-ink-300">
          <ArrowLeft className="h-4 w-4" /> All contacts
        </Link>
      </div>
      <header className="flex flex-col gap-5 px-6 pb-6 pt-6 sm:flex-row sm:items-start">
        <Avatar person={contact} size="xl" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">{fullName(contact)}</h1>
            {contact.favourite && (
              <Badge tone="amber">
                <Star className="mr-1 h-3 w-3" fill="currentColor" /> Favourite
              </Badge>
            )}
            <Badge tone="brand">{contact.group}</Badge>
            {owner && <Badge>Owned by {fullName(owner) || owner.email}</Badge>}
          </div>
          {(contact.jobTitle || contact.company) && (
            <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
              {[contact.jobTitle, contact.company].filter(Boolean).join(" at ")}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <Button size="sm" onClick={() => onEdit(contact)}>
              <Pencil className="h-3.5 w-3.5" /> Edit
            </Button>
            <Button size="sm" variant="secondary" onClick={() => void toggleFavourite(contact.id)} aria-pressed={contact.favourite}>
              <Star className="h-3.5 w-3.5" fill={contact.favourite ? "currentColor" : "none"} />
              {contact.favourite ? "Unfavourite" : "Favourite"}
            </Button>
            <Button size="sm" variant="secondary" className="text-rose-600 dark:text-rose-400" onClick={() => setConfirm(true)}>
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </Button>
          </div>
        </div>
      </header>

      <div className="grid gap-6 px-6 pb-8 lg:grid-cols-5">
        <section className="divide-y divide-ink-100 rounded-2xl border border-ink-100 bg-white px-4 shadow-card dark:divide-ink-800 dark:border-ink-800 dark:bg-ink-900 lg:col-span-3">
          <InfoRow icon={<Mail className="h-4 w-4" />} label="Email" value={contact.email} href={contact.email ? `mailto:${contact.email}` : undefined} copy />
          <InfoRow icon={<Phone className="h-4 w-4" />} label="Phone" value={contact.phone} href={contact.phone ? `tel:${contact.phone.replace(/\s/g, "")}` : undefined} copy />
          <InfoRow icon={<Building2 className="h-4 w-4" />} label="Company" value={contact.company} />
          <InfoRow icon={<Briefcase className="h-4 w-4" />} label="Job title" value={contact.jobTitle} />
          <InfoRow
            icon={<UserRound className="h-4 w-4" />}
            label="Gender"
            value={contact.gender === "unspecified" ? "" : contact.gender.charAt(0).toUpperCase() + contact.gender.slice(1)}
          />
        </section>
        <aside className="space-y-4 lg:col-span-2">
          <section className="rounded-2xl border border-ink-100 bg-white p-4 shadow-card dark:border-ink-800 dark:bg-ink-900">
            <h2 className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">Notes</h2>
            <p className={`mt-2 whitespace-pre-wrap text-sm ${contact.notes ? "" : "italic text-ink-400"}`}>{contact.notes || "No notes yet."}</p>
          </section>
          <section className="rounded-2xl border border-ink-100 bg-white p-4 text-xs text-ink-500 shadow-card dark:border-ink-800 dark:bg-ink-900 dark:text-ink-400">
            <p>
              Added <time dateTime={contact.createdAt}>{fmt(contact.createdAt)}</time>
            </p>
            <p className="mt-1">
              Updated <time dateTime={contact.updatedAt}>{fmt(contact.updatedAt)}</time>
            </p>
          </section>
        </aside>
      </div>

      <Modal open={confirm} onClose={() => setConfirm(false)} title={`Delete ${fullName(contact)}?`} description="This removes the contact permanently.">
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirm(false)}>
            Keep
          </Button>
          <Button variant="danger" loading={deleting} onClick={() => void onDelete()}>
            Delete contact
          </Button>
        </div>
      </Modal>
    </article>
  );
}
