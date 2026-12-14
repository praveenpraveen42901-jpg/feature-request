/**
 * Normalizes a feature request title for global duplicate detection:
 * 1. Unicode NFKC normalization
 * 2. Trim leading and trailing whitespace
 * 3. Collapse multiple consecutive whitespace characters into a single space
 * 4. Convert to lowercase
 *
 * @param {string} title
 * @returns {string}
 */
function normalizeTitle(title) {
  if (typeof title !== 'string') {
    return '';
  }
  return title
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

module.exports = normalizeTitle;
