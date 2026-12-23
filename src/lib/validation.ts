import type { ContactInput } from "./types";

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[\d\s().-]{7,20}$/;

export const validateContact = (c: ContactInput): FieldErrors<ContactInput> => {
  const errors: FieldErrors<ContactInput> = {};
  if (!c.firstName.trim()) errors.firstName = "First name is required";
  if (c.firstName.trim().length > 40) errors.firstName = "Keep it under 40 characters";
  if (c.lastName.trim().length > 40) errors.lastName = "Keep it under 40 characters";
  if (!c.email.trim() && !c.phone.trim()) {
    errors.email = "Add an email or a phone number";
    errors.phone = "Add an email or a phone number";
  }
  if (c.email.trim() && !EMAIL.test(c.email.trim())) errors.email = "Enter a valid email address";
  if (c.phone.trim() && !PHONE.test(c.phone.trim())) errors.phone = "Enter a valid phone number";
  if (c.notes.length > 500) errors.notes = "Notes are limited to 500 characters";
  return errors;
};

export const validateEmail = (email: string) => EMAIL.test(email.trim());
