// ============================================================
// JobFill — DOM Filler
// Sets values on form fields in a framework-safe way
// ============================================================

/**
 * Set a text/email/tel/number input value in a way that React,
 * Angular, and Vue all recognize.
 *
 * React tracks the internal value via its own setter, so we need
 * to use the native HTMLInputElement prototype setter, then dispatch
 * the correct events.
 */
export function setInputValue(el: HTMLInputElement | HTMLTextAreaElement, value: string): boolean {
  try {
    // Use the native setter to bypass React's synthetic wrapper
    const nativeSetter =
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set ||
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set;

    if (nativeSetter) {
      nativeSetter.call(el, value);
    } else {
      el.value = value;
    }

    // Dispatch events in the order React expects
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.dispatchEvent(new Event("blur", { bubbles: true }));

    return true;
  } catch (err) {
    console.error("[JobFill] Failed to set input value:", err);
    return false;
  }
}

/**
 * Select an option in a <select> dropdown by matching option text or value.
 */
export function setSelectValue(el: HTMLSelectElement, targetValue: string): boolean {
  try {
    const normalTarget = targetValue.toLowerCase().trim();

    // Try exact value match first
    for (const opt of Array.from(el.options)) {
      if (opt.value.toLowerCase().trim() === normalTarget) {
        el.value = opt.value;
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      }
    }

    // Try text content match (fuzzy)
    for (const opt of Array.from(el.options)) {
      const optText = opt.textContent?.toLowerCase().trim() || "";
      if (optText.includes(normalTarget) || normalTarget.includes(optText)) {
        el.value = opt.value;
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      }
    }

    // Try boolean-like matching: "yes"/"true"/"no"/"false"
    const boolMap: Record<string, string[]> = {
      yes: ["yes", "true", "1"],
      no: ["no", "false", "0"],
    };
    for (const [canonical, aliases] of Object.entries(boolMap)) {
      if (aliases.includes(normalTarget)) {
        for (const opt of Array.from(el.options)) {
          const optText = opt.textContent?.toLowerCase().trim() || "";
          if (aliases.some((a) => optText.includes(a))) {
            el.value = opt.value;
            el.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
          }
        }
      }
    }

    return false;
  } catch (err) {
    console.error("[JobFill] Failed to set select value:", err);
    return false;
  }
}

/**
 * Click the matching radio button in a group.
 */
export function setRadioValue(radios: HTMLInputElement[], targetValue: string): boolean {
  try {
    const normalTarget = targetValue.toLowerCase().trim();

    for (const radio of radios) {
      const label = radio.closest("label")?.textContent?.toLowerCase().trim() || "";
      const labelFor = document.querySelector(`label[for="${CSS.escape(radio.id)}"]`);
      const labelText = labelFor?.textContent?.toLowerCase().trim() || "";
      const val = radio.value.toLowerCase().trim();

      if (val === normalTarget || label.includes(normalTarget) || labelText.includes(normalTarget)) {
        radio.checked = true;
        radio.click();
        radio.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      }
    }

    return false;
  } catch (err) {
    console.error("[JobFill] Failed to set radio value:", err);
    return false;
  }
}

/**
 * Check or uncheck a checkbox.
 */
export function setCheckbox(el: HTMLInputElement, checked: boolean): boolean {
  try {
    if (el.checked !== checked) {
      el.click();
    }
    return true;
  } catch (err) {
    console.error("[JobFill] Failed to set checkbox:", err);
    return false;
  }
}

/**
 * Programmatically upload a file to a file input.
 * Uses the DataTransfer API to construct a FileList.
 */
export async function uploadFile(
  el: HTMLInputElement,
  fileName: string,
  mimeType: string,
  base64Data: string
): Promise<boolean> {
  try {
    // Decode base64 → binary → Blob → File
    const binary = atob(base64Data);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mimeType });
    const file = new File([blob], fileName, { type: mimeType });

    // Use DataTransfer to build a FileList
    const dt = new DataTransfer();
    dt.items.add(file);
    el.files = dt.files;

    // Fire events
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.dispatchEvent(new Event("input", { bubbles: true }));

    return true;
  } catch (err) {
    console.error("[JobFill] Failed to upload file:", err);
    return false;
  }
}
