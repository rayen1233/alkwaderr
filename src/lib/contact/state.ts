// État du formulaire de contact, partagé entre le serveur et le navigateur.

export type ContactKind = "contact" | "employer_request";

export type ContactField = "fullName" | "email" | "phone" | "company" | "country" | "message";

export type ContactErrorCode = "required" | "email" | "phone" | "tooLong";

export type ContactState =
  | { status: "idle" }
  | { status: "success" }
  | {
      status: "error";
      error: "form" | "notConfigured" | "server";
      attempt: number;
      fields: Partial<Record<ContactField, ContactErrorCode>>;
      values: Partial<Record<ContactField, string>>;
    };
