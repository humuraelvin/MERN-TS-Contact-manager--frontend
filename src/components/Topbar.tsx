import { ArrowDownAZ, LogOut, Menu, Moon, Plus, Search, ShieldCheck, Sun, UserRound, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { errorMessage } from "../lib/api";
import { useAuth } from "../lib/auth";
import { DEMO_MODE } from "../lib/config";
import { useContacts } from "../lib/contacts";
import { useTheme } from "../lib/theme";
import { fullName, type SortKey } from "../lib/types";
import { Avatar } from "./Avatar";
import { Badge, Button, Kbd, Select } from "./ui";

function useNarrow() {
  const [narrow, setNarrow] = useState(() => window.matchMedia("(max-width: 640px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const onChange = () => setNarrow(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return narrow;
}

export function Topbar({ onMenu, onAdd, searchRef }: { onMenu: () => void; onAdd: () => void; searchRef: React.RefObject<HTMLInputElement> }) {
  const { query, setQuery, sort, setSort, visible } = useContacts();
  const { user, logout, switchRole } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);
  const [switching, setSwitching] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const narrow = useNarrow();

  useEffect(() => {
    if (!menu) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  if (!user) return null;

  const toggleRole = async () => {
    setSwitching(true);
    try {
      const next = user.role === "admin" ? "user" : "admin";
      await switchRole(next);
      toast.success(next === "admin" ? "You are now an admin" : "Back to a standard user");
      if (next === "user") navigate("/");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSwitching(false);
      setMenu(false);
    }
  };

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b border-ink-200/70 bg-white px-3 dark:border-ink-800 dark:bg-ink-900 sm:px-4">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onMenu} aria-label="Open menu">
        <Menu className="h-5 w-5" />
      </Button>

      <div className="relative flex-1 sm:max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden />
        <input
          ref={searchRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={narrow ? "Search" : "Search name, email, phone, company"}
          aria-label="Search contacts"
          className="input h-10 pl-9 pr-16"
        />
        <div className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 items-center gap-1 sm:flex">
          {query ? null : (
            <>
              <Kbd>/</Kbd>
            </>
          )}
        </div>
        {query && (
          <button type="button" onClick={() => setQuery("")} className="focus-ring absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-ink-400 hover:text-ink-700" aria-label="Clear search">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="hidden items-center gap-2 md:flex">
        <span className="text-xs tabular-nums text-ink-400">{visible.length} shown</span>
        <label className="sr-only" htmlFor="sort">
          Sort by
        </label>
        <div className="relative">
          <ArrowDownAZ className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden />
          <Select id="sort" value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="h-10 w-40 pl-8">
            <option value="name">Name A–Z</option>
            <option value="recent">Recently updated</option>
            <option value="company">Company</option>
          </Select>
        </div>
      </div>

      <Button onClick={onAdd} className="ml-auto">
        <Plus className="h-4 w-4" />
        <span className="hidden sm:inline">New contact</span>
      </Button>

      <Button variant="ghost" size="icon" onClick={toggle} aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
        {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
      </Button>

      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setMenu((m) => !m)}
          aria-haspopup="menu"
          aria-expanded={menu}
          className="focus-ring flex items-center gap-2 rounded-full p-0.5 pr-2 hover:bg-ink-100 dark:hover:bg-ink-800"
        >
          <Avatar person={user} size="sm" />
          <span className="hidden text-sm font-medium md:inline">{user.firstName}</span>
          {user.role === "admin" && (
            <span className="hidden md:inline">
              <Badge tone="brand">Admin</Badge>
            </span>
          )}
        </button>
        {menu && (
          <div role="menu" className="absolute right-0 z-30 mt-2 w-64 animate-rise overflow-hidden rounded-xl border border-ink-100 bg-white p-1.5 shadow-pop dark:border-ink-800 dark:bg-ink-900">
            <div className="px-3 py-2">
              <p className="truncate text-sm font-semibold">{fullName(user) || user.email}</p>
              <p className="truncate text-xs text-ink-500">{user.email}</p>
              <p className="mt-1 text-xs text-ink-400">
                Role: <span className="font-semibold capitalize text-ink-700 dark:text-ink-200">{user.role}</span>
              </p>
            </div>
            <div className="my-1 border-t border-ink-100 dark:border-ink-800" />
            {user.role === "admin" && (
              <button role="menuitem" className="focus-ring flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-ink-100 dark:hover:bg-ink-800" onClick={() => { setMenu(false); navigate("/admin"); }}>
                <ShieldCheck className="h-4 w-4 text-ink-400" /> Users & roles
              </button>
            )}
            {DEMO_MODE && (
              <button role="menuitem" disabled={switching} className="focus-ring flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-ink-100 disabled:opacity-60 dark:hover:bg-ink-800" onClick={() => void toggleRole()}>
                <UserRound className="h-4 w-4 text-ink-400" />
                {user.role === "admin" ? "Switch to user role" : "Switch to admin role"}
              </button>
            )}
            <button role="menuitem" className="focus-ring flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10" onClick={() => { logout(); navigate("/login"); }}>
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
