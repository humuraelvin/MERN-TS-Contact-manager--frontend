import { useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { errorMessage } from "../lib/api";
import { useContacts } from "../lib/contacts";
import { GROUPS, type Contact, type ContactInput } from "../lib/types";
import { validateContact, type FieldErrors } from "../lib/validation";
import { Button, Field, Input, Modal, Select, Textarea } from "./ui";

const EMPTY: ContactInput = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  gender: "unspecified",
  company: "",
  jobTitle: "",
  group: "Other",
  favourite: false,
  notes: "",
};

export function ContactFormModal({
  open,
  onClose,
  contact,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  contact?: Contact | null;
  onSaved?: (c: Contact) => void;
}) {
  const { create, update } = useContacts();
  const [form, setForm] = useState<ContactInput>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors<ContactInput>>({});
  const [saving, setSaving] = useState(false);
  const editing = Boolean(contact);

  useEffect(() => {
    if (open) {
      setForm(contact ? { ...EMPTY, ...contact } : EMPTY);
      setErrors({});
    }
  }, [open, contact]);

  const set = <K extends keyof ContactInput>(key: K, value: ContactInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed: ContactInput = {
      ...form,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      company: form.company.trim(),
      jobTitle: form.jobTitle.trim(),
      notes: form.notes.trim(),
    };
    const errs = validateContact(trimmed);
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setSaving(true);
    try {
      const saved = contact ? await update(contact.id, trimmed) : await create(trimmed);
      toast.success(editing ? "Contact updated" : "Contact added");
      onSaved?.(saved);
      onClose();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "Edit contact" : "New contact"}
      description={editing ? "Update the details below." : "Add someone to your address book."}
      wide
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" htmlFor="firstName" error={errors.firstName}>
            <Input id="firstName" value={form.firstName} onChange={(e) => set("firstName", e.target.value)} error={!!errors.firstName} autoComplete="off" placeholder="Aline" />
          </Field>
          <Field label="Last name" htmlFor="lastName" error={errors.lastName}>
            <Input id="lastName" value={form.lastName} onChange={(e) => set("lastName", e.target.value)} error={!!errors.lastName} autoComplete="off" placeholder="Uwase" />
          </Field>
          <Field label="Email" htmlFor="email" error={errors.email}>
            <Input id="email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} error={!!errors.email} placeholder="aline@example.com" />
          </Field>
          <Field label="Phone" htmlFor="phone" error={errors.phone}>
            <Input id="phone" type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} error={!!errors.phone} placeholder="+250 788 000 000" />
          </Field>
          <Field label="Company" htmlFor="company">
            <Input id="company" value={form.company} onChange={(e) => set("company", e.target.value)} placeholder="Kigali Tech Hub" />
          </Field>
          <Field label="Job title" htmlFor="jobTitle">
            <Input id="jobTitle" value={form.jobTitle} onChange={(e) => set("jobTitle", e.target.value)} placeholder="Product Manager" />
          </Field>
          <Field label="Group" htmlFor="group">
            <Select id="group" value={form.group} onChange={(e) => set("group", e.target.value as ContactInput["group"])}>
              {GROUPS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Gender" htmlFor="gender">
            <Select id="gender" value={form.gender} onChange={(e) => set("gender", e.target.value as ContactInput["gender"])}>
              <option value="unspecified">Prefer not to say</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="other">Other</option>
            </Select>
          </Field>
        </div>
        <Field label="Notes" htmlFor="notes" error={errors.notes} hint={`${form.notes.length}/500`}>
          <Textarea id="notes" value={form.notes} onChange={(e) => set("notes", e.target.value)} error={!!errors.notes} placeholder="Anything worth remembering" />
        </Field>
        <label className="flex cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" className="focus-ring h-4 w-4 rounded border-ink-300 text-brand-600 accent-brand-600" checked={form.favourite} onChange={(e) => set("favourite", e.target.checked)} />
          Mark as favourite
        </label>
        <div className="flex justify-end gap-2 border-t border-ink-100 pt-4 dark:border-ink-800">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {editing ? "Save changes" : "Add contact"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
