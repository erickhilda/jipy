# Manual Test Cases for Jipy Extension

## Setup

1. Load extension in Chrome (`chrome://extensions/` → "Load unpacked")
2. Navigate to test pages below
3. Click the Jipy extension icon
4. Verify expected behavior

## Test Case 1: Non-Jira Page

**Test URL**: `https://google.com` or any non-Jira site

**Expected Result**:
- ✓ Popup shows "Please open a Jira ticket page to use this extension"
- ✓ No error messages
- ✓ No extraction attempt

## Test Case 2: Jira Cloud Ticket

**Test URL**: Your Jira Cloud instance (e.g., `https://yourcompany.atlassian.net/browse/PROJ-123`)

**Steps**:
1. Open any Jira Cloud ticket
2. Click extension icon
3. Wait for extraction (loading spinner should appear briefly)

**Expected Result**:
- ✓ Loading spinner appears
- ✓ Markdown preview displays ticket data
- ✓ Filename shows as `PROJ-123.md` format
- ✓ YAML frontmatter includes ticket number
- ✓ Title appears as h1
- ✓ Description section present

**Verify Content**:
- ✓ Ticket number matches URL
- ✓ Title matches page title
- ✓ Description converted to markdown
- ✓ Optional fields (type, status, priority, assignee) present if available

## Test Case 3: Jira Data Center Ticket

**Test URL**: Jira Data Center instance (if available)

**Expected Result**:
- ✓ Same as Test Case 2
- ✓ Falls back to ID-based selectors if needed

## Test Case 4: Copy to Clipboard

**Steps**:
1. Extract a ticket (Test Case 2)
2. Click "Copy" button

**Expected Result**:
- ✓ Button shows "Copied!" feedback for 2 seconds
- ✓ Paste into text editor shows correct markdown
- ✓ YAML frontmatter intact
- ✓ Formatting preserved

## Test Case 5: Download File

**Steps**:
1. Extract a ticket (Test Case 2)
2. Click "Download" button

**Expected Result**:
- ✓ Button shows "Downloaded!" feedback
- ✓ File downloads with correct name (e.g., `PROJ-123.md`)
- ✓ File content matches preview
- ✓ File is valid markdown

## Test Case 6: Missing Optional Fields

**Test URL**: Jira ticket with minimal fields

**Expected Result**:
- ✓ Extraction succeeds
- ✓ Warning message shows missing fields
- ✓ YAML frontmatter only includes available fields
- ✓ Required fields (ticket, title, description) present

## Test Case 7: Rich Text Description

**Test URL**: Jira ticket with formatted description (bold, italic, lists, links)

**Expected Result**:
- ✓ Bold text converted to `**text**`
- ✓ Italic text converted to `*text*`
- ✓ Lists converted to markdown lists
- ✓ Links converted to `[text](url)` format
- ✓ Basic structure preserved

## Test Case 8: Empty Description

**Test URL**: Jira ticket with no description

**Expected Result**:
- ✓ Shows "_No description provided_" placeholder
- ✓ No extraction errors
- ✓ Other fields still extracted

## Test Case 9: Permission Error

**Steps**:
1. Open Jira ticket
2. Click extension immediately (before page fully loads)

**Expected Result**:
- ✓ Clear error message if extraction fails
- ✓ Suggests refreshing the page
- ✓ No console errors (check DevTools)

## Test Case 10: Special Characters in Title

**Test URL**: Jira ticket with special characters in title

**Expected Result**:
- ✓ Filename sanitizes special characters
- ✓ Title in markdown preserves original characters
- ✓ No download errors

## Edge Cases

### Long Description
- Test with ticket containing very long description (>1000 words)
- Verify preview scrollable
- Verify copy/download works

### No Network Access
- Test on local Jira instance behind firewall
- Should work as content scripts run in page context

### Multiple Rapid Clicks
- Click extension icon multiple times quickly
- Should not cause duplicate extractions or errors

## Known Limitations

- Custom fields beyond standard ones may not be detected
- Complex Jira widgets (e.g., subtasks panel) not extracted
- HTML tables in description may not convert perfectly
- Jira Cloud class names may change (selectors use stable attributes when possible)

## Troubleshooting

If extraction fails:
1. Check browser console for errors (F12)
2. Verify URL matches `/browse/[A-Z]+-\d+` pattern
3. Try refreshing the Jira page
4. Check if Jira DOM structure changed
5. Inspect page with DevTools to verify selectors

## Performance

Expected extraction time:
- Simple ticket: <200ms
- Complex ticket with rich text: <500ms
- Timeout threshold: 10 seconds (should never reach this)
