// ============================================================
// JobFill — Content Script
// Runs on ATS pages, detects platform, fills fields
// ============================================================

import type { UserProfile, FillResult, PlatformAdapter, DetectedField } from "../types";
import { resolveProfileValue } from "../utils/fieldMapper";
import GreenhouseAdapter from "../adapters/greenhouse";
import LeverAdapter from "../adapters/lever";

// ── Adapter registry ────────────────────────────────────────
const adapters: PlatformAdapter[] = [
  GreenhouseAdapter,
  LeverAdapter,
  // Add more adapters here: WorkdayAdapter, AshbyAdapter, etc.
];

function detectPlatform(): PlatformAdapter | null {
  const url = window.location.href;
  return adapters.find((a) => a.matchUrl(url)) || null;
}

// ── Fill logic ──────────────────────────────────────────────
async function fillApplication(profile: UserProfile): Promise<FillResult> {
  const adapter = detectPlatform();
  const result: FillResult = {
    totalFields: 0,
    filledFields: 0,
    skippedFields: 0,
    errors: [],
  };

  if (!adapter) {
    console.warn("[JobFill] No adapter found for this page.");
    return result;
  }

  console.log(`[JobFill] Using adapter: ${adapter.name}`);
  const fields: DetectedField[] = adapter.detectFields();
  result.totalFields = fields.length;

  for (const field of fields) {
    if (!field.profileKey) {
      result.skippedFields++;
      continue;
    }

    try {
      // Handle file uploads separately
      if (field.inputType === "file") {
        if (field.profileKey === "resume" && adapter.uploadResume) {
          const ok = await adapter.uploadResume(field, profile);
          ok ? result.filledFields++ : result.skippedFields++;
        } else if (field.profileKey === "coverLetter" && profile.coverLetter) {
          result.skippedFields++;
        }
        continue;
      }

      // Resolve the value from the profile
      const value = resolveProfileValue(profile, field.profileKey);

      if (value === undefined || value === null || value === "") {
        result.skippedFields++;
        continue;
      }

      // Convert booleans to "Yes"/"No" strings for form fields
      const stringValue = typeof value === "boolean" ? (value ? "Yes" : "No") : String(value);

      const ok = adapter.fillField(field, stringValue, profile);
      if (ok) {
        result.filledFields++;
        console.log(`[JobFill] Filled: ${field.profileKey}`);
      } else {
        result.skippedFields++;
        console.warn(`[JobFill] Could not fill: ${field.profileKey}`);
      }
    } catch (err: any) {
      result.errors.push({ field: field.profileKey, error: err.message });
      console.error(`[JobFill] Error filling ${field.profileKey}:`, err);
    }
  }

  return result;
}

// ── Floating action button ──────────────────────────────────
function injectFAB() {
  if (document.getElementById("jobfill-fab")) return;

  const fab = document.createElement("button");
  fab.id = "jobfill-fab";
  fab.title = "JobFill — Autofill Application";
  fab.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
      <line x1="12" y1="18" x2="12" y2="12"/>
      <line x1="9" y1="15" x2="15" y2="15"/>
    </svg>
    <span>Fill</span>
  `;

  fab.addEventListener("click", async () => {
    fab.classList.add("jobfill-loading");
    fab.querySelector("span")!.textContent = "Filling...";

    try {
      // Get profile from storage
      const data = await chrome.storage.local.get("profile");
      const profile: UserProfile | null = data.profile || null;

      if (!profile) {
        showToast("No profile saved yet. Click the extension icon to set up your profile.", "warning");
        return;
      }

      const result = await fillApplication(profile);
      showToast(
        `Filled ${result.filledFields}/${result.totalFields} fields. ${result.skippedFields} skipped.`,
        result.filledFields > 0 ? "success" : "info"
      );
    } catch (err: any) {
      showToast(`Error: ${err.message}`, "error");
    } finally {
      fab.classList.remove("jobfill-loading");
      fab.querySelector("span")!.textContent = "Fill";
    }
  });

  document.body.appendChild(fab);
}

// ── Toast notifications ─────────────────────────────────────
function showToast(message: string, type: "success" | "error" | "warning" | "info" = "info") {
  const existing = document.getElementById("jobfill-toast");
  if (existing) existing.remove();

  const toast = document.createElement("div");
  toast.id = "jobfill-toast";
  toast.className = `jobfill-toast jobfill-toast--${type}`;
  toast.textContent = message;

  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("jobfill-toast--visible"));

  setTimeout(() => {
    toast.classList.remove("jobfill-toast--visible");
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// ── Message listener (from popup) ───────────────────────────
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === "FILL_APPLICATION") {
    fillApplication(msg.profile).then((result) => {
      sendResponse({ type: "FILL_RESULT", result });
    });
    return true; // async response
  }

  if (msg.type === "DETECT_PLATFORM") {
    const adapter = detectPlatform();
    sendResponse({ type: "PLATFORM_DETECTED", platform: adapter?.name || null });
    return false;
  }
});

// ── Initialize ──────────────────────────────────────────────
const platform = detectPlatform();
if (platform) {
  console.log(`[JobFill] Detected platform: ${platform.name}`);
  injectFAB();
}
