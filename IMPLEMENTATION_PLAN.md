# Implementation Plan: Jira to Markdown Browser Extension

## Overview

Build a Manifest V3 Chrome extension that extracts Jira ticket data and converts it to Markdown format with YAML frontmatter. The extension will support both Jira Cloud and Data Center UIs.

## Project Status

- **Current state**: Fresh repository with only product-tech-spec.md
- **All code must be created from scratch**

## Architecture

### Component Design

**Popup-driven architecture** with on-demand content script injection:

```
User clicks icon → popup.js → inject content scripts → extract data →
generate markdown → display preview → copy/download
```

**Key Decision**: No background service worker needed - all operations are user-initiated from popup, keeping the extension lightweight.

**Key Decision**: Dynamic script injection using `chrome.scripting.executeScript()` instead of declarative content scripts - works with `activeTab` permission without requiring broad host permissions.

## File Structure (15 files to create)

```
/home/mindo152/Project/jipy/
├── manifest.json                      # Manifest V3 config
├── popup/
│   ├── popup.html                    # Extension popup UI
│   ├── popup.js                      # Popup logic & orchestration
│   └── popup.css                     # Popup styling
├── content/
│   ├── selector-strategies.js        # Multi-strategy selector system
│   └── jira-extractor.js            # Main extraction logic
├── lib/
│   ├── markdown-generator.js         # Data → Markdown converter
│   └── utils.js                      # Sanitization, validation
├── icons/
│   ├── icon16.png                    # 16x16 extension icon
│   ├── icon32.png                    # 32x32 extension icon
│   ├── icon48.png                    # 48x48 extension icon
│   └── icon128.png                   # 128x128 extension icon
└── tests/
    ├── test-jira-cloud.html          # Mock Jira Cloud page
    ├── test-jira-datacenter.html     # Mock Data Center page
    └── test-cases.md                 # Manual test checklist
```

## Critical Technical Challenge: Jira DOM Selectors

**Problem**: Jira Cloud CSS classes are unstable and change between releases (e.g., `css-tmtnt9` → `css-s0tfqx`). Atlassian explicitly states "Our DOM is not a reliable API".

**Solution**: Multi-strategy selector system with 5 fallback levels in `selector-strategies.js`:

1. **Priority 1**: Data attributes & ARIA labels (most stable)
   - `[data-testid="issue.views.summary"]`
   - `[aria-label="Summary"]`

2. **Priority 2**: Semantic HTML + structure
   - `main [role="main"] h1`

3. **Priority 3**: ID attributes
   - `#summary-val`, `#description-val`

4. **Priority 4**: Text content matching
   - Find label by text, navigate to value

5. **Priority 5**: URL parsing (most reliable for ticket number)
   - Extract from `/browse/PROJ-123` pattern

## Data Extraction Requirements

| Field | Required | Primary Strategy | Fallback |
|-------|----------|------------------|----------|
| Ticket Number | Yes | URL parsing | Breadcrumb, page title |
| Title | Yes | `[data-testid*="summary"]` | `h1` in main |
| Description | Yes | `[data-testid*="description"]` | `#description-val` |
| Type | No | `[data-testid*="issue-type"]` | Text match |
| Status | No | `[data-testid*="status"]` | Text match |
| Priority | No | `[data-testid*="priority"]` | Text match |
| Assignee | No | `[data-testid*="assignee"]` | Text match |
| Repositories | No | Custom field extraction | N/A |

## Output Format

```markdown
---
ticket: PROJ-123
type: Story
status: In Progress
priority: High
assignee: John Doe
---

# Ticket Title Here

## Description

Description content (HTML converted to Markdown)...
```

**Filename**: `{TICKET-NUMBER}.md` (e.g., `REDAWNING-123.md`)

## Implementation Steps

### Phase 1: Foundation & Core Extraction

**Step 1.1**: Create manifest.json

- Define Manifest V3 structure
- Set permissions: `activeTab`, `scripting` only
- Reference popup.html and icons

**Step 1.2**: Create basic UI structure

- `popup/popup.html` - Layout with filename display, textarea, Copy/Download buttons
- `popup/popup.css` - Clean, readable styling
- Create placeholder icons (simple colored squares for initial development)

**Step 1.3**: Implement multi-strategy selector system

- `content/selector-strategies.js` - Core selector fallback logic
- Implement 5-priority cascading strategy
- Export `extractField(fieldName)` function

**Step 1.4**: Implement content script

- `content/jira-extractor.js` - Main extraction logic
- Use selector strategies to extract all fields
- Return structured data object to popup

**Verification**: Load unpacked extension in Chrome, test extraction via console on real Jira page

### Phase 2: Markdown Generation & Display

**Step 2.1**: Implement markdown generator

- `lib/markdown-generator.js` - Convert data object to markdown
- Generate YAML frontmatter
- Convert HTML description to markdown (basic: strong→**, em→*, p→paragraphs)

**Step 2.2**: Implement utility functions

- `lib/utils.js` - Filename sanitization, URL validation
- `isJiraTicketPage(url)` - Validate page type
- `sanitizeFilename(ticketNumber)` - Safe filename generation

**Step 2.3**: Complete popup orchestration

- `popup/popup.js` - Full implementation
- Check if on valid Jira page
- Inject content scripts dynamically
- Receive extracted data
- Generate and display markdown preview
- Handle errors gracefully

**Verification**: End-to-end test - click icon, see markdown preview

### Phase 3: User Actions & Polish

**Step 3.1**: Implement Copy functionality

- Use `navigator.clipboard.writeText()`
- Add fallback using textarea selection + `document.execCommand('copy')`
- Show "Copied!" success message

**Step 3.2**: Implement Download functionality

- Create Blob with markdown content
- Generate download URL using `URL.createObjectURL()`
- Trigger download with correct filename
- Show "Downloaded!" success message

**Step 3.3**: Error handling

- Invalid page detection → show helpful message
- Extraction failures → show error with troubleshooting tips
- Permission errors → suggest page refresh
- Partial data → show warning, continue with available data

**Step 3.4**: UI polish

- Loading states during extraction
- Success/error feedback styling
- Responsive design for popup window
- Accessible button states

**Verification**: Test all user interactions, verify error states

### Phase 4: Testing & Refinement

**Step 4.1**: Create test fixtures

- `tests/test-jira-cloud.html` - Mock Jira Cloud DOM structure
- `tests/test-jira-datacenter.html` - Mock Data Center structure
- `tests/test-cases.md` - Manual test checklist

**Step 4.2**: Real-world testing

- Test on actual Jira Cloud instances
- Test on Jira Data Center instances (if available)
- Identify failing selectors, add additional fallbacks
- Test edge cases: empty descriptions, rich text, special characters

**Step 4.3**: Documentation

- `README.md` - Installation instructions, usage, troubleshooting
- Document which Jira versions are tested/supported

**Verification**: Complete manual test checklist on multiple Jira instances

## Error Handling Strategy

| Error Type | Detection | User Message | Action |
|------------|-----------|--------------|--------|
| Not on Jira page | URL pattern match | "Please open a Jira ticket to use this extension" | Disable buttons |
| Extraction failed | Missing required fields | "Unable to extract ticket data. Jira page structure may have changed." | Show retry button |
| Permission denied | Script injection fails | "Please refresh the page and try again" | Show refresh hint |
| Clipboard failure | API unavailable | Silent fallback to execCommand | Continue normally |
| Partial data | Optional fields missing | "Some fields not found. Markdown may be incomplete." | Show warning, continue |

## Critical Files

1. **content/selector-strategies.js** - Most complex; handles unreliable DOM
2. **manifest.json** - Must be created first; defines extension
3. **popup/popup.js** - Orchestrates entire flow
4. **lib/markdown-generator.js** - Produces correct output format
5. **content/jira-extractor.js** - Coordinates field extraction

## Verification Checklist

### Development Verification

- [x] Extension loads in Chrome without errors
- [x] Popup opens when icon clicked
- [x] Content scripts inject successfully
- [x] Data extraction works on test Jira page
- [x] Markdown preview displays correctly
- [x] Copy button copies to clipboard
- [x] Download button downloads file with correct name
- [x] Filename format is `TICKET-123.md`
- [x] YAML frontmatter format matches spec
- [x] HTML description converts to markdown

### Real-World Verification

- [ ] Test on real Jira Cloud ticket (multiple instances if possible)
- [ ] Test on real Jira Data Center ticket (if accessible)
- [ ] Test with empty description
- [ ] Test with rich text (tables, lists, code blocks)
- [ ] Test with special characters in title
- [ ] Test with very long descriptions
- [ ] Test on non-Jira page (should show error)
- [ ] Test all fields present in output when available
- [ ] Verify error messages are helpful

### Edge Cases

- [ ] Ticket with missing optional fields still works
- [ ] Invalid/inaccessible page shows clear error
- [ ] Clipboard fallback works if API unavailable
- [ ] Performance acceptable on large tickets (<500ms total)

## Dependencies

**None required** - The extension uses only browser APIs:

- Chrome Extension APIs: `chrome.tabs`, `chrome.scripting`
- Web APIs: `navigator.clipboard`, `URL`, `Blob`
- DOM APIs: Standard selectors

## Notes

- Icons can be simple placeholders initially (colored squares with sizes 16, 32, 48, 128)
- HTML to markdown conversion starts basic, can be enhanced later
- Focus on core fields first (ticket number, title, description)
- Selector strategies may need refinement based on real-world testing
- Extension designed for extensibility (future: custom fields, templates, bulk export)
