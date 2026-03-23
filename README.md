# JobFill — One-Click Job Application Autofill

A Chrome extension that automatically fills job applications with your saved profile data. Supports Greenhouse, Lever, and more.

## Project Structure

```
jobfill-extension/
├── public/                     # Static assets (copied to dist as-is)
│   ├── manifest.json           # Chrome extension manifest (MV3)
│   ├── popup.html              # Extension popup shell
│   ├── popup.css               # Popup styles
│   └── content.css             # Injected page styles (FAB + toasts)
├── src/
│   ├── types.ts                # Shared TypeScript types
│   ├── content/
│   │   └── index.ts            # Content script — runs on ATS pages
│   ├── popup/
│   │   └── popup.js            # Popup UI — profile editor
│   ├── background/
│   │   └── index.ts            # Service worker — storage management
│   ├── adapters/               # Per-platform ATS adapters
│   │   ├── greenhouse.ts       # Greenhouse adapter
│   │   └── lever.ts            # Lever adapter
│   └── utils/
│       ├── fieldMapper.ts      # Field detection + regex matching engine
│       └── domFiller.ts        # React-safe DOM value setters
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## How It Works

1. **Profile Setup**: User opens the extension popup and fills in their personal info, address, work authorization, EEO responses, and uploads their resume.

2. **Platform Detection**: When the user visits a supported ATS page (Greenhouse, Lever, etc.), the content script detects the platform and shows a floating "Fill" button.

3. **Field Mapping**: The field mapper scans the page's form fields, reads their labels/attributes, and matches them to profile keys using regex patterns.

4. **DOM Filling**: The DOM filler sets values using React-safe techniques (native property setters + synthetic events) so frameworks register the changes.

5. **File Upload**: Resumes are uploaded programmatically via the DataTransfer API.

## Getting Started

### Prerequisites
- Node.js 18+
- npm or pnpm

### Install & Build

```bash
npm install
npm run build
```

### Load in Chrome

1. Open `chrome://extensions/`
2. Enable "Developer mode" (top right)
3. Click "Load unpacked"
4. Select the `dist/` folder
5. Copy `public/manifest.json`, `public/popup.html`, `public/popup.css`, and `public/content.css` into `dist/`

### Development

```bash
npm run dev    # Watch mode — rebuilds on file changes
```

## Adding a New ATS Adapter

1. Create a new file in `src/adapters/` (e.g., `workday.ts`)
2. Implement the `PlatformAdapter` interface:
   - `matchUrl()` — returns true if the current URL belongs to this ATS
   - `detectFields()` — scans the DOM for form fields
   - `fillField()` — fills a single field
   - `uploadResume()` — handles file upload
3. Import and add it to the `adapters` array in `src/content/index.ts`

## Extending the Field Mapper

Edit `src/utils/fieldMapper.ts` to add new regex patterns for field matching. The `FIELD_RULES` array maps profile keys to regex patterns that match against field labels, names, IDs, placeholders, and ARIA attributes.

## Architecture Decisions

- **Local-first storage**: All profile data is stored in `chrome.storage.local`. No backend needed for MVP.
- **Adapter pattern**: Each ATS platform gets its own adapter, making it easy to handle platform-specific quirks.
- **React-safe filling**: Uses native property descriptors + event dispatching to work with React/Vue/Angular controlled inputs.
- **Vanilla JS popup**: Keeps the popup lightweight. Can be migrated to React/Preact later if needed.

## Roadmap

- [ ] Workday adapter
- [ ] Ashby adapter
- [ ] Multi-page form support (auto-continue)
- [ ] LLM-powered field matching for unknown forms
- [ ] Profile sync across devices (optional backend)
- [ ] Custom field templates for common questions
- [ ] Analytics dashboard (applications filled count)
