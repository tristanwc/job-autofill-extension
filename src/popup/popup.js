// ============================================================
// JobFill — Popup Script
// Profile editor UI + autofill trigger
// ============================================================

const DEFAULT_PROFILE = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  linkedinUrl: "",
  address: { street: "", city: "", state: "", zip: "", country: "United States" },
  workAuth: { authorized: true, requireSponsorship: false, visaType: "US Citizen" },
  eeo: { gender: "decline", race: "Decline", veteranStatus: "decline", disabilityStatus: "decline" },
  resume: null,
  coverLetter: null,
  startDate: "",
  yearsOfExperience: "",
  customFields: {},
};

let profile = { ...DEFAULT_PROFILE };

// ── Init ────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", async () => {
  // Load saved profile
  const data = await chrome.storage.local.get("profile");
  if (data.profile) {
    profile = { ...DEFAULT_PROFILE, ...data.profile };
  }

  render();
  detectPlatform();
});

// ── Detect current page platform ────────────────────────────
async function detectPlatform() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;

    const response = await chrome.tabs.sendMessage(tab.id, { type: "DETECT_PLATFORM" });
    const el = document.getElementById("platform-status");
    if (response?.platform) {
      el.textContent = response.platform;
      el.className = "header-status detected";
      document.getElementById("btn-fill").disabled = false;
    } else {
      el.textContent = "No ATS detected";
      el.className = "header-status unknown";
    }
  } catch {
    const el = document.getElementById("platform-status");
    if (el) {
      el.textContent = "No ATS detected";
      el.className = "header-status unknown";
    }
  }
}

// ── Fill button handler ─────────────────────────────────────
async function handleFill() {
  const btn = document.getElementById("btn-fill");
  const resultEl = document.getElementById("fill-result");
  btn.disabled = true;
  btn.textContent = "Filling...";

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const response = await chrome.tabs.sendMessage(tab.id, {
      type: "FILL_APPLICATION",
      profile,
    });

    if (response?.result) {
      const r = response.result;
      resultEl.textContent = `✓ Filled ${r.filledFields}/${r.totalFields} fields (${r.skippedFields} skipped)`;
      resultEl.className = "fill-result success";
      resultEl.style.display = "block";
    }
  } catch (err) {
    resultEl.textContent = `Error: ${err.message}`;
    resultEl.className = "fill-result error";
    resultEl.style.display = "block";
  } finally {
    btn.disabled = false;
    btn.textContent = "⚡ Autofill This Application";
  }
}

// ── Save profile ────────────────────────────────────────────
async function saveProfile() {
  // Read all form inputs
  document.querySelectorAll("[data-field]").forEach((el) => {
    const path = el.dataset.field.split(".");
    let obj = profile;
    for (let i = 0; i < path.length - 1; i++) {
      obj = obj[path[i]];
    }
    const key = path[path.length - 1];

    if (el.type === "checkbox") {
      obj[key] = el.checked;
    } else {
      obj[key] = el.value;
    }
  });

  await chrome.storage.local.set({ profile });

  const btn = document.getElementById("btn-save");
  btn.textContent = "✓ Saved!";
  setTimeout(() => (btn.textContent = "Save Profile"), 1500);
}

// ── File handler ────────────────────────────────────────────
function handleFileUpload(fieldName, event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    const base64 = reader.result.split(",")[1];
    profile[fieldName] = {
      fileName: file.name,
      mimeType: file.type,
      base64,
    };

    // Update UI
    const nameEl = document.querySelector(`[data-file="${fieldName}"] .file-name`);
    if (nameEl) {
      nameEl.textContent = file.name;
      nameEl.classList.add("has-file");
    }
  };
  reader.readAsDataURL(file);
}

// ── Render ──────────────────────────────────────────────────
function render() {
  const app = document.getElementById("app");
  app.innerHTML = `
    <!-- Header -->
    <div class="header">
      <div class="header-brand">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="12" y1="18" x2="12" y2="12"/>
          <line x1="9" y1="15" x2="15" y2="15"/>
        </svg>
        <h1>JobFill</h1>
      </div>
      <span id="platform-status" class="header-status unknown">Checking...</span>
    </div>

    <!-- Fill Button -->
    <div class="fill-section">
      <button id="btn-fill" class="btn-fill" disabled>⚡ Autofill This Application</button>
      <div id="fill-result" class="fill-result" style="display:none"></div>
    </div>

    <!-- Profile Form (single scrollable page) -->
    <div class="tab-content" id="profile-form">
      ${renderFormContent()}
    </div>

    <!-- Save -->
    <div class="save-bar">
      <button id="btn-save" class="btn-save">Save Profile</button>
    </div>
  `;

  document.getElementById("btn-fill").addEventListener("click", handleFill);
  document.getElementById("btn-save").addEventListener("click", saveProfile);
  window.__handleFile = handleFileUpload;
}

function renderFormContent() {
  return `
    <!-- Personal -->
    <div class="form-row">
      <div class="form-group">
        <label>First Name</label>
        <input data-field="firstName" value="${esc(profile.firstName)}" placeholder="Jane" />
      </div>
      <div class="form-group">
        <label>Last Name</label>
        <input data-field="lastName" value="${esc(profile.lastName)}" placeholder="Doe" />
      </div>
    </div>
    <div class="form-group">
      <label>Email</label>
      <input type="email" data-field="email" value="${esc(profile.email)}" placeholder="jane@example.com" />
    </div>
    <div class="form-group">
      <label>Phone</label>
      <input type="tel" data-field="phone" value="${esc(profile.phone)}" placeholder="+1 (555) 000-0000" />
    </div>
    <div class="form-group">
      <label>LinkedIn URL</label>
      <input data-field="linkedinUrl" value="${esc(profile.linkedinUrl)}" placeholder="https://linkedin.com/in/..." />
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Years of Experience</label>
        <input data-field="yearsOfExperience" value="${esc(profile.yearsOfExperience)}" placeholder="5" />
      </div>
      <div class="form-group">
        <label>Earliest Start Date</label>
        <input type="date" data-field="startDate" value="${esc(profile.startDate)}" />
      </div>
    </div>

    <!-- Address -->
    <div class="section-divider">Address</div>
    <div class="form-group">
      <label>Street Address</label>
      <input data-field="address.street" value="${esc(profile.address.street)}" placeholder="123 Main St" />
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>City</label>
        <input data-field="address.city" value="${esc(profile.address.city)}" placeholder="San Francisco" />
      </div>
      <div class="form-group">
        <label>State</label>
        <input data-field="address.state" value="${esc(profile.address.state)}" placeholder="CA" />
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>ZIP Code</label>
        <input data-field="address.zip" value="${esc(profile.address.zip)}" placeholder="94105" />
      </div>
      <div class="form-group">
        <label>Country</label>
        <input data-field="address.country" value="${esc(profile.address.country)}" placeholder="United States" />
      </div>
    </div>

    <!-- Work Auth -->
    <div class="section-divider">Work Authorization</div>
    <div class="form-group">
      <label>Authorized to work?</label>
      <select data-field="workAuth.authorized">
        <option value="true" ${profile.workAuth.authorized ? "selected" : ""}>Yes</option>
        <option value="false" ${!profile.workAuth.authorized ? "selected" : ""}>No</option>
      </select>
    </div>
    <div class="form-group">
      <label>Require visa sponsorship?</label>
      <select data-field="workAuth.requireSponsorship">
        <option value="false" ${!profile.workAuth.requireSponsorship ? "selected" : ""}>No</option>
        <option value="true" ${profile.workAuth.requireSponsorship ? "selected" : ""}>Yes</option>
      </select>
    </div>
    <div class="form-group">
      <label>Visa Type / Status</label>
      <select data-field="workAuth.visaType">
        <option ${profile.workAuth.visaType === "US Citizen" ? "selected" : ""}>US Citizen</option>
        <option ${profile.workAuth.visaType === "Green Card" ? "selected" : ""}>Green Card</option>
        <option ${profile.workAuth.visaType === "H1B" ? "selected" : ""}>H1B</option>
        <option ${profile.workAuth.visaType === "OPT" ? "selected" : ""}>OPT</option>
        <option ${profile.workAuth.visaType === "L1" ? "selected" : ""}>L1</option>
        <option ${profile.workAuth.visaType === "TN" ? "selected" : ""}>TN</option>
        <option ${profile.workAuth.visaType === "Other" ? "selected" : ""}>Other</option>
      </select>
    </div>

    <!-- EEO -->
    <div class="section-divider">EEO <span style="font-weight:400;font-size:10px;color:var(--text-muted)">— voluntary, never used in hiring</span></div>
    <div class="form-group">
      <label>Gender</label>
      <select data-field="eeo.gender">
        <option value="decline" ${profile.eeo.gender === "decline" ? "selected" : ""}>Decline to self-identify</option>
        <option value="male" ${profile.eeo.gender === "male" ? "selected" : ""}>Male</option>
        <option value="female" ${profile.eeo.gender === "female" ? "selected" : ""}>Female</option>
        <option value="non-binary" ${profile.eeo.gender === "non-binary" ? "selected" : ""}>Non-binary</option>
      </select>
    </div>
    <div class="form-group">
      <label>Race / Ethnicity</label>
      <select data-field="eeo.race">
        <option ${profile.eeo.race === "Decline" ? "selected" : ""}>Decline</option>
        <option ${profile.eeo.race === "American Indian or Alaska Native" ? "selected" : ""}>American Indian or Alaska Native</option>
        <option ${profile.eeo.race === "Asian" ? "selected" : ""}>Asian</option>
        <option ${profile.eeo.race === "Black or African American" ? "selected" : ""}>Black or African American</option>
        <option ${profile.eeo.race === "Hispanic or Latino" ? "selected" : ""}>Hispanic or Latino</option>
        <option ${profile.eeo.race === "Native Hawaiian or Other Pacific Islander" ? "selected" : ""}>Native Hawaiian or Other Pacific Islander</option>
        <option ${profile.eeo.race === "Two or More Races" ? "selected" : ""}>Two or More Races</option>
        <option ${profile.eeo.race === "White" ? "selected" : ""}>White</option>
      </select>
    </div>
    <div class="form-group">
      <label>Veteran Status</label>
      <select data-field="eeo.veteranStatus">
        <option value="decline" ${profile.eeo.veteranStatus === "decline" ? "selected" : ""}>Decline to self-identify</option>
        <option value="not-veteran" ${profile.eeo.veteranStatus === "not-veteran" ? "selected" : ""}>I am not a veteran</option>
        <option value="veteran" ${profile.eeo.veteranStatus === "veteran" ? "selected" : ""}>I am a veteran</option>
      </select>
    </div>
    <div class="form-group">
      <label>Disability Status</label>
      <select data-field="eeo.disabilityStatus">
        <option value="decline" ${profile.eeo.disabilityStatus === "decline" ? "selected" : ""}>Decline to self-identify</option>
        <option value="no" ${profile.eeo.disabilityStatus === "no" ? "selected" : ""}>No, I do not have a disability</option>
        <option value="yes" ${profile.eeo.disabilityStatus === "yes" ? "selected" : ""}>Yes, I have a disability</option>
      </select>
    </div>

    <!-- Files -->
    <div class="section-divider">Files</div>
    <div class="form-group">
      <label>Resume</label>
      <label class="file-upload">
        <input type="file" accept=".pdf,.doc,.docx" style="display:none"
               onchange="window.__handleFile('resume', event)" />
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
        <span class="file-name ${profile.resume ? "has-file" : ""}">
          ${profile.resume ? profile.resume.fileName : "Click to upload resume"}
        </span>
      </label>
    </div>
    <div class="form-group">
      <label>Cover Letter (optional)</label>
      <label class="file-upload">
        <input type="file" accept=".pdf,.doc,.docx" style="display:none"
               onchange="window.__handleFile('coverLetter', event)" />
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
        <span class="file-name ${profile.coverLetter ? "has-file" : ""}">
          ${profile.coverLetter ? profile.coverLetter.fileName : "Click to upload cover letter"}
        </span>
      </label>
    </div>
  `;
}

function esc(str) {
  if (!str) return "";
  return str.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
