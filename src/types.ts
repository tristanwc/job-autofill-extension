// ============================================================
// JobFill — Core Types
// ============================================================

export interface UserProfile {
  // Personal
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  linkedinUrl: string;
  portfolioUrl: string;
  githubUrl: string;

  // Address
  address: {
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };

  // Work Authorization
  workAuth: {
    authorized: boolean;        // Are you authorized to work in this country?
    requireSponsorship: boolean; // Will you now or in the future require sponsorship?
    visaType: string;           // e.g. "US Citizen", "H1B", "Green Card", "OPT"
  };

  // EEO / Voluntary Self-Identification
  eeo: {
    gender: "male" | "female" | "non-binary" | "decline" | "";
    race: string;               // e.g. "White", "Asian", "Hispanic or Latino", "Decline"
    veteranStatus: "veteran" | "not-veteran" | "decline" | "";
    disabilityStatus: "yes" | "no" | "decline" | "";
  };

  // Resume
  resume: {
    fileName: string;
    mimeType: string;
    base64: string;             // base64-encoded file content
  } | null;

  // Cover letter (optional)
  coverLetter: {
    fileName: string;
    mimeType: string;
    base64: string;
  } | null;

  // Salary & availability
  salaryExpectation: string;
  startDate: string;
  yearsOfExperience: string;

  // Custom fields — user-defined key/value pairs for niche questions
  customFields: Record<string, string>;
}

/** Describes a detected form field on the page */
export interface DetectedField {
  element: HTMLElement;
  inputType: "text" | "email" | "tel" | "select" | "radio" | "checkbox" | "file" | "textarea" | "number" | "date";
  label: string;
  name: string;
  id: string;
  placeholder: string;
  ariaLabel: string;
  profileKey: string | null; // matched key in UserProfile, null if unmatched
}

/** Result of an autofill attempt */
export interface FillResult {
  totalFields: number;
  filledFields: number;
  skippedFields: number;
  errors: { field: string; error: string }[];
}

/** Platform adapter interface — one per ATS */
export interface PlatformAdapter {
  name: string;
  matchUrl: (url: string) => boolean;
  detectFields: () => DetectedField[];
  fillField: (field: DetectedField, value: string, profile: UserProfile) => boolean;
  uploadResume?: (field: DetectedField, profile: UserProfile) => Promise<boolean>;
}

/** Message types between popup ↔ content script ↔ background */
export type Message =
  | { type: "FILL_APPLICATION"; profile: UserProfile }
  | { type: "FILL_RESULT"; result: FillResult }
  | { type: "GET_PROFILE" }
  | { type: "SAVE_PROFILE"; profile: UserProfile }
  | { type: "DETECT_PLATFORM" }
  | { type: "PLATFORM_DETECTED"; platform: string | null };
