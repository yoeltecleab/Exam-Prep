/**
 * Utility to automatically fix common JSON errors and LaTeX issues
 * This is a BULLETPROOF fixer that handles AI-generated JSON with multiple issues
 */

export function fixInvalidJson(jsonText) {
  let fixed = jsonText.trim();

  // Step 1: Remove markdown code blocks if present
  fixed = fixed.replace(/^```json?\s*/i, '').replace(/```\s*$/, '');

  // Step 2: Remove comments (// or /* */)
  fixed = fixed.replace(/\/\/.*$/gm, '');
  fixed = fixed.replace(/\/\*[\s\S]*?\*\//g, '');

  // Step 3: Fix LaTeX backslashes - THE MOST IMPORTANT STEP
  fixed = fixLatexBackslashesRobust(fixed);

  // Step 4: Fix missing commas between array/object elements
  // Between } and { (objects in array)
  fixed = fixed.replace(/}\s*\n\s*{/g, '},\n{');
  // Between } and ] (last object in array)
  fixed = fixed.replace(/}\s*\n\s*]/g, '}\n]');
  // Between ] and {
  fixed = fixed.replace(/]\s*\n\s*{/g, '],\n{');

  // Step 5: Remove trailing commas before closing brackets/braces
  fixed = fixed.replace(/,(\s*[}\]])/g, '$1');

  // Step 6: Fix unescaped quotes in strings
  // This is tricky, but we can try to fix obvious cases
  fixed = fixUnescapedQuotes(fixed);

  // Step 7: Fix single quotes to double quotes (conservative approach)
  // Only in key-value contexts to avoid breaking strings
  fixed = fixed.replace(/:\s*'([^']*?)'/g, ': "$1"');

  // Step 8: Fix missing quotes around keys
  fixed = fixed.replace(/([{,]\s*)([a-zA-Z_][a-zA-Z0-9_]*)\s*:/g, '$1"$2":');

  return fixed;
}

function fixUnescapedQuotes(text) {
  // Fix unescaped quotes within string values (very conservative)
  // This looks for patterns like: "text with " more text"
  // and converts to: "text with \" more text"

  let result = text;

  // Pattern: "key": "value with " problem"
  // This is a simplified fix - full solution would require proper parsing
  result = result.replace(/"([^"]*?)":\s*"([^"]*?)"([^",}\]]*?)"([^"]*?)"/g, (match, key, val1, middle, val2) => {
    if (middle.trim() && !middle.includes(':')) {
      return `"${key}": "${val1}\\"${middle}\\"${val2}"`;
    }
    return match;
  });

  return result;
}

function fixLatexBackslashesRobust(text) {
  /**
   * BULLETPROOF approach: Fix ALL LaTeX backslashes in math contexts
   * Handles: $\gamma$, $\\gamma$, $\gamma < 1$, mixed cases, etc.
   */

  let result = text;

  // First, protect already-escaped backslashes
  result = result.replace(/\\\\/g, '___DOUBLE_BACKSLASH___');

  // Process all $...$ blocks (inline math)
  result = result.replace(/\$([^$]+)\$/g, (fullMatch, mathContent) => {
    // Within this math block, double any single backslash before a letter or special char
    const fixed = mathContent
      .replace(/___DOUBLE_BACKSLASH___/g, '\\\\')
      .replace(/\\([a-zA-Z{}()])/g, '\\\\$1');
    return `$${fixed}$`;
  });

  // Process all $$...$$ blocks (display math)
  result = result.replace(/\$\$([^$]+)\$\$/g, (fullMatch, mathContent) => {
    // Within this math block, double any single backslash before a letter or special char
    const fixed = mathContent
      .replace(/___DOUBLE_BACKSLASH___/g, '\\\\')
      .replace(/\\([a-zA-Z{}()])/g, '\\\\$1');
    return `$$${fixed}$$`;
  });

  // Restore any double backslashes outside math mode
  result = result.replace(/___DOUBLE_BACKSLASH___/g, '\\\\');

  return result;
}

/**
 * Parse text with markdown-like formatting
 * Supports: **bold**, *italic*, `code`, __underline__
 */
export function parseTextFormatting(text) {
  if (!text) return text;

  let result = String(text);

  // **bold**
  result = result.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

  // *italic* (but not if it's part of **)
  result = result.replace(/(?<!\*)\*([^*]+?)\*(?!\*)/g, '<em>$1</em>');

  // __underline__
  result = result.replace(/__(.+?)__/g, '<u>$1</u>');

  // `code`
  result = result.replace(/`(.+?)`/g, '<code class="bg-slate-800 px-1 py-0.5 rounded text-sm">$1</code>');

  return result;
}

/**
 * Try to parse JSON with automatic fixing
 * Uses multiple strategies and attempts
 */
export function parseJsonSafely(jsonText) {
  if (!jsonText || !jsonText.trim()) {
    throw new Error('Empty JSON text provided');
  }

  // Strategy 1: Try parsing as-is
  try {
    return JSON.parse(jsonText);
  } catch (e) {
    console.log('Initial parse failed:', e.message);
  }

  // Strategy 2: Apply standard fixes
  try {
    const fixed = fixInvalidJson(jsonText);
    console.log('Applied standard fixes, trying parse...');
    return JSON.parse(fixed);
  } catch (e) {
    console.log('Standard fixes failed:', e.message);
  }

  // Strategy 3: Try aggressive fixes
  try {
    let aggressive = fixInvalidJson(jsonText);

    // Additional aggressive fixes
    // Remove any non-JSON content before first [ or {
    const startMatch = aggressive.match(/^[^[{]*([[{])/);
    if (startMatch) {
      aggressive = aggressive.substring(aggressive.indexOf(startMatch[1]));
    }

    // Remove any non-JSON content after last ] or }
    const endMatch = aggressive.match(/([\]}])[^\]}]*$/);
    if (endMatch) {
      const lastIndex = aggressive.lastIndexOf(endMatch[1]);
      aggressive = aggressive.substring(0, lastIndex + 1);
    }

    console.log('Applied aggressive fixes, trying parse...');
    return JSON.parse(aggressive);
  } catch (e) {
    console.error('All parse attempts failed:', e.message);
    throw new Error(`Could not parse JSON even after fixes: ${e.message}`);
  }
}

