// Derives Android version data from a release tag (vX.Y.Z or vX.Y.Z-rc.N).
// Usage: node scripts/version-from-tag.mjs v1.2.3   (or env GITHUB_REF_NAME)
// Prints key=value lines ready to append to $GITHUB_OUTPUT:
//   version_name=1.2.3
//   version_code=10203
//   prerelease=false
//   apk_name=impostor-1.2.3.apk
// Invalid tag: message on stderr, exit code 1.
import { pathToFileURL } from 'node:url';

// No leading zeros (except a lone 0), as in semver.
const NUMBER = '(0|[1-9]\\d*)';
const TAG_PATTERN = new RegExp(`^v${NUMBER}\\.${NUMBER}\\.${NUMBER}(?:-rc\\.([1-9]\\d*))?$`);

const MAX_MAJOR = 2099;
const MAX_MINOR_PATCH = 99;

/**
 * @typedef {object} TagVersion
 * @property {string} versionName  e.g. "1.2.3" or "0.1.0-rc.1"
 * @property {number} versionCode  major*10000 + minor*100 + patch
 * @property {boolean} prerelease  true for -rc.N tags
 * @property {string} apkName      e.g. "impostor-1.2.3.apk"
 */

/**
 * Parses a release tag. Throws an Error with a readable message on invalid input.
 *
 * versionCode ignores the -rc.N suffix, so rc.1, rc.2 and the final release of the same
 * X.Y.Z share one versionCode. That is intended: Android installs an APK over another with
 * an equal versionCode (same signing key), so rc.2 installs over rc.1 and the final over
 * both. Only going down in versionCode is refused.
 *
 * @param {string} tag
 * @returns {TagVersion}
 */
export function parseTag(tag) {
  const match = TAG_PATTERN.exec(tag);
  if (!match) {
    throw new Error(
      `Invalid tag "${tag}": expected vX.Y.Z or vX.Y.Z-rc.N (no leading zeros, N >= 1), e.g. v1.2.3 or v0.1.0-rc.1`,
    );
  }
  const [, majorText, minorText, patchText, rcText] = match;
  const major = Number(majorText);
  const minor = Number(minorText);
  const patch = Number(patchText);
  if (major > MAX_MAJOR) {
    throw new Error(`Invalid tag "${tag}": major must be <= ${MAX_MAJOR}`);
  }
  if (minor > MAX_MINOR_PATCH || patch > MAX_MINOR_PATCH) {
    throw new Error(`Invalid tag "${tag}": minor and patch must be <= ${MAX_MINOR_PATCH} (versionCode = major*10000 + minor*100 + patch)`);
  }
  const versionCode = major * 10000 + minor * 100 + patch;
  if (versionCode < 1) {
    throw new Error(`Invalid tag "${tag}": versionCode must be >= 1, so v0.0.0 is not allowed`);
  }
  const versionName = `${major}.${minor}.${patch}${rcText === undefined ? '' : `-rc.${rcText}`}`;
  return {
    versionName,
    versionCode,
    prerelease: rcText !== undefined,
    apkName: `impostor-${versionName}.apk`,
  };
}

/**
 * @param {TagVersion} version
 * @returns {string}
 */
export function formatOutput(version) {
  return [
    `version_name=${version.versionName}`,
    `version_code=${version.versionCode}`,
    `prerelease=${version.prerelease}`,
    `apk_name=${version.apkName}`,
  ].join('\n');
}

const invokedDirectly = process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  const tag = process.argv[2] ?? process.env.GITHUB_REF_NAME;
  if (!tag) {
    console.error('Usage: node scripts/version-from-tag.mjs <tag>  (or set GITHUB_REF_NAME)');
    process.exit(1);
  }
  try {
    console.log(formatOutput(parseTag(tag)));
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}
