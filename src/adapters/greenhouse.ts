// ============================================================
// JobFill — Greenhouse Platform Adapter
// Handles forms on boards.greenhouse.io and jobs.greenhouse.io
// ============================================================

import type { PlatformAdapter, DetectedField, UserProfile } from "../types";
import { gatherFieldSignals, matchField, resolveProfileValue } from "../utils/fieldMapper";
import { setInputValue, setSelectValue, setRadioValue, setCheckbox, uploadFile } from "../utils/domFiller";

const GreenhouseAdapter: PlatformAdapter = {
  name: "Greenhouse",

  matchUrl(url: string): boolean {
    return /greenhouse\.io/i.test(url);
  },

  detectFields(): DetectedField[] {
    const fields: DetectedField[] = [];

    // Greenhouse uses standard form elements within #application_form or #main
    const container =
      document.getElementById("application_form") ||
      document.getElementById("main") ||
      document.body;

    const inputs = container.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
      'input:not([type="hidden"]):not([type="submit"]):not([type="button"]), textarea, select'
    );

    inputs.forEach((el) => {
      const signalText = gatherFieldSignals(el as HTMLElement);
      const profileKey = matchField(signalText);

      const inputType = (() => {
        if (el.tagName === "SELECT") return "select";
        if (el.tagName === "TEXTAREA") return "textarea";
        const t = (el as HTMLInputElement).type?.toLowerCase();
        if (["text", "email", "tel", "number", "date", "file", "radio", "checkbox"].includes(t)) {
          return t as DetectedField["inputType"];
        }
        return "text";
      })();

      fields.push({
        element: el as HTMLElement,
        inputType,
        label: signalText,
        name: el.name || "",
        id: el.id || "",
        placeholder: (el as HTMLInputElement).placeholder || "",
        ariaLabel: el.getAttribute("aria-label") || "",
        profileKey,
      });
    });

    return fields;
  },

  fillField(field: DetectedField, value: string, profile: UserProfile): boolean {
    const el = field.element;

    switch (field.inputType) {
      case "text":
      case "email":
      case "tel":
      case "number":
      case "date":
      case "textarea":
        return setInputValue(el as HTMLInputElement, value);

      case "select":
        return setSelectValue(el as HTMLSelectElement, value);

      case "radio": {
        // Find all radios in the same group
        const name = (el as HTMLInputElement).name;
        if (!name) return false;
        const radios = Array.from(
          document.querySelectorAll<HTMLInputElement>(`input[type="radio"][name="${CSS.escape(name)}"]`)
        );
        return setRadioValue(radios, value);
      }

      case "checkbox": {
        const shouldCheck = ["yes", "true", "1"].includes(value.toLowerCase());
        return setCheckbox(el as HTMLInputElement, shouldCheck);
      }

      default:
        return false;
    }
  },

  async uploadResume(field: DetectedField, profile: UserProfile): Promise<boolean> {
    if (!profile.resume) return false;
    return uploadFile(
      field.element as HTMLInputElement,
      profile.resume.fileName,
      profile.resume.mimeType,
      profile.resume.base64
    );
  },
};

export default GreenhouseAdapter;
