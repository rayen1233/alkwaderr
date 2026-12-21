// État du formulaire de candidature, partagé entre le serveur et le navigateur.

export type ApplyField =
  | "fullName"
  | "email"
  | "phone"
  | "governorate"
  | "profession"
  | "experienceYears"
  | "qualifications"
  | "skills"
  | "cv"
  | "consent";

export type ApplyErrorCode =
  | "required"
  | "email"
  | "phone"
  | "tooLong"
  | "fileMissing"
  | "fileType"
  | "fileSize"
  | "consent";

export type ApplyFormError = "form" | "notConfigured" | "sampleJob" | "jobClosed" | "server";

export type ApplyState =
  | { status: "idle" }
  | { status: "success" }
  | {
      status: "error";
      error: ApplyFormError;
      /** Change à chaque envoi : le formulaire est recréé avec les valeurs saisies. */
      attempt: number;
      fields: Partial<Record<ApplyField, ApplyErrorCode>>;
      /** Valeurs saisies, pour remplir à nouveau le formulaire (sauf le fichier). */
      values: Partial<Record<ApplyField, string>>;
    };

export const MAX_CV_BYTES = 5 * 1024 * 1024;
