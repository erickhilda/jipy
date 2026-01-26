// Utility functions for the extension

/**
 * Check if URL is a Jira ticket page
 * @param {string} url - The URL to check
 * @returns {boolean}
 */
function isJiraTicketPage(url) {
  if (!url) return false;

  // Match patterns like:
  // - https://company.atlassian.net/browse/PROJ-123
  // - https://jira.company.com/browse/PROJ-123
  // - http://jira.internal/browse/PROJ-123
  const jiraPattern = /\/browse\/[A-Z]+-\d+/;
  return jiraPattern.test(url);
}

/**
 * Sanitize filename to be safe for all operating systems
 * @param {string} filename - The filename to sanitize
 * @returns {string}
 */
function sanitizeFilename(filename) {
  if (!filename) return 'ticket.md';

  // Remove or replace invalid characters
  // Windows: < > : " / \ | ? *
  // Also remove leading/trailing spaces and dots
  return filename
    .replace(/[<>:"/\\|?*]/g, '-')
    .replace(/\s+/g, '-')
    .replace(/^[.\s]+|[.\s]+$/g, '')
    .substring(0, 255); // Max filename length
}

/**
 * Generate filename from ticket number
 * @param {string} ticketNumber - The ticket number (e.g., "PROJ-123")
 * @returns {string}
 */
function generateFilename(ticketNumber) {
  if (!ticketNumber) return 'ticket.md';

  const sanitized = sanitizeFilename(ticketNumber);
  return `${sanitized}.md`;
}

/**
 * Escape special characters for markdown
 * @param {string} text - Text to escape
 * @returns {string}
 */
function escapeMarkdown(text) {
  if (!text) return '';

  // Escape markdown special characters, but not in code blocks
  return text
    .replace(/\\/g, '\\\\')
    .replace(/`/g, '\\`')
    .replace(/\*/g, '\\*')
    .replace(/_/g, '\\_')
    .replace(/\{/g, '\\{')
    .replace(/\}/g, '\\}')
    .replace(/\[/g, '\\[')
    .replace(/\]/g, '\\]')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/#/g, '\\#')
    .replace(/\+/g, '\\+')
    .replace(/-/g, '\\-')
    .replace(/\./g, '\\.')
    .replace(/!/g, '\\!');
}

/**
 * Validate extracted data
 * @param {Object} data - The extracted data
 * @returns {Object} Validation result with isValid and errors
 */
function validateData(data) {
  const errors = [];

  if (!data) {
    return { isValid: false, errors: ['No data provided'] };
  }

  if (!data.ticketNumber || typeof data.ticketNumber !== 'string') {
    errors.push('Invalid or missing ticket number');
  }

  if (!data.title || typeof data.title !== 'string') {
    errors.push('Invalid or missing title');
  }

  if (!data.description) {
    errors.push('Missing description');
  }

  return {
    isValid: errors.length === 0,
    errors: errors
  };
}

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    isJiraTicketPage,
    sanitizeFilename,
    generateFilename,
    escapeMarkdown,
    validateData
  };
}
