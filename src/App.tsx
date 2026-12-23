import { Toaster } from "react-hot-toast";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useOutletContext } from "react-router-dom";
import { Spinner } from "./components/ui";
import { AuthProvider, useAuth } from "./lib/auth";
import { ContactsProvider } from "./lib/contacts";
import { ThemeProvider } from "./lib/theme";
import type { Contact } from "./lib/types";
import { AdminPage } from "./pages/AdminPage";
import { AuthPage } from "./pages/AuthPage";
import { AppShell, ContactsPage } from "./pages/ContactsPage";

type ShellContext = { openCreate: () => void; openEdit: (c: Contact) => void };

function ContactsRoute() {
  const ctx = useOutletContext<ShellContext>();
  return <ContactsPage {...ctx} />;
}

function Protected({ admin = false }: { admin?: boolean }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Spinner label="Opening your address book" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (admin && user.role !== "admin") return <Navigate to="/" replace />;
  return (
    <ContactsProvider>
      <AppShell />
    </ContactsProvider>
  );
}

function AdminGuard() {
  const { user } = useAuth();
  if (user?.role !== "admin") return <Navigate to="/" replace />;
  return <AdminPage />;
}

function Logout() {
  const { logout } = useAuth();
  logout();
  return <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/register" element={<AuthPage mode="register" />} />
            <Route path="/logout" element={<Logout />} />
            <Route element={<Protected />}>
              <Route path="/" element={<ContactsRoute />} />
              <Route path="/contacts/:id" element={<ContactsRoute />} />
              <Route path="/admin" element={<AdminGuard />} />
              {/* legacy routes from the original app */}
              <Route path="/createContact" element={<Navigate to="/" replace />} />
              <Route path="/editContact/:id" element={<LegacyEdit />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
        <Toaster
          position="bottom-right"
          toastOptions={{
            className: "!rounded-xl !bg-ink-900 !text-white !text-sm dark:!bg-white dark:!text-ink-900",
          }}
        />
      </AuthProvider>
    </ThemeProvider>
  );
}

function LegacyEdit() {
  const location = useLocation();
  const id = location.pathname.split("/").pop();
  return <Navigate to={id ? `/contacts/${id}` : "/"} replace />;
}
