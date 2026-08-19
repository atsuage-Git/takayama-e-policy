/**
 * Extract leading number from filename or first number encountered
 * Examples:
 * "1.jpg" -> 1
 * "02_page.png" -> 2
 * "10_chapter.webp" -> 10
 * "page_03.jpg" -> 3
 * "001-cover.png" -> 1
 */
export function extractLeadingNumber(filename: string, fallbackIndex: number = 999999): number {
  // Strip file extension first
  const nameWithoutExt = filename.replace(/\.[^/.]+$/, '').trim();

  // 1. Try leading numbers: e.g. "01_xxx", "2-xxx", "10 xxx"
  const leadingMatch = nameWithoutExt.match(/^(\d+)/);
  if (leadingMatch) {
    const num = parseInt(leadingMatch[1], 10);
    if (!isNaN(num)) return num;
  }

  // 2. Try numbers preceded by common prefixes like "p", "page", "img", "_", "-"
  const prefixedMatch = nameWithoutExt.match(/(?:p|page|img|image|vol|ch)?[_-]?(\d+)/i);
  if (prefixedMatch && prefixedMatch[1]) {
    const num = parseInt(prefixedMatch[1], 10);
    if (!isNaN(num)) return num;
  }

  // 3. Try any first sequence of digits in filename
  const anyDigitsMatch = nameWithoutExt.match(/(\d+)/);
  if (anyDigitsMatch) {
    const num = parseInt(anyDigitsMatch[1], 10);
    if (!isNaN(num)) return num;
  }

  // Fallback to given index + 10000 to preserve insertion order at the end
  return 10000 + fallbackIndex;
}

/**
 * Sorts file names or page items by extracted number ascending,
 * using natural alphanumeric sort for ties.
 */
export function sortPagesByLeadingNumber<T extends { name: string; extractedNumber?: number }>(
  items: T[]
): T[] {
  return [...items].sort((a, b) => {
    const numA = a.extractedNumber !== undefined ? a.extractedNumber : extractLeadingNumber(a.name);
    const numB = b.extractedNumber !== undefined ? b.extractedNumber : extractLeadingNumber(b.name);

    if (numA !== numB) {
      return numA - numB;
    }

    // Natural sort fallback for ties
    return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
  });
}
