import { useCallback, useEffect, useRef, useState } from "react";
import { Outlet, useParams } from "react-router-dom";
import { ContactDetail } from "../components/ContactDetail";
import { ContactFormModal } from "../components/ContactForm";
import { ContactList } from "../components/ContactList";
import { Sidebar } from "../components/Sidebar";
import { Topbar } from "../components/Topbar";
import { useContacts } from "../lib/contacts";
import type { Contact } from "../lib/types";

/** Application shell: sidebar + topbar + routed content. */
export function AppShell() {
  const [menu, setMenu] = useState(false);
  const [form, setForm] = useState<{ open: boolean; contact: Contact | null }>({ open: false, contact: null });
  const searchRef = useRef<HTMLInputElement>(null);

  const openCreate = useCallback(() => setForm({ open: true, contact: null }), []);
  const openEdit = useCallback((contact: Contact) => setForm({ open: true, contact }), []);
  const close = useCallback(() => setForm((f) => ({ ...f, open: false })), []);

  // Keyboard shortcuts: "/" focuses search, "n" opens the new-contact dialog.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable);
      if (typing || form.open || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "/") {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        openCreate();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [form.open, openCreate]);

  return (
    <div className="flex h-full">
      <Sidebar open={menu} onClose={() => setMenu(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenu={() => setMenu(true)} onAdd={openCreate} searchRef={searchRef} />
        <main className="min-h-0 flex-1">
          <Outlet context={{ openCreate, openEdit }} />
        </main>
      </div>
      <ContactFormModal open={form.open} contact={form.contact} onClose={close} />
    </div>
  );
}

export function ContactsPage({ openCreate, openEdit }: { openCreate: () => void; openEdit: (c: Contact) => void }) {
  const { id } = useParams();
  const { contacts, loading } = useContacts();
  const selected = id ? contacts.find((c) => c.id === id) : null;

  return (
    <div className="flex h-full">
      <section
        aria-label="Contact list"
        className={`w-full shrink-0 overflow-y-auto border-r border-ink-200/70 bg-white dark:border-ink-800 dark:bg-ink-900 md:w-80 xl:w-96 ${id ? "hidden md:block" : ""}`}
      >
        <ContactList activeId={id} onAdd={openCreate} />
      </section>
      <section aria-label="Contact details" className={`min-w-0 flex-1 overflow-y-auto ${id ? "" : "hidden md:block"}`}>
        {loading && contacts.length === 0 ? null : <ContactDetail contact={selected} onEdit={openEdit} />}
      </section>
    </div>
  );
}
