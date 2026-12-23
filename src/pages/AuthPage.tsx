import { BookUser, Check, ShieldCheck, Sparkles, Star, Users } from "lucide-react";
import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Avatar } from "../components/Avatar";
import { Button, Field, Input } from "../components/ui";
import { errorMessage } from "../lib/api";
import { useAuth } from "../lib/auth";
import { APP_NAME, DEMO_MODE } from "../lib/config";
import { validateEmail } from "../lib/validation";

type Mode = "login" | "register";

const PREVIEW = [
  { firstName: "Aline", lastName: "Uwase", email: "aline.uwase@gmail.com", role: "Family", fav: true },
  { firstName: "Patrick", lastName: "Habimana", email: "patrick.h@kigalitech.rw", role: "Product Manager · Kigali Tech Hub", fav: true },
  { firstName: "Diane", lastName: "Umutoni", email: "diane.umutoni@irembo.rw", role: "UX Designer · Irembo", fav: false },
];

function HeroCards() {
  return (
    <ul className="flex max-w-md flex-col gap-2" aria-hidden>
      {PREVIEW.map((p, i) => (
        <li
          key={p.email}
          className="flex items-center gap-3 rounded-xl bg-white/10 px-3 py-2.5 ring-1 ring-white/15 backdrop-blur"
          style={{ marginLeft: i * 18, opacity: 1 - i * 0.18 }}
        >
          <Avatar person={p} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{p.firstName} {p.lastName}</p>
            <p className="truncate text-xs text-brand-100/80">{p.role}</p>
          </div>
          {p.fav && <Star className="h-4 w-4 text-amber-300" fill="currentColor" />}
        </li>
      ))}
    </ul>
  );
}

export function AuthPage({ mode }: { mode: Mode }) {
  const { user, loading, login, register, continueAsDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/";

  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "" });
  const [errors, setErrors] = useState<Partial<typeof form>>({});
  const [busy, setBusy] = useState<"form" | "demo" | "admin" | null>(null);

  if (!loading && user) return <Navigate to={from} replace />;

  const set = (k: keyof typeof form, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Partial<typeof form> = {};
    if (mode === "register" && !form.firstName.trim()) errs.firstName = "Required";
    if (!validateEmail(form.email)) errs.email = "Enter a valid email";
    if (form.password.length < 4) errs.password = "At least 4 characters";
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setBusy("form");
    try {
      if (mode === "register") {
        await register(form);
        toast.success("Welcome aboard");
      } else {
        await login({ email: form.email, password: form.password });
        toast.success("Signed in");
      }
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const demo = async (role: "user" | "admin") => {
    setBusy(role === "admin" ? "admin" : "demo");
    try {
      await continueAsDemo(role);
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="grid min-h-full lg:grid-cols-[1.1fr_1fr]">
      {/* Hero */}
      <section className="relative hidden overflow-hidden bg-brand-700 text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-500/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-brand-900/60 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
            <BookUser className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-tight">{APP_NAME}</span>
        </div>
        <div className="relative max-w-lg">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight xl:text-5xl">
            Every person you know, one tidy place.
          </h1>
          <p className="mt-4 text-base text-brand-100/90">
            A fast, keyboard-friendly address book with groups, favourites, instant search and role-based access for teams.
          </p>
          <ul className="mt-8 grid gap-3 text-sm text-brand-50">
            {[
              [<Users key="u" className="h-4 w-4" />, "Organise contacts into Family, Friends, Work and Clients"],
              [<Star key="s" className="h-4 w-4" />, "Pin favourites and find anyone with one keystroke"],
              [<ShieldCheck key="r" className="h-4 w-4" />, "Admins manage users and see every address book"],
            ].map(([icon, text], i) => (
              <li key={i} className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/15">{icon}</span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative">
          <HeroCards />
          <p className="mt-8 text-xs text-brand-200/80">React · TypeScript · Vite · Tailwind. Backend: Express + MongoDB.</p>
        </div>
      </section>

      {/* Form */}
      <section className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-sm animate-rise">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
              <BookUser className="h-5 w-5" />
            </span>
            <span className="text-base font-bold tracking-tight">{APP_NAME}</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">{mode === "login" ? "Welcome back" : "Create your account"}</h2>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
            {mode === "login" ? "Sign in to open your address book." : "It only takes a moment."}
          </p>

          {DEMO_MODE && (
            <div className="mt-6 space-y-2">
              <Button className="w-full" variant="secondary" loading={busy === "demo"} onClick={() => void demo("user")}>
                <Sparkles className="h-4 w-4 text-brand-600" /> Continue as demo user
              </Button>
              <Button className="w-full" variant="secondary" loading={busy === "admin"} onClick={() => void demo("admin")}>
                <ShieldCheck className="h-4 w-4 text-brand-600" /> Continue as demo admin
              </Button>
              <div className="flex items-center gap-3 py-2 text-xs text-ink-400">
                <span className="h-px flex-1 bg-ink-200 dark:bg-ink-800" />
                or use any email and password
                <span className="h-px flex-1 bg-ink-200 dark:bg-ink-800" />
              </div>
            </div>
          )}

          <form onSubmit={submit} noValidate className="mt-2 space-y-4">
            {mode === "register" && (
              <div className="grid grid-cols-2 gap-3">
                <Field label="First name" htmlFor="firstName" error={errors.firstName}>
                  <Input id="firstName" value={form.firstName} onChange={(e) => set("firstName", e.target.value)} error={!!errors.firstName} autoComplete="given-name" />
                </Field>
                <Field label="Last name" htmlFor="lastName">
                  <Input id="lastName" value={form.lastName} onChange={(e) => set("lastName", e.target.value)} autoComplete="family-name" />
                </Field>
              </div>
            )}
            <Field label="Email" htmlFor="email" error={errors.email}>
              <Input id="email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} error={!!errors.email} autoComplete="email" placeholder="you@example.com" />
            </Field>
            <Field label="Password" htmlFor="password" error={errors.password}>
              <Input id="password" type="password" value={form.password} onChange={(e) => set("password", e.target.value)} error={!!errors.password} autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder="••••••••" />
            </Field>
            <Button type="submit" className="w-full" loading={busy === "form"}>
              {mode === "login" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-500 dark:text-ink-400">
            {mode === "login" ? (
              <>
                New here?{" "}
                <Link to="/register" className="font-semibold text-brand-700 hover:underline dark:text-brand-200">
                  Create an account
                </Link>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <Link to="/login" className="font-semibold text-brand-700 hover:underline dark:text-brand-200">
                  Sign in
                </Link>
              </>
            )}
          </p>
          {DEMO_MODE && (
            <p className="mt-6 flex items-start gap-2 rounded-lg bg-ink-100 p-3 text-xs text-ink-600 dark:bg-ink-900 dark:text-ink-300">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" />
              Demo mode: accounts and contacts are stored in your browser. No server, no sign-up emails.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
