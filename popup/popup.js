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

    // TODO: Inject content scripts and extract data
    // For now, show placeholder
    showError('Content script injection not yet implemented. Next milestone will add this functionality.');

  } catch (err) {
    console.error('Extraction error:', err);
    showError('An unexpected error occurred: ' + err.message);
  }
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
