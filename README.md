# Jipy - Jira to Markdown Browser Extension

A Chrome extension that extracts Jira ticket data and converts it to Markdown format.

## Development Status

### Milestone 1: Foundation ✓

- Extension manifest (Manifest V3)
- Popup UI with loading/error/success states
- Placeholder icons
- Basic Jira page detection

### Milestone 2: Core Functionality ✓

- Multi-strategy selector system (5 fallback levels)
- Content script injection (dynamic)
- Jira data extraction (all fields)
- HTML to Markdown conversion
- Markdown generation with YAML frontmatter
- Copy to clipboard functionality
- Download as .md file functionality
- Error handling and user feedback
- Warning messages for missing optional fields

### What Works Now

- ✓ Complete extraction of Jira tickets to Markdown
- ✓ Supports both Jira Cloud and Data Center
- ✓ Robust multi-strategy field detection
- ✓ Copy button with clipboard API
- ✓ Download button with proper filename
- ✓ Preview in extension popup
- ✓ Proper error messages and warnings

### Next Milestones

- Milestone 3: Real-world testing and refinement
- Milestone 4: Additional selector strategies based on testing
- Milestone 5: Documentation and polish

## Installation (Development)

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select this project directory (where you cloned/downloaded this project)
5. The extension should now appear in your extensions list

## Testing Current Milestone

1. Load the extension using steps above
2. Open any Jira ticket page (e.g., `https://yourcompany.atlassian.net/browse/PROJ-123`)
3. Click the Jipy extension icon
4. You should see a message: "Content script injection not yet implemented..."
5. On non-Jira pages, you should see: "Please open a Jira ticket page..."

## Project Structure

```
jipy/
├── manifest.json                 # Extension configuration
├── popup/
│   ├── popup.html               # Popup UI layout
│   ├── popup.js                 # Popup logic
│   └── popup.css                # Popup styling
├── content/                     # (Next milestone)
├── lib/                         # (Next milestone)
├── icons/
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
└── tests/                       # (Future milestone)
```

## Technical Details

- Manifest V3 compliant
- Permissions: `activeTab`, `scripting` only
- No external dependencies
- Popup-driven architecture with dynamic content script injection

## References

- [Implementation Plan](./IMPLEMENTATION_PLAN.md)
- [Product Spec](./product-tech-spec.md)
