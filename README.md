# Jipy - Jira to Markdown Browser Extension

A Chrome extension that extracts Jira ticket data and converts it to Markdown format.

## Development Status

### Milestone 1: Foundation Complete ✓

Created basic extension structure:
- Extension manifest (Manifest V3)
- Popup UI with loading/error/success states
- Placeholder icons
- Basic Jira page detection

### What Works Now

- Extension can be loaded in Chrome
- Popup opens when clicking the extension icon
- Detects if current page is a Jira ticket
- Shows appropriate messages for Jira vs non-Jira pages

### Next Milestones

- Milestone 2: Content script injection and data extraction
- Milestone 3: Markdown generation and preview
- Milestone 4: Copy/download functionality
- Milestone 5: Testing and refinement

## Installation (Development)

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select this project directory: `/home/mindo152/Project/jipy`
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
