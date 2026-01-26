# Product Spec: Jira to Markdown Browser Extension

## Overview

A simple browser extension that extracts the current Jira ticket's content and converts it to a Markdown file.

## User Flow

1. User opens a Jira ticket in their browser
2. User clicks the extension icon
3. Extension displays the extracted markdown content
4. User can either:
   - Copy the markdown to clipboard
   - Download as a `.md` file

## Output Format

The generated markdown file should follow this structure:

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

The ticket description content goes here...
```

## File Naming

- Filename: `{TICKET-NUMBER}.md`
- Example: `REDAWNING-123.md`

## Data to Extract

| Field | Source | Required |
|-------|--------|----------|
| Ticket Number | URL or breadcrumb | Yes |
| Title | Summary/heading | Yes |
| Description | Description field | Yes |
| Repositories | The repo in which this ticket related to | No |

## Technical Requirements

- Manifest V3 (Chrome extension standard)
- Permissions: `activeTab`, `scripting`
- No external dependencies
- Support both Jira Cloud and Jira Data Center UI selectors

## UI Components

**Popup window:**

- Header with extension name
- Filename display
- Textarea showing markdown preview (readonly)
- Two buttons: "Copy" and "Download"
- Success/error feedback messages

## Scope Exclusions

- No authentication required
- No settings/configuration page
- No support for bulk export
- No markdown editing capability
