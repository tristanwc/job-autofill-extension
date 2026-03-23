// ============================================================
// JobFill — Field Mapper
// Maps form field labels/attributes to UserProfile keys
// ============================================================

/**
 * Each rule: an array of regex patterns to match against field metadata
 * (label text, name attr, id attr, placeholder, aria-label).
 * Matched against the LOWERCASE concatenation of all those signals.
 */
const FIELD_RULES: [string, RegExp[]][] = [
  // ── Personal ──────────────────────────────────────────
  ["firstName", [
    /first[\s_-]?name/i,
    /given[\s_-]?name/i,
    /fname/i,
    /^name_first$/i,
  ]],
  ["lastName", [
    /last[\s_-]?name/i,
    /sur[\s_-]?name/i,
    /family[\s_-]?name/i,
    /lname/i,
    /^name_last$/i,
  ]],
  ["email", [
    /e[\s_-]?mail/i,
    /email[\s_-]?address/i,
  ]],
  ["phone", [
    /phone/i,
    /mobile/i,
    /tel/i,
    /cell/i,
    /contact[\s_-]?number/i,
  ]],
  ["linkedinUrl", [
    /linkedin/i,
  ]],
  ["portfolioUrl", [
    /portfolio/i,
    /personal[\s_-]?(?:website|site|url|page)/i,
  ]],
  ["githubUrl", [
    /github/i,
  ]],

  // ── Address ───────────────────────────────────────────
  ["address.street", [
    /street/i,
    /address[\s_-]?(?:line)?[\s_-]?1/i,
    /^address$/i,
  ]],
  ["address.city", [
    /city/i,
    /^town$/i,
    /municipality/i,
  ]],
  ["address.state", [
    /state/i,
    /province/i,
    /region/i,
  ]],
  ["address.zip", [
    /zip/i,
    /postal/i,
    /post[\s_-]?code/i,
  ]],
  ["address.country", [
    /country/i,
  ]],

  // ── Work Authorization ────────────────────────────────
  ["workAuth.authorized", [
    /authorized[\s_-]?to[\s_-]?work/i,
    /legally[\s_-]?authorized/i,
    /eligible[\s_-]?to[\s_-]?work/i,
    /right[\s_-]?to[\s_-]?work/i,
    /work[\s_-]?authorization/i,
  ]],
  ["workAuth.requireSponsorship", [
    /sponsor/i,
    /visa[\s_-]?sponsor/i,
    /require[\s_-]?.*sponsor/i,
    /need[\s_-]?.*sponsor/i,
    /immigration[\s_-]?sponsor/i,
  ]],

  // ── EEO / Self-Identification ─────────────────────────
  ["eeo.gender", [
    /gender/i,
    /sex(?!ual)/i,          // "sex" but not "sexual"
    /gender[\s_-]?identity/i,
  ]],
  ["eeo.race", [
    /race/i,
    /ethnicity/i,
    /racial/i,
    /ethnic/i,
  ]],
  ["eeo.veteranStatus", [
    /veteran/i,
    /military[\s_-]?service/i,
    /protected[\s_-]?veteran/i,
  ]],
  ["eeo.disabilityStatus", [
    /disability/i,
    /disabled/i,
    /handicap/i,
  ]],

  // ── Resume / Cover Letter ─────────────────────────────
  ["resume", [
    /resume/i,
    /cv[\s_-]?upload/i,
    /^cv$/i,
    /curriculum[\s_-]?vitae/i,
    /attach[\s_-]?resume/i,
  ]],
  ["coverLetter", [
    /cover[\s_-]?letter/i,
  ]],

  // ── Salary & Availability ─────────────────────────────
  ["salaryExpectation", [
    /salary/i,
    /compensation/i,
    /expected[\s_-]?pay/i,
    /desired[\s_-]?salary/i,
    /pay[\s_-]?expectation/i,
  ]],
  ["startDate", [
    /start[\s_-]?date/i,
    /available[\s_-]?(?:from|date|to[\s_-]?start)/i,
    /earliest[\s_-]?start/i,
    /when[\s_-]?can[\s_-]?you[\s_-]?start/i,
  ]],
  ["yearsOfExperience", [
    /years?[\s_-]?(?:of[\s_-]?)?experience/i,
    /experience[\s_-]?(?:in[\s_-]?)?years/i,
    /total[\s_-]?experience/i,
    /yoe/i,
  ]],
];

/**
 * Gather all text signals from a form field element.
 * Looks at: associated <label>, aria-label, placeholder, name, id,
 * preceding text node, parent fieldset legend, etc.
 */
export function gatherFieldSignals(el: HTMLElement): string {
  const signals: string[] = [];

  // Direct attributes
  const input = el as HTMLInputElement;
  if (input.name) signals.push(input.name);
  if (input.id) signals.push(input.id);
  if (input.placeholder) signals.push(input.placeholder);
  if (el.getAttribute("aria-label")) signals.push(el.getAttribute("aria-label")!);
  if (el.getAttribute("aria-labelledby")) {
    const labelledBy = document.getElementById(el.getAttribute("aria-labelledby")!);
    if (labelledBy) signals.push(labelledBy.textContent?.trim() || "");
  }

  // Associated <label>
  if (input.id) {
    const label = document.querySelector(`label[for="${CSS.escape(input.id)}"]`);
    if (label) signals.push(label.textContent?.trim() || "");
  }

  // Walk up to find wrapping <label>
  let parent = el.parentElement;
  for (let i = 0; i < 4 && parent; i++) {
    if (parent.tagName === "LABEL") {
      signals.push(parent.textContent?.trim() || "");
      break;
    }
    // Check for adjacent label-like div/span
    const prev = parent.previousElementSibling;
    if (prev && (prev.tagName === "LABEL" || prev.classList.contains("label"))) {
      signals.push(prev.textContent?.trim() || "");
    }
    parent = parent.parentElement;
  }

  // Fieldset legend
  const fieldset = el.closest("fieldset");
  if (fieldset) {
    const legend = fieldset.querySelector("legend");
    if (legend) signals.push(legend.textContent?.trim() || "");
  }

  return signals.join(" ").toLowerCase();
}

/**
 * Match a field's signals string against the rule set.
 * Returns the profileKey if matched, null otherwise.
 */
export function matchField(signalText: string): string | null {
  for (const [profileKey, patterns] of FIELD_RULES) {
    for (const pattern of patterns) {
      if (pattern.test(signalText)) {
        return profileKey;
      }
    }
  }
  return null;
}

/**
 * Resolve a dot-notated key like "address.city" against a profile object.
 */
export function resolveProfileValue(profile: Record<string, any>, key: string): any {
  return key.split(".").reduce((obj, k) => obj?.[k], profile);
}
