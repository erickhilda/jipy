// Combined Jira extraction script
// This file combines selector-strategies.js and jira-extractor.js into one file
// to ensure they execute in the same context without timing issues

(function () {
  'use strict';

  // ============================================================================
  // PART 1: SELECTOR STRATEGIES
  // ============================================================================

  /**
   * Selector strategies in order of reliability
   * Priority 1: Data attributes & ARIA labels (most stable)
   * Priority 2: Semantic HTML + structure
   * Priority 3: ID attributes
   * Priority 4: Text content matching
   * Priority 5: URL parsing (for ticket number only)
   */

  const FIELD_STRATEGIES = {
    ticketNumber: [
      // Priority 5: URL parsing (most reliable for ticket number)
      () => {
        const match = window.location.pathname.match(/\/browse\/([A-Z]+-\d+)/);
        return match ? match[1] : null;
      },
      // Priority 4: Breadcrumb
      () => {
        const breadcrumb = document.querySelector('[data-testid="navigation-apps.ui.default-page-layout-with-banner-slots.breadcrumbs-container"] a[href*="/browse/"]');
        if (breadcrumb) {
          const match = breadcrumb.textContent.match(/([A-Z]+-\d+)/);
          return match ? match[1] : null;
        }
        return null;
      },
      // Priority 3: Page title
      () => {
        const title = document.title;
        const match = title.match(/([A-Z]+-\d+)/);
        return match ? match[1] : null;
      }
    ],

    title: [
      // Priority 1: Data testid
      () => {
        const el = document.querySelector('[data-testid="issue.views.issue-base.foundation.summary.heading"]');
        return el ? el.textContent.trim() : null;
      },
      // Priority 1: Alternative data testid
      () => {
        const el = document.querySelector('[data-testid*="summary"]');
        return el ? el.textContent.trim() : null;
      },
      // Priority 2: Main heading in issue details
      () => {
        const main = document.querySelector('main[role="main"]');
        if (main) {
          const h1 = main.querySelector('h1');
          return h1 ? h1.textContent.trim() : null;
        }
        return null;
      },
      // Priority 3: ID attribute (Jira Data Center)
      () => {
        const el = document.getElementById('summary-val');
        return el ? el.textContent.trim() : null;
      },
      // Priority 4: Text content matching
      () => {
        const labels = Array.from(document.querySelectorAll('label, strong, span'));
        const summaryLabel = labels.find(el =>
          el.textContent.toLowerCase().includes('summary')
        );
        if (summaryLabel) {
          const parent = summaryLabel.closest('div, section');
          if (parent) {
            const value = parent.querySelector('h1, input, textarea, [contenteditable]');
            return value ? value.textContent.trim() : null;
          }
        }
        return null;
      }
    ],

    description: [
      // Priority 1: Data testid
      () => {
        const el = document.querySelector('[data-testid="issue.views.field.rich-text.description"]');
        return el ? extractHtmlContent(el) : null;
      },
      // Priority 1: Alternative data testid
      () => {
        const el = document.querySelector('[data-testid*="description"]');
        return el ? extractHtmlContent(el) : null;
      },
      // Priority 3: ID attribute (Jira Data Center)
      () => {
        const el = document.getElementById('description-val');
        return el ? extractHtmlContent(el) : null;
      },
      // Priority 4: Text content matching
      () => {
        const labels = Array.from(document.querySelectorAll('label, strong, h2, h3'));
        const descLabel = labels.find(el =>
          el.textContent.toLowerCase().trim() === 'description'
        );
        if (descLabel) {
          let current = descLabel.nextElementSibling;
          while (current) {
            if (current.querySelector('[contenteditable], .wiki-content, .user-content-block')) {
              return extractHtmlContent(current);
            }
            current = current.nextElementSibling;
          }
        }
        return null;
      }
    ],

    type: [
      // Priority 1: Data testid
      () => {
        const el = document.querySelector('[data-testid*="issue-type"]');
        return el ? el.textContent.trim() : null;
      },
      // Priority 3: ID attribute
      () => {
        const el = document.getElementById('type-val');
        return el ? el.textContent.trim() : null;
      },
      // Priority 4: Text matching for "Type" field
      () => findFieldByLabel('type')
    ],

    status: [
      // Priority 1: Data testid
      () => {
        const el = document.querySelector('[data-testid*="status"]');
        return el ? el.textContent.trim() : null;
      },
      // Priority 3: ID attribute
      () => {
        const el = document.getElementById('status-val');
        return el ? el.textContent.trim() : null;
      },
      // Priority 4: Text matching
      () => findFieldByLabel('status')
    ],

    priority: [
      // Priority 1: Data testid
      () => {
        const el = document.querySelector('[data-testid*="priority"]');
        return el ? el.textContent.trim() : null;
      },
      // Priority 3: ID attribute
      () => {
        const el = document.getElementById('priority-val');
        return el ? el.textContent.trim() : null;
      },
      // Priority 4: Text matching
      () => findFieldByLabel('priority')
    ],

    assignee: [
      // Priority 1: Data testid
      () => {
        const el = document.querySelector('[data-testid*="assignee"]');
        return el ? el.textContent.trim() : null;
      },
      // Priority 3: ID attribute
      () => {
        const el = document.getElementById('assignee-val');
        return el ? el.textContent.trim() : null;
      },
      // Priority 4: Text matching
      () => findFieldByLabel('assignee')
    ],

    repositories: [
      // Custom field - try common patterns
      () => findFieldByLabel('repositories'),
      () => findFieldByLabel('repository'),
      () => findFieldByLabel('repo')
    ]
  };

  /**
   * Extract a field using cascading strategies
   */
  function extractField(fieldName) {
    const strategies = FIELD_STRATEGIES[fieldName];

    if (!strategies) {
      // console.warn(`No strategies defined for field: ${fieldName}`);
      return null;
    }

    for (let i = 0; i < strategies.length; i++) {
      try {
        const result = strategies[i]();
        if (result && result.length > 0) {
          // console.log(`Extracted ${fieldName} using strategy ${i + 1}:`, result);
          return result;
        }
      } catch (err) {
        // console.warn(`Strategy ${i + 1} failed for ${fieldName}:`, err);
      }
    }

    // console.warn(`All strategies failed for field: ${fieldName}`);
    return null;
  }

  /**
   * Find field value by searching for label text
   */
  function findFieldByLabel(labelText) {
    const normalizedLabel = labelText.toLowerCase();
    const labels = Array.from(document.querySelectorAll('label, strong, dt, th'));

    const matchingLabel = labels.find(el =>
      el.textContent.toLowerCase().trim() === normalizedLabel
    );

    if (!matchingLabel) {
      return null;
    }

    // Try different patterns to find the value
    // Pattern 1: Next sibling
    if (matchingLabel.nextElementSibling) {
      const text = matchingLabel.nextElementSibling.textContent.trim();
      if (text) return text;
    }

    // Pattern 2: Parent's next sibling (for dt/dd pattern)
    const parent = matchingLabel.parentElement;
    if (parent && parent.nextElementSibling) {
      const text = parent.nextElementSibling.textContent.trim();
      if (text) return text;
    }

    // Pattern 3: Closest row/field container
    const container = matchingLabel.closest('tr, .field-group, [role="group"]');
    if (container) {
      const valueEl = container.querySelector('.value, dd, td:not(:first-child), [data-testid*="value"]');
      if (valueEl) {
        const text = valueEl.textContent.trim();
        if (text) return text;
      }
    }

    return null;
  }

  /**
   * Extract HTML content and convert to plain text/markdown-ready format
   */
  function extractHtmlContent(element) {
    if (!element) return '';

    // Clone to avoid modifying the page
    const clone = element.cloneNode(true);

    // Remove script tags
    clone.querySelectorAll('script, style').forEach(el => el.remove());

    // Get the HTML content
    let html = clone.innerHTML;

    // Return both HTML and text for processing
    return html.trim();
  }

  // ============================================================================
  // PART 2: JIRA DATA EXTRACTION
  // ============================================================================

  // console.log('Starting Jira data extraction...');

  const data = {
    // Required fields
    ticketNumber: extractField('ticketNumber'),
    title: extractField('title'),
    description: extractField('description'),

    // Optional fields
    type: extractField('type'),
    status: extractField('status'),
    priority: extractField('priority'),
    assignee: extractField('assignee'),
    repositories: extractField('repositories'),

    // Metadata
    extractedAt: new Date().toISOString(),
    url: window.location.href
  };

  // Validate required fields
  const missingFields = [];
  if (!data.ticketNumber) missingFields.push('Ticket Number');
  if (!data.title) missingFields.push('Title');
  if (!data.description) missingFields.push('Description');

  if (missingFields.length > 0) {
    // console.error('Missing required fields:', missingFields);
    return {
      success: false,
      error: `Failed to extract required fields: ${missingFields.join(', ')}`,
      data: data
    };
  }

  // Check for missing optional fields
  const warnings = [];
  if (!data.type) warnings.push('Type field not found');
  if (!data.status) warnings.push('Status field not found');
  if (!data.priority) warnings.push('Priority field not found');
  if (!data.assignee) warnings.push('Assignee field not found');

  // console.log('Extraction complete:', data);

  return {
    success: true,
    data: data,
    warnings: warnings
  };
})();
