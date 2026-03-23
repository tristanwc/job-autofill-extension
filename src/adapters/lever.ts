// ============================================================
// JobFill — Lever Platform Adapter
// Handles forms on jobs.lever.co
// ============================================================

import type { PlatformAdapter, DetectedField, UserProfile } from "../types";
import { gatherFieldSignals, matchField } from "../utils/fieldMapper";
import { setInputValue, setSelectValue, setRadioValue, setCheckbox, uploadFile } from "../utils/domFiller";

const LeverAdapter: PlatformAdapter = {
  name: "Lever",

  matchUrl(url: string): boolean {
    return /jobs\.lever\.co/i.test(url);
  },

  detectFields(): DetectedField[] {
    const fields: DetectedField[] = [];

    // Lever uses a form within .application-form or .posting-page
    const container =
      document.querySelector(".application-form") ||
      document.querySelector(".posting-page") ||
      document.body;

    // Lever has custom components; look for both standard and custom inputs
    const selectors = [
      'input:not([type="hidden"]):not([type="submit"])',
      "textarea",
      "select",
      // Lever uses .application-question blocks with inputs inside
      ".application-question input",
      ".application-question select",
      ".application-question textarea",
    ].join(", ");

    const seen = new Set<HTMLElement>();
    container.querySelectorAll<HTMLElement>(selectors).forEach((el) => {
      if (seen.has(el)) return;
      seen.add(el);

      // Lever wraps each question in a container with a <label> or <div class="application-label">
      const questionBlock = el.closest(".application-question");
      let extraSignal = "";
      if (questionBlock) {
        const labelEl =
          questionBlock.querySelector(".application-label") ||
          questionBlock.querySelector("label");
        if (labelEl) extraSignal = labelEl.textContent?.trim() || "";
      }

      const signalText = [gatherFieldSignals(el), extraSignal.toLowerCase()].join(" ");
      const profileKey = matchField(signalText);

      const inputType = (() => {
        if (el.tagName === "SELECT") return "select" as const;
        if (el.tagName === "TEXTAREA") return "textarea" as const;
        const t = (el as HTMLInputElement).type?.toLowerCase();
        if (["text", "email", "tel", "number", "date", "file", "radio", "checkbox"].includes(t)) {
          return t as DetectedField["inputType"];
        }
        return "text" as const;
      })();

      fields.push({
        element: el,
        inputType,
        label: signalText,
        name: (el as HTMLInputElement).name || "",
        id: el.id || "",
        placeholder: (el as HTMLInputElement).placeholder || "",
        ariaLabel: el.getAttribute("aria-label") || "",
        profileKey,
      });
    });

    return fields;
  },

  fillField(field: DetectedField, value: string, _profile: UserProfile): boolean {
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

export default LeverAdapter;
