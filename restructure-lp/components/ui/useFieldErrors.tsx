"use client";

import { useId, useState, type FormEvent } from "react";

type Field = HTMLInputElement | HTMLSelectElement;

/** `data-error` of every email field: the browser's own wording runs to two sentences. */
export const EMAIL_ERROR = "Enter a valid email address.";

/** What the page says under a field the browser refused. */
function messageFor(field: Field) {
  if (field.validity.valueMissing) return `${field.labels?.[0]?.textContent ?? "This field"} is required.`;
  // A field with a format rule brings its own wording in `data-error`.
  return field.dataset.error || field.validationMessage;
}

/**
 * An error message under each field the browser refuses on submit.
 *
 * The rules do not change. They are the fields' own attributes (`required`,
 * `type`, `pattern`, `min`), the browser checks them, and a form with an
 * invalid field is not submitted, as before. What changes is where the visitor
 * reads the reason: the browser's own bubble shows one field at a time, goes
 * after a few seconds, and is not in the page for a screen reader to find
 * again. So the bubble is cancelled and the reason is drawn under the field.
 *
 * Spread `formProps` on the <form>, give each field a `name`, and put a
 * <FieldError id={errorId(name)} message={errors[name]} /> under it. An error
 * goes when its field changes.
 *
 * The field points at its message with aria-describedby, so a screen reader
 * reads the reason again each time the field takes focus, not only once when
 * the alert appears (a11y audit C1). A FieldError with no `id` still shows,
 * but the field then points at nothing.
 */
export function useFieldErrors() {
  /** By the field's `name`. */
  const [errors, setErrors] = useState<Record<string, string>>({});
  // useId keeps the ids unique when two forms with the same field names are
  // on one page (the callback bar and the popup).
  const formId = useId();
  const errorId = (name: string) => `${formId}-${name}-error`;

  const formProps = {
    // For the one submit that React does not handle: a visitor who sends the
    // form before the scripts start. The fields have names now, and a form
    // with no method is a GET, so the browser would put the name, the phone
    // number and the email in the page's URL, where the analytics tags and
    // the server logs read them. As a POST they stay out of every URL. No
    // lead is sent in that case, with or without this: the request to
    // /api/book is made by the script.
    method: "post" as const,
    // React's `onInvalid` bubbles to the form. The browser's event does not.
    onInvalid: (e: FormEvent<HTMLFormElement>) => {
      const field = e.target as Field;
      e.preventDefault();
      field.setAttribute("aria-invalid", "true");
      field.setAttribute("aria-describedby", errorId(field.name));
      setErrors((prev) => ({ ...prev, [field.name]: messageFor(field) }));
      // With its bubble cancelled the browser no longer moves to the first
      // field at fault, so that is done here.
      if (field === e.currentTarget.querySelector(":invalid")) field.focus();
    },
    onChange: (e: FormEvent<HTMLFormElement>) => {
      const field = e.target as Field;
      field.removeAttribute("aria-invalid");
      field.removeAttribute("aria-describedby");
      setErrors((prev) => (prev[field.name] ? { ...prev, [field.name]: "" } : prev));
    },
  };

  return { errors, formProps, errorId };
}

/**
 * The message under a field. `float` is for the one-row callback bars: there
 * the message hangs below its field without taking height, so the row of
 * fields and the button beside them stay on one line. It fits the gap under
 * the row.
 */
export function FieldError({ id, message, float = false }: { id?: string; message?: string; float?: boolean }) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className={`font-sans font-semibold text-[#b0433a] ${
        float ? "absolute left-0 top-full mt-px whitespace-nowrap text-[12.5px] leading-[1.2]" : "mt-1 text-[13px]"
      }`}
    >
      {message}
    </p>
  );
}
