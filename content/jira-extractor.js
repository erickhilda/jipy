// Main Jira data extraction content script
// This script runs in the page context and extracts ticket data

// This will be injected dynamically, so selector-strategies.js must be loaded first

/**
 * Extract all Jira ticket data from the current page
 * @returns {Object} Extracted ticket data
 */
(function extractJiraData() {
  console.log('Starting Jira data extraction...');

  // Check if extractField is available
  if (typeof extractField === 'undefined') {
    console.error('extractField function not found. Selector strategies may not be loaded.');
    return {
      success: false,
      error: 'Selector strategies not loaded. Please try again.',
      data: null
    };
  }

  console.log(extractField);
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
    console.error('Missing required fields:', missingFields);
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

  console.log('Extraction complete:', data);

  return {
    success: true,
    data: data,
    warnings: warnings
  };
})(); // Immediately invoke and return the result
