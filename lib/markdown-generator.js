// Convert extracted Jira data to Markdown format

/**
 * Convert extracted data to Markdown with YAML frontmatter
 * @param {Object} data - The extracted Jira ticket data
 * @returns {string} Markdown formatted content
 */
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
  parts.push(''); // Empty line after frontmatter

  // Add title
  parts.push(`# ${data.title || 'Untitled'}`);
  parts.push('');

  // Add description section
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

/**
 * Convert HTML content to Markdown
 * Basic implementation - handles common HTML elements
 * @param {string} html - HTML content
 * @returns {string} Markdown content
 */
function htmlToMarkdown(html) {
  if (!html) return '';

  let markdown = html;

  // Convert headers
  markdown = markdown.replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n');
  markdown = markdown.replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n');
  markdown = markdown.replace(/<h3[^>]*>(.*?)<\/h3>/gi, '### $1\n');
  markdown = markdown.replace(/<h4[^>]*>(.*?)<\/h4>/gi, '#### $1\n');
  markdown = markdown.replace(/<h5[^>]*>(.*?)<\/h5>/gi, '##### $1\n');
  markdown = markdown.replace(/<h6[^>]*>(.*?)<\/h6>/gi, '###### $1\n');

  // Convert bold
  markdown = markdown.replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**');
  markdown = markdown.replace(/<b[^>]*>(.*?)<\/b>/gi, '**$1**');

  // Convert italic
  markdown = markdown.replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*');
  markdown = markdown.replace(/<i[^>]*>(.*?)<\/i>/gi, '*$1*');

  // Convert underline (use emphasis as fallback)
  markdown = markdown.replace(/<u[^>]*>(.*?)<\/u>/gi, '_$1_');

  // Convert strikethrough
  markdown = markdown.replace(/<strike[^>]*>(.*?)<\/strike>/gi, '~~$1~~');
  markdown = markdown.replace(/<s[^>]*>(.*?)<\/s>/gi, '~~$1~~');
  markdown = markdown.replace(/<del[^>]*>(.*?)<\/del>/gi, '~~$1~~');

  // Convert code blocks
  markdown = markdown.replace(/<pre[^>]*><code[^>]*>(.*?)<\/code><\/pre>/gis, '```\n$1\n```\n');
  markdown = markdown.replace(/<pre[^>]*>(.*?)<\/pre>/gis, '```\n$1\n```\n');

  // Convert inline code
  markdown = markdown.replace(/<code[^>]*>(.*?)<\/code>/gi, '`$1`');

  // Convert links - use [\s\S] to match across newlines and handle nested HTML
  markdown = markdown.replace(/<a[^>]*href=["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi, (match, url, text) => {
    // Clean up any remaining HTML tags in link text
    const cleanText = text.replace(/<[^>]+>/g, '').trim();
    return `[${cleanText}](${url})`;
  });

  // Convert images
  markdown = markdown.replace(/<img[^>]*src=["']([^"']*)["'][^>]*alt=["']([^"']*)["'][^>]*\/?>/gi, '![$2]($1)');
  markdown = markdown.replace(/<img[^>]*src=["']([^"']*)["'][^>]*\/?>/gi, '![]($1)');

  // Convert unordered lists
  markdown = markdown.replace(/<ul[^>]*>(.*?)<\/ul>/gis, (match, content) => {
    const items = content.match(/<li[^>]*>(.*?)<\/li>/gis) || [];
    return items.map(item => {
      const text = item.replace(/<li[^>]*>(.*?)<\/li>/is, '$1').trim();
      return `- ${text}`;
    }).join('\n') + '\n';
  });

  // Convert ordered lists
  markdown = markdown.replace(/<ol[^>]*>(.*?)<\/ol>/gis, (match, content) => {
    const items = content.match(/<li[^>]*>(.*?)<\/li>/gis) || [];
    return items.map((item, index) => {
      const text = item.replace(/<li[^>]*>(.*?)<\/li>/is, '$1').trim();
      return `${index + 1}. ${text}`;
    }).join('\n') + '\n';
  });

  // Convert blockquotes
  markdown = markdown.replace(/<blockquote[^>]*>(.*?)<\/blockquote>/gis, (match, content) => {
    const lines = content.trim().split('\n');
    return lines.map(line => `> ${line.trim()}`).join('\n') + '\n';
  });

  // Convert horizontal rules
  markdown = markdown.replace(/<hr[^>]*\/?>/gi, '\n---\n');

  // Convert line breaks
  markdown = markdown.replace(/<br[^>]*\/?>/gi, '\n');

  // Convert paragraphs
  markdown = markdown.replace(/<p[^>]*>(.*?)<\/p>/gis, '$1\n\n');

  // Convert divs to line breaks (Jira often uses divs for paragraphs)
  markdown = markdown.replace(/<div[^>]*>(.*?)<\/div>/gis, '$1\n');

  // Remove remaining HTML tags
  markdown = markdown.replace(/<[^>]+>/g, '');

  // Decode HTML entities
  markdown = decodeHtmlEntities(markdown);

  // Clean up excessive line breaks
  markdown = markdown.replace(/\n{3,}/g, '\n\n');

  // Trim whitespace
  markdown = markdown.trim();

  return markdown;
}

/**
 * Decode common HTML entities
 * @param {string} text - Text with HTML entities
 * @returns {string} Decoded text
 */
function decodeHtmlEntities(text) {
  const entities = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&apos;': "'",
    '&nbsp;': ' ',
    '&#x2F;': '/',
    '&#x27;': "'",
    '&#x60;': '`'
  };

  return text.replace(/&[^;]+;/g, match => entities[match] || match);
}

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    generateMarkdown,
    htmlToMarkdown,
    decodeHtmlEntities
  };
}
