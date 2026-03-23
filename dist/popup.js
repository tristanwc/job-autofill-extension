const r={firstName:"",lastName:"",email:"",phone:"",linkedinUrl:"",portfolioUrl:"",githubUrl:"",address:{street:"",city:"",state:"",zip:"",country:"United States"},workAuth:{authorized:!0,requireSponsorship:!1,visaType:"US Citizen"},eeo:{gender:"decline",race:"Decline",veteranStatus:"decline",disabilityStatus:"decline"},resume:null,coverLetter:null,salaryExpectation:"",startDate:"",yearsOfExperience:"",customFields:{}};let e={...r},d="personal";document.addEventListener("DOMContentLoaded",async()=>{const t=await chrome.storage.local.get("profile");t.profile&&(e={...r,...t.profile}),m(),p()});async function p(){try{const[t]=await chrome.tabs.query({active:!0,currentWindow:!0});if(!(t!=null&&t.id))return;const a=await chrome.tabs.sendMessage(t.id,{type:"DETECT_PLATFORM"}),l=document.getElementById("platform-status");a!=null&&a.platform?(l.textContent=a.platform,l.className="header-status detected",document.getElementById("btn-fill").disabled=!1):(l.textContent="No ATS detected",l.className="header-status unknown")}catch{const t=document.getElementById("platform-status");t&&(t.textContent="No ATS detected",t.className="header-status unknown")}}async function u(){const t=document.getElementById("btn-fill"),a=document.getElementById("fill-result");t.disabled=!0,t.textContent="Filling...";try{const[l]=await chrome.tabs.query({active:!0,currentWindow:!0}),i=await chrome.tabs.sendMessage(l.id,{type:"FILL_APPLICATION",profile:e});if(i!=null&&i.result){const s=i.result;a.textContent=`✓ Filled ${s.filledFields}/${s.totalFields} fields (${s.skippedFields} skipped)`,a.className="fill-result success",a.style.display="block"}}catch(l){a.textContent=`Error: ${l.message}`,a.className="fill-result error",a.style.display="block"}finally{t.disabled=!1,t.textContent="⚡ Autofill This Application"}}async function v(){document.querySelectorAll("[data-field]").forEach(a=>{const l=a.dataset.field.split(".");let i=e;for(let n=0;n<l.length-1;n++)i=i[l[n]];const s=l[l.length-1];a.type==="checkbox"?i[s]=a.checked:i[s]=a.value}),await chrome.storage.local.set({profile:e});const t=document.getElementById("btn-save");t.textContent="✓ Saved!",setTimeout(()=>t.textContent="Save Profile",1500)}function f(t,a){const l=a.target.files[0];if(!l)return;const i=new FileReader;i.onload=()=>{const s=i.result.split(",")[1];e[t]={fileName:l.name,mimeType:l.type,base64:s};const n=document.querySelector(`[data-file="${t}"] .file-name`);n&&(n.textContent=l.name,n.classList.add("has-file"))},i.readAsDataURL(l)}function b(t){d=t,document.querySelectorAll(".tab").forEach(a=>a.classList.remove("active")),document.querySelector(`[data-tab="${t}"]`).classList.add("active"),c()}function m(){const t=document.getElementById("app");t.innerHTML=`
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

    <!-- Tabs -->
    <div class="tabs">
      <button class="tab active" data-tab="personal">Personal</button>
      <button class="tab" data-tab="address">Address</button>
      <button class="tab" data-tab="work">Work Auth</button>
      <button class="tab" data-tab="eeo">EEO</button>
      <button class="tab" data-tab="files">Files</button>
    </div>

    <!-- Tab Content -->
    <div id="tab-content" class="tab-content"></div>

    <!-- Save -->
    <div class="save-bar">
      <button id="btn-save" class="btn-save">Save Profile</button>
    </div>
  `,document.getElementById("btn-fill").addEventListener("click",u),document.getElementById("btn-save").addEventListener("click",v),document.querySelectorAll(".tab").forEach(a=>{a.addEventListener("click",()=>b(a.dataset.tab))}),c()}function c(){const t=document.getElementById("tab-content"),a={personal:`
      <div class="form-row">
        <div class="form-group">
          <label>First Name</label>
          <input data-field="firstName" value="${o(e.firstName)}" placeholder="Jane" />
        </div>
        <div class="form-group">
          <label>Last Name</label>
          <input data-field="lastName" value="${o(e.lastName)}" placeholder="Doe" />
        </div>
      </div>
      <div class="form-group">
        <label>Email</label>
        <input type="email" data-field="email" value="${o(e.email)}" placeholder="jane@example.com" />
      </div>
      <div class="form-group">
        <label>Phone</label>
        <input type="tel" data-field="phone" value="${o(e.phone)}" placeholder="+1 (555) 000-0000" />
      </div>
      <div class="form-group">
        <label>LinkedIn URL</label>
        <input data-field="linkedinUrl" value="${o(e.linkedinUrl)}" placeholder="https://linkedin.com/in/..." />
      </div>
      <div class="form-group">
        <label>GitHub URL</label>
        <input data-field="githubUrl" value="${o(e.githubUrl)}" placeholder="https://github.com/..." />
      </div>
      <div class="form-group">
        <label>Portfolio / Website</label>
        <input data-field="portfolioUrl" value="${o(e.portfolioUrl)}" placeholder="https://..." />
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Salary Expectation</label>
          <input data-field="salaryExpectation" value="${o(e.salaryExpectation)}" placeholder="$120,000" />
        </div>
        <div class="form-group">
          <label>Years of Experience</label>
          <input data-field="yearsOfExperience" value="${o(e.yearsOfExperience)}" placeholder="5" />
        </div>
      </div>
      <div class="form-group">
        <label>Earliest Start Date</label>
        <input type="date" data-field="startDate" value="${o(e.startDate)}" />
      </div>
    `,address:`
      <div class="form-group">
        <label>Street Address</label>
        <input data-field="address.street" value="${o(e.address.street)}" placeholder="123 Main St" />
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>City</label>
          <input data-field="address.city" value="${o(e.address.city)}" placeholder="San Francisco" />
        </div>
        <div class="form-group">
          <label>State</label>
          <input data-field="address.state" value="${o(e.address.state)}" placeholder="CA" />
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>ZIP Code</label>
          <input data-field="address.zip" value="${o(e.address.zip)}" placeholder="94105" />
        </div>
        <div class="form-group">
          <label>Country</label>
          <input data-field="address.country" value="${o(e.address.country)}" placeholder="United States" />
        </div>
      </div>
    `,work:`
      <div class="form-group">
        <label>Authorized to work?</label>
        <select data-field="workAuth.authorized">
          <option value="true" ${e.workAuth.authorized?"selected":""}>Yes</option>
          <option value="false" ${e.workAuth.authorized?"":"selected"}>No</option>
        </select>
      </div>
      <div class="form-group">
        <label>Require visa sponsorship?</label>
        <select data-field="workAuth.requireSponsorship">
          <option value="false" ${e.workAuth.requireSponsorship?"":"selected"}>No</option>
          <option value="true" ${e.workAuth.requireSponsorship?"selected":""}>Yes</option>
        </select>
      </div>
      <div class="form-group">
        <label>Visa Type / Status</label>
        <select data-field="workAuth.visaType">
          <option ${e.workAuth.visaType==="US Citizen"?"selected":""}>US Citizen</option>
          <option ${e.workAuth.visaType==="Green Card"?"selected":""}>Green Card</option>
          <option ${e.workAuth.visaType==="H1B"?"selected":""}>H1B</option>
          <option ${e.workAuth.visaType==="OPT"?"selected":""}>OPT</option>
          <option ${e.workAuth.visaType==="L1"?"selected":""}>L1</option>
          <option ${e.workAuth.visaType==="TN"?"selected":""}>TN</option>
          <option ${e.workAuth.visaType==="Other"?"selected":""}>Other</option>
        </select>
      </div>
    `,eeo:`
      <p style="color: var(--text-muted); font-size: 11px; margin-bottom: 14px;">
        Voluntary self-identification. These are never used in hiring decisions.
        Select "Decline" if you prefer not to answer.
      </p>
      <div class="form-group">
        <label>Gender</label>
        <select data-field="eeo.gender">
          <option value="decline" ${e.eeo.gender==="decline"?"selected":""}>Decline to self-identify</option>
          <option value="male" ${e.eeo.gender==="male"?"selected":""}>Male</option>
          <option value="female" ${e.eeo.gender==="female"?"selected":""}>Female</option>
          <option value="non-binary" ${e.eeo.gender==="non-binary"?"selected":""}>Non-binary</option>
        </select>
      </div>
      <div class="form-group">
        <label>Race / Ethnicity</label>
        <select data-field="eeo.race">
          <option ${e.eeo.race==="Decline"?"selected":""}>Decline</option>
          <option ${e.eeo.race==="American Indian or Alaska Native"?"selected":""}>American Indian or Alaska Native</option>
          <option ${e.eeo.race==="Asian"?"selected":""}>Asian</option>
          <option ${e.eeo.race==="Black or African American"?"selected":""}>Black or African American</option>
          <option ${e.eeo.race==="Hispanic or Latino"?"selected":""}>Hispanic or Latino</option>
          <option ${e.eeo.race==="Native Hawaiian or Other Pacific Islander"?"selected":""}>Native Hawaiian or Other Pacific Islander</option>
          <option ${e.eeo.race==="Two or More Races"?"selected":""}>Two or More Races</option>
          <option ${e.eeo.race==="White"?"selected":""}>White</option>
        </select>
      </div>
      <div class="form-group">
        <label>Veteran Status</label>
        <select data-field="eeo.veteranStatus">
          <option value="decline" ${e.eeo.veteranStatus==="decline"?"selected":""}>Decline to self-identify</option>
          <option value="not-veteran" ${e.eeo.veteranStatus==="not-veteran"?"selected":""}>I am not a veteran</option>
          <option value="veteran" ${e.eeo.veteranStatus==="veteran"?"selected":""}>I am a veteran</option>
        </select>
      </div>
      <div class="form-group">
        <label>Disability Status</label>
        <select data-field="eeo.disabilityStatus">
          <option value="decline" ${e.eeo.disabilityStatus==="decline"?"selected":""}>Decline to self-identify</option>
          <option value="no" ${e.eeo.disabilityStatus==="no"?"selected":""}>No, I do not have a disability</option>
          <option value="yes" ${e.eeo.disabilityStatus==="yes"?"selected":""}>Yes, I have a disability</option>
        </select>
      </div>
    `,files:`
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
          <span class="file-name ${e.resume?"has-file":""}" data-file="resume">
            ${e.resume?e.resume.fileName:"Click to upload resume"}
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
          <span class="file-name ${e.coverLetter?"has-file":""}" data-file="coverLetter">
            ${e.coverLetter?e.coverLetter.fileName:"Click to upload cover letter"}
          </span>
        </label>
      </div>
    `};t.innerHTML=a[d]||"",window.__handleFile=f}function o(t){return t?t.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;"):""}
