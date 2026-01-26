// Popup orchestration
// This file coordinates the extraction flow and UI updates

// Import utilities (will be loaded via manifest)
// const { isJiraTicketPage, sanitizeFilename } = window.utils || {};

// DOM elements
let elements = {};

// Initialize popup
document.addEventListener('DOMContentLoaded', async () => {
  // Cache DOM elements
  elements = {
    loading: document.getElementById('loading'),
    error: document.getElementById('error'),
    errorText: document.getElementById('error-text'),
    success: document.getElementById('success'),
    warning: document.getElementById('warning'),
    warningText: document.getElementById('warning-text'),
    notJira: document.getElementById('not-jira'),
    filename: document.getElementById('filename'),
    markdownPreview: document.getElementById('markdown-preview'),
    copyBtn: document.getElementById('copy-btn'),
    downloadBtn: document.getElementById('download-btn')
  };

  // Set up event listeners
  elements.copyBtn.addEventListener('click', handleCopy);
  elements.downloadBtn.addEventListener('click', handleDownload);

  // Start extraction process
  await extractAndDisplay();
});

// Main extraction flow
async function extractAndDisplay() {
  try {
    showView('loading');

    // Get current tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab || !tab.url) {
      showError('Unable to access current tab');
      return;
    }

    // Check if on Jira page
    if (!isJiraPage(tab.url)) {
      showView('not-jira');
      return;
    }

    // Inject content scripts and extract data
    const extractionResult = await injectAndExtract(tab.id);

    if (!extractionResult.success) {
      showError(extractionResult.error || 'Failed to extract ticket data');
      return;
    }

    // Generate markdown
    const markdown = await generateMarkdownFromData(extractionResult.data);

    // Generate filename
    const filename = generateFilename(extractionResult.data.ticketNumber);

    // Display the result
    displayMarkdown({
      filename: filename,
      warnings: extractionResult.warnings || []
    }, markdown);

  } catch (err) {
    console.error('Extraction error:', err);

    // Provide helpful error messages
    if (err.message.includes('Cannot access')) {
      showError('Please refresh the page and try again. The extension needs permission to access this page.');
    } else if (err.message.includes('Jira page structure')) {
      showError('Unable to extract ticket data. The Jira page structure may have changed. Please try refreshing the page.');
    } else {
      showError('An unexpected error occurred: ' + err.message);
    }
  }
}

// Inject content scripts and extract data
async function injectAndExtract(tabId) {
  try {
    // Inject both scripts together to ensure they share the same execution context
    // Files are executed in order: selector-strategies.js first, then jira-extractor.js
    const results = await chrome.scripting.executeScript({
      target: { tabId: tabId },
      files: [
        'content/selector-strategies.js',
        'content/jira-extractor.js'
      ]
    });

    // Get the result from the last injected script (jira-extractor.js)
    if (results && results.length > 0) {
      // The last result will be from jira-extractor.js
      const extractorResult = results[results.length - 1];

      if (extractorResult && extractorResult.result) {
        return extractorResult.result;
      }
    }

    throw new Error('No data returned from extraction script');

  } catch (err) {
    console.error('Script injection failed:', err);
    throw new Error('Failed to inject content scripts: ' + err.message);
  }
}

// Generate markdown from extracted data
async function generateMarkdownFromData(data) {
  // Load markdown generator functions
  // Since we can't import modules directly in popup context,
  // we'll inline the markdown generation here

  return generateMarkdown(data);
}

// Inline markdown generation (copied from lib/markdown-generator.js)
function generateMarkdown(data) {
  const parts = [];

  // Generate YAML frontmatter
  parts.push('---');
  parts.push(`ticket: ${data.ticketNumber || 'Unknown'}`);

  if (data.type) {
    parts.push(`type: ${data.type}`);
  }

  if (data.status) {
    parts.push(`status: ${data.status}`);
  }

  if (data.priority) {
    parts.push(`priority: ${data.priority}`);
  }

  if (data.assignee) {
    parts.push(`assignee: ${data.assignee}`);
  }

  if (data.repositories) {
    parts.push(`repositories: ${data.repositories}`);
  }

  parts.push('---');
  parts.push('');

  // Add title
  parts.push(`# ${data.title || 'Untitled'}`);
  parts.push('');

  // Add description
  parts.push('## Description');
  parts.push('');

  if (data.description) {
    const markdownDescription = htmlToMarkdown(data.description);
    parts.push(markdownDescription);
  } else {
    parts.push('_No description provided_');
  }

  parts.push('');

  return parts.join('\n');
}

// Convert HTML to Markdown (basic implementation)
function htmlToMarkdown(html) {
  if (!html) return '';

  let markdown = html;

  // Convert headers
  markdown = markdown.replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n');
  markdown = markdown.replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n');
  markdown = markdown.replace(/<h3[^>]*>(.*?)<\/h3>/gi, '### $1\n');
  markdown = markdown.replace(/<h4[^>]*>(.*?)<\/h4>/gi, '#### $1\n');

  // Convert bold
  markdown = markdown.replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**');
  markdown = markdown.replace(/<b[^>]*>(.*?)<\/b>/gi, '**$1**');

  // Convert italic
  markdown = markdown.replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*');
  markdown = markdown.replace(/<i[^>]*>(.*?)<\/i>/gi, '*$1*');

  // Convert code
  markdown = markdown.replace(/<code[^>]*>(.*?)<\/code>/gi, '`$1`');

  // Convert links
  markdown = markdown.replace(/<a[^>]*href=["']([^"']*)["'][^>]*>(.*?)<\/a>/gi, '[$2]($1)');

  // Convert lists
  markdown = markdown.replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n');
  markdown = markdown.replace(/<ul[^>]*>|<\/ul>/gi, '\n');
  markdown = markdown.replace(/<ol[^>]*>|<\/ol>/gi, '\n');

  // Convert line breaks
  markdown = markdown.replace(/<br[^>]*\/?>/gi, '\n');

  // Convert paragraphs
  markdown = markdown.replace(/<p[^>]*>(.*?)<\/p>/gi, '$1\n\n');

  // Convert divs to line breaks
  markdown = markdown.replace(/<div[^>]*>(.*?)<\/div>/gi, '$1\n');

  // Remove remaining HTML tags
  markdown = markdown.replace(/<[^>]+>/g, '');

  // Decode HTML entities
  markdown = markdown
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');

  // Clean up excessive line breaks
  markdown = markdown.replace(/\n{3,}/g, '\n\n');

  return markdown.trim();
}

// Generate safe filename
function generateFilename(ticketNumber) {
  if (!ticketNumber) return 'ticket.md';

  // Sanitize the ticket number
  const sanitized = ticketNumber
    .replace(/[<>:"/\\|?*]/g, '-')
    .replace(/\s+/g, '-')
    .trim();

  return `${sanitized}.md`;
}

// Check if URL is a Jira ticket page
function isJiraPage(url) {
  // Match patterns like:
  // - https://company.atlassian.net/browse/PROJ-123
  // - https://jira.company.com/browse/PROJ-123
  const jiraPattern = /\/browse\/[A-Z]+-\d+/;
  return jiraPattern.test(url);
}

// Display markdown preview
function displayMarkdown(data, markdown) {
  elements.filename.textContent = data.filename;
  elements.markdownPreview.value = markdown;

  // Store data for copy/download
  elements.markdownPreview.dataset.markdown = markdown;
  elements.markdownPreview.dataset.filename = data.filename;

  // Show warnings if any fields are missing
  if (data.warnings && data.warnings.length > 0) {
    elements.warningText.textContent = data.warnings.join(' ');
    elements.warning.classList.remove('hidden');
  }

  showView('success');
}

// Copy to clipboard
async function handleCopy() {
  const markdown = elements.markdownPreview.dataset.markdown;

  try {
    // Try modern clipboard API first
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(markdown);
    } else {
      // Fallback for older browsers
      elements.markdownPreview.select();
      document.execCommand('copy');
    }

    showButtonFeedback(elements.copyBtn, 'Copied!');
  } catch (err) {
    console.error('Copy failed:', err);
    showError('Failed to copy to clipboard');
  }
}

// Download markdown file
function handleDownload() {
  const markdown = elements.markdownPreview.dataset.markdown;
  const filename = elements.markdownPreview.dataset.filename;

  try {
    // Create blob and download
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    // Clean up
    URL.revokeObjectURL(url);

    showButtonFeedback(elements.downloadBtn, 'Downloaded!');
  } catch (err) {
    console.error('Download failed:', err);
    showError('Failed to download file');
  }
}

// Show temporary button feedback
function showButtonFeedback(button, message) {
  button.classList.add('showing-feedback');
  const feedbackEl = button.querySelector('.btn-feedback');
  feedbackEl.textContent = message;
  feedbackEl.classList.remove('hidden');

  setTimeout(() => {
    button.classList.remove('showing-feedback');
    feedbackEl.classList.add('hidden');
  }, 2000);
}

// UI state management
function showView(viewName) {
  // Hide all views
  elements.loading.classList.add('hidden');
  elements.error.classList.add('hidden');
  elements.success.classList.add('hidden');
  elements.notJira.classList.add('hidden');
  elements.warning.classList.add('hidden');

  // Show requested view
  if (viewName === 'loading') {
    elements.loading.classList.remove('hidden');
  } else if (viewName === 'error') {
    elements.error.classList.remove('hidden');
  } else if (viewName === 'success') {
    elements.success.classList.remove('hidden');
  } else if (viewName === 'not-jira') {
    elements.notJira.classList.remove('hidden');
  }
}

function showError(message) {
  elements.errorText.textContent = message;
  showView('error');
}
