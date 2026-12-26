// What is allowed in this public repo. The rules in rules.js stop everything else.
// John says yes to a new file type, picture or large file before it is added here.

/** Text files. What is written in them is checked. */
export const TYPES = ['.js', '.json', '.md', '.css', '.html', '.txt'];

/** Text files without such an ending. */
export const NAMES = ['.gitignore', '.gitattributes', '.env.example', '.githooks/pre-push', 'LICENSE'];

/**
 * Pictures, fonts and files over 1 MB, one version at a time: `git hash-object <file>` gives the number.
 * Look at a picture before it is added, a screenshot has to show ABC 123. When a file is changed the old
 * number stays here, because the old version is still in the history.
 */
export const FILES = {
  'docs/sprangskiss-farg.webp': ['59022db1043201d36c21db2e9d5691caed356b97', 'c5137d23608c850f794834fccf6afde00dd9301b'],
  'docs/sprangskiss-linjer.webp': ['d06a58e7dc7b373898f01a340cd359fa7d396797', '9c1c821ee2fbd6008c8e46320321aae20b80eec0'],
  'site/favicon.svg': ['ff617ceecaa9808e7488716a3f1e68f94a062433', '4aeae67d2f8f889442fde2a3950bfd80e72b3ef5'],
  'site/fonts/barlow-400.woff2': ['3914af46036a03369558f46123f337ce0e8c5ce6'],
  'site/fonts/barlow-500.woff2': ['b1d06c6db025bd438736e9192a33569d353906c6'],
  'site/fonts/barlow-600.woff2': ['b1a019f9d0eb0043beac510d1c932e8bc58cbbcc'],
  'site/fonts/barlow-condensed-500.woff2': ['e30e2395f93890ed62beb172f637adb6f5e6cd31'],
  'site/fonts/barlow-condensed-600.woff2': ['da60c9a90e758f7924dfac415f24961ee74c59c9'],
};

/** Looks like a number plate without being one: the examples, and a gearbox oil. */
export const NOT_PLATES = /^(ABC.?12[3D]|BOT.350)$/;

/** Licences are the same text everywhere, also in Volvo's books. */
export const LICENCES = ['LICENSE', 'site/fonts/OFL.txt'];
