# Contacts Manager

A fast, keyboard-friendly address book built with React, TypeScript, Vite and Tailwind CSS. Sign in, organise contacts into groups, pin favourites, search and sort instantly, and (as an admin) manage users and roles.

## Live demo

**https://contacts-manager-virid.vercel.app**

The hosted demo runs in **demo mode**: a typed, client-side data layer backed by `localStorage` stands in for the Express/MongoDB backend, so everything works in the browser without a server. Use **Continue as demo user** / **Continue as demo admin**, or sign in with any email and password. The "Reset demo data" button in the sidebar restores the sample contacts.

Keyboard shortcuts: `/` focuses search, `N` opens the new-contact dialog, `Esc` closes dialogs.

### Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
```

### Using the real backend

The API client in `src/lib/http-api.ts` targets the companion repo
[MERN-TS-Contact-manager--backend](https://github.com/humuraelvin/MERN-TS-Contact-manager--backend).
Copy `.env.example` to `.env` and set:

```
VITE_DEMO_MODE=false
VITE_API_URL=http://localhost:5050
```

## Features

- Register / login (JWT-style sessions) with a demo login that needs no server
- Contacts CRUD with validation, favourites, groups (Family, Friends, Work, Clients, Other), notes
- Instant search across name, email, phone, company and notes; sort by name, recency or company
- Role-based access: admins see every user's contacts and can promote, demote or remove users
- Light and dark themes, responsive layout (list + detail panel on desktop, stacked on mobile)
- Accessible dialogs (focus trap, `Esc` to close), keyboard shortcuts, empty and loading states

## Project structure

```
src/
  lib/        types, config, API contract, demo (localStorage) + HTTP implementations, auth/contacts/theme contexts
  components/ Avatar, Sidebar, Topbar, ContactList, ContactDetail, ContactForm, UI primitives
  pages/      AuthPage (login/register), ContactsPage (app shell), AdminPage (users & roles)
```

## Stack

React 18 · TypeScript · Vite 5 · Tailwind CSS 3 · react-router 6 · lucide-react · axios · react-hot-toast
