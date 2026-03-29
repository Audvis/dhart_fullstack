import DOMPurify from 'isomorphic-dompurify';

/**
 * Sanitize HTML to prevent XSS attacks
 * Uses DOMPurify to remove potentially malicious code
 */
export function sanitizeHTML(dirty: string): string {
  if (!dirty) {
    return '';
  }

  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: [
      'p',
      'br',
      'strong',
      'em',
      'u',
      'h1',
      'h2',
      'h3',
      'h4',
      'h5',
      'h6',
      'ul',
      'ol',
      'li',
      'a',
      'img',
      'blockquote',
      'code',
      'pre',
      'table',
      'thead',
      'tbody',
      'tr',
      'th',
      'td',
      'div',
      'span',
    ],
    ALLOWED_ATTR: ['href', 'target', 'rel', 'src', 'alt', 'title', 'class', 'id'],
    ALLOW_DATA_ATTR: false,
    KEEP_CONTENT: true,
  });
}

/**
 * Sanitize HTML for short descriptions (more restrictive)
 */
export function sanitizeShortDescription(dirty: string): string {
  if (!dirty) {
    return '';
  }

  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'a'],
    ALLOWED_ATTR: ['href', 'target', 'rel'],
    ALLOW_DATA_ATTR: false,
    KEEP_CONTENT: true,
  });
}

/**
 * Sanitize Gutenberg HTML content from WordPress
 * Expanded allowlist for rendered Gutenberg blocks (figures, embeds, media, etc.)
 */
export function sanitizeGutenbergHTML(dirty: string): string {
  if (!dirty) {
    return '';
  }

  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: [
      // Text
      'p',
      'br',
      'strong',
      'em',
      'u',
      's',
      'del',
      'ins',
      'mark',
      'small',
      'sub',
      'sup',
      'h1',
      'h2',
      'h3',
      'h4',
      'h5',
      'h6',
      // Lists
      'ul',
      'ol',
      'li',
      // Links & images
      'a',
      'img',
      // Blocks & layout
      'div',
      'span',
      'section',
      'article',
      'aside',
      'header',
      'footer',
      'nav',
      'main',
      'figure',
      'figcaption',
      'picture',
      'source',
      // Media
      'iframe',
      'video',
      'audio',
      // Tables
      'table',
      'thead',
      'tbody',
      'tfoot',
      'tr',
      'th',
      'td',
      'caption',
      'colgroup',
      'col',
      // Code
      'code',
      'pre',
      'kbd',
      'samp',
      'var',
      // Quotes
      'blockquote',
      'cite',
      'q',
      // Interactive
      'details',
      'summary',
      // Separators
      'hr',
    ],
    ALLOWED_ATTR: [
      'href',
      'target',
      'rel',
      'src',
      'alt',
      'title',
      'class',
      'id',
      'style',
      'width',
      'height',
      // Media
      'controls',
      'autoplay',
      'loop',
      'muted',
      'preload',
      'poster',
      'type',
      // Images
      'loading',
      'decoding',
      'srcset',
      'sizes',
      // Iframes
      'frameborder',
      'allowfullscreen',
      'allow',
      'sandbox',
      // Accessibility
      'role',
      'aria-label',
      'aria-hidden',
      'aria-describedby',
      'aria-labelledby',
      // Tables
      'colspan',
      'rowspan',
      'scope',
      // Open state
      'open',
    ],
    ALLOW_DATA_ATTR: true,
    KEEP_CONTENT: true,
    ADD_TAGS: ['iframe'],
    ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'sandbox'],
  });
}

/**
 * Strip all HTML tags (for plain text)
 */
export function stripHTML(dirty: string): string {
  if (!dirty) {
    return '';
  }

  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: [],
    KEEP_CONTENT: true,
  });
}

/**
 * Strip all HTML tags and decode HTML entities for safe plain-text rendering.
 * Use this for titles and other fields that should never contain HTML markup.
 */
export function stripHTMLTags(html: string): string {
  if (!html) {
    return '';
  }

  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&nbsp;/g, ' ');
}
