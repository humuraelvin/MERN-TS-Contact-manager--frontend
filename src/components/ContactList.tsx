import { Star, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { useContacts } from "../lib/contacts";
import { fullName, type Contact } from "../lib/types";
import { Avatar } from "./Avatar";
import { Button, EmptyState } from "./ui";

function Row({ contact, active, onFavourite }: { contact: Contact; active: boolean; onFavourite: () => void }) {
  const sub = contact.jobTitle && contact.company ? `${contact.jobTitle} · ${contact.company}` : contact.company || contact.email || contact.phone;
  return (
    <li>
      <Link
        to={`/contacts/${contact.id}`}
        aria-current={active ? "page" : undefined}
        className={`focus-ring group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
          active ? "bg-brand-50 dark:bg-brand-500/10" : "hover:bg-ink-100/70 dark:hover:bg-ink-800/60"
        }`}
      >
        <Avatar person={contact} />
        <div className="min-w-0 flex-1">
          <p className={`truncate text-sm font-semibold ${active ? "text-brand-800 dark:text-brand-100" : ""}`}>{fullName(contact)}</p>
          <p className="truncate text-xs text-ink-500 dark:text-ink-400">{sub}</p>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            onFavourite();
          }}
          aria-label={contact.favourite ? "Remove from favourites" : "Add to favourites"}
          aria-pressed={contact.favourite}
          className={`focus-ring rounded-md p-1.5 transition-colors ${
            contact.favourite ? "text-amber-500" : "text-ink-300 opacity-0 hover:text-amber-500 group-hover:opacity-100 focus-visible:opacity-100 dark:text-ink-600"
          }`}
        >
          <Star className="h-4 w-4" fill={contact.favourite ? "currentColor" : "none"} />
        </button>
      </Link>
    </li>
  );
}

export function ContactList({ activeId, onAdd }: { activeId?: string; onAdd: () => void }) {
  const { visible, loading, error, query, sort, filter, toggleFavourite, contacts, refresh, setQuery, setFilter } = useContacts();

  if (loading && contacts.length === 0) {
    return (
      <ul className="space-y-1 p-3" aria-busy="true" aria-label="Loading contacts">
        {Array.from({ length: 8 }).map((_, i) => (
          <li key={i} className="flex animate-pulse items-center gap-3 px-3 py-2.5">
            <span className="h-10 w-10 rounded-full bg-ink-200 dark:bg-ink-800" />
            <span className="flex-1 space-y-2">
              <span className="block h-3 w-1/2 rounded bg-ink-200 dark:bg-ink-800" />
              <span className="block h-2.5 w-1/3 rounded bg-ink-100 dark:bg-ink-800/60" />
            </span>
          </li>
        ))}
      </ul>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={<Users className="h-6 w-6" />}
        title="Could not load contacts"
        body={error}
        action={
          <Button variant="secondary" onClick={() => void refresh()}>
            Try again
          </Button>
        }
      />
    );
  }

  if (contacts.length === 0) {
    return (
      <EmptyState
        icon={<Users className="h-6 w-6" />}
        title="No contacts yet"
        body="Your address book is empty. Add your first contact to get started."
        action={<Button onClick={onAdd}>Add a contact</Button>}
      />
    );
  }

  if (visible.length === 0) {
    return (
      <EmptyState
        icon={<Users className="h-6 w-6" />}
        title="Nothing matches"
        body={query ? `No contacts match "${query}"${filter !== "all" ? " in this group" : ""}.` : "This group is empty."}
        action={
          <Button
            variant="secondary"
            onClick={() => {
              setQuery("");
              setFilter("all");
            }}
          >
            Clear filters
          </Button>
        }
      />
    );
  }

  // Group alphabetically when sorted by name; otherwise a flat list.
  if (sort !== "name") {
    return (
      <ul className="space-y-0.5 p-3">
        {visible.map((c) => (
          <Row key={c.id} contact={c} active={c.id === activeId} onFavourite={() => void toggleFavourite(c.id)} />
        ))}
      </ul>
    );
  }

  const sections = new Map<string, Contact[]>();
  for (const c of visible) {
    const letter = (fullName(c).charAt(0) || "#").toUpperCase();
    const key = /[A-Z]/.test(letter) ? letter : "#";
    sections.set(key, [...(sections.get(key) ?? []), c]);
  }

  return (
    <div className="p-3">
      {[...sections.entries()].map(([letter, items]) => (
        <section key={letter} aria-label={`Contacts starting with ${letter}`}>
          <h3 className="sticky top-0 z-[1] bg-white/90 px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest text-ink-400 backdrop-blur dark:bg-ink-900/90">{letter}</h3>
          <ul className="space-y-0.5">
            {items.map((c) => (
              <Row key={c.id} contact={c} active={c.id === activeId} onFavourite={() => void toggleFavourite(c.id)} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
