import { BookUser, Briefcase, Heart, Layers, ShieldCheck, Star, Users, UsersRound, X } from "lucide-react";
import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { useContacts, type GroupFilter } from "../lib/contacts";
import { APP_NAME } from "../lib/config";
import { GROUPS, type Group } from "../lib/types";
import { DemoNote } from "./DemoBanner";

const GROUP_ICONS: Record<Group, ReactNode> = {
  Family: <Heart className="h-4 w-4" />,
  Friends: <UsersRound className="h-4 w-4" />,
  Work: <Briefcase className="h-4 w-4" />,
  Clients: <Layers className="h-4 w-4" />,
  Other: <Users className="h-4 w-4" />,
};

function NavItem({ active, onClick, icon, label, count }: { active: boolean; onClick: () => void; icon: ReactNode; label: string; count?: number }) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        aria-current={active ? "true" : undefined}
        className={`focus-ring flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
          active ? "bg-brand-600 text-white shadow-sm" : "text-ink-700 hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-ink-800"
        }`}
      >
        <span className={active ? "text-white" : "text-ink-400"}>{icon}</span>
        <span className="flex-1 text-left">{label}</span>
        {count !== undefined && <span className={`text-xs tabular-nums ${active ? "text-white/80" : "text-ink-400"}`}>{count}</span>}
      </button>
    </li>
  );
}

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { filter, setFilter, counts } = useContacts();
  const { user } = useAuth();
  const { pathname } = useLocation();
  const onAdmin = pathname.startsWith("/admin");

  const choose = (f: GroupFilter) => {
    setFilter(f);
    onClose();
  };

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 pb-2 pt-4">
        <Link to="/" className="focus-ring flex items-center gap-2.5 rounded-lg" onClick={onClose}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <BookUser className="h-5 w-5" />
          </span>
          <span className="text-base font-bold tracking-tight">{APP_NAME}</span>
        </Link>
        <button type="button" onClick={onClose} className="focus-ring rounded-md p-1.5 text-ink-500 lg:hidden" aria-label="Close menu">
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3" aria-label="Contact groups">
        <ul className="space-y-0.5">
          <NavItem active={!onAdmin && filter === "all"} onClick={() => choose("all")} icon={<Users className="h-4 w-4" />} label="All contacts" count={counts.all} />
          <NavItem active={!onAdmin && filter === "favourites"} onClick={() => choose("favourites")} icon={<Star className="h-4 w-4" />} label="Favourites" count={counts.favourites} />
        </ul>
        <p className="mb-1 mt-5 px-3 text-[11px] font-bold uppercase tracking-widest text-ink-400">Groups</p>
        <ul className="space-y-0.5">
          {GROUPS.map((g) => (
            <NavItem key={g} active={!onAdmin && filter === g} onClick={() => choose(g)} icon={GROUP_ICONS[g]} label={g} count={counts[g]} />
          ))}
        </ul>
        {user?.role === "admin" && (
          <>
            <p className="mb-1 mt-5 px-3 text-[11px] font-bold uppercase tracking-widest text-ink-400">Administration</p>
            <ul>
              <li>
                <Link
                  to="/admin"
                  onClick={onClose}
                  aria-current={onAdmin ? "page" : undefined}
                  className={`focus-ring flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    onAdmin ? "bg-brand-600 text-white shadow-sm" : "text-ink-700 hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-ink-800"
                  }`}
                >
                  <ShieldCheck className={`h-4 w-4 ${onAdmin ? "text-white" : "text-ink-400"}`} />
                  Users & roles
                </Link>
              </li>
            </ul>
          </>
        )}
      </nav>

      <div className="border-t border-ink-100 p-3 dark:border-ink-800">
        <DemoNote />
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-ink-200/70 bg-white lg:block dark:border-ink-800 dark:bg-ink-900">{content}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 animate-fade bg-ink-950/50" onClick={onClose} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] animate-rise bg-white shadow-pop dark:bg-ink-900">{content}</aside>
        </div>
      )}
    </>
  );
}
