import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { formatOutput, parseTag } from './version-from-tag.mjs';

const SCRIPT = fileURLToPath(new URL('./version-from-tag.mjs', import.meta.url));

describe('parseTag', () => {
  it('parses a plain release tag', () => {
    expect(parseTag('v1.2.3')).toEqual({
      versionName: '1.2.3',
      versionCode: 10203,
      prerelease: false,
      apkName: 'impostor-1.2.3.apk',
    });
  });

  it('parses an rc tag as prerelease and keeps the suffix in the name', () => {
    expect(parseTag('v0.1.0-rc.1')).toEqual({
      versionName: '0.1.0-rc.1',
      versionCode: 100,
      prerelease: true,
      apkName: 'impostor-0.1.0-rc.1.apk',
    });
  });

  it('gives rc builds of one version the same versionCode as the final release', () => {
    expect(parseTag('v2.0.0-rc.2').versionCode).toBe(parseTag('v2.0.0').versionCode);
    expect(parseTag('v2.0.0').versionCode).toBe(20000);
  });

  it('accepts multi-digit rc numbers', () => {
    expect(parseTag('v1.0.0-rc.12').versionName).toBe('1.0.0-rc.12');
  });

  it('accepts the boundaries 99 for minor and patch and 2099 for major', () => {
    expect(parseTag('v1.99.99').versionCode).toBe(19999);
    expect(parseTag('v2099.0.0').versionCode).toBe(20_990_000);
  });

  it('accepts the smallest valid version', () => {
    expect(parseTag('v0.0.1').versionCode).toBe(1);
  });

  it.each(['v1.100.0', 'v1.0.100', 'v2100.0.0'])('rejects out-of-range part in %s', (tag) => {
    expect(() => parseTag(tag)).toThrow(/must be <=/);
  });

  it('rejects v0.0.0 (versionCode 0)', () => {
    expect(() => parseTag('v0.0.0')).toThrow(/versionCode must be >= 1/);
  });

  it.each([
    '1.2.3',
    'v1.2',
    'v1.2.3.4',
    'v1.2.3-beta',
    'v1.2.3-rc',
    'v1.2.3-rc.0',
    'v1.2.3-rc.01',
    'v1.2.3-RC.1',
    'v1.2.3+build',
    'v01.2.3',
    'v1.02.3',
    'v1.2.03',
    'V1.2.3',
    ' v1.2.3',
    'v1.2.3 ',
    'refs/tags/v1.2.3',
    '',
  ])('rejects malformed tag %j', (tag) => {
    expect(() => parseTag(tag)).toThrow(/Invalid tag/);
  });
});

describe('formatOutput', () => {
  it('prints GITHUB_OUTPUT lines', () => {
    expect(formatOutput(parseTag('v0.1.0-rc.1'))).toBe(
      ['version_name=0.1.0-rc.1', 'version_code=100', 'prerelease=true', 'apk_name=impostor-0.1.0-rc.1.apk'].join('\n'),
    );
  });
});

describe('CLI', () => {
  const env = { ...process.env, GITHUB_REF_NAME: '' };

  it('prints the outputs for a tag argument', () => {
    const out = execFileSync(process.execPath, [SCRIPT, 'v1.2.3'], { encoding: 'utf8', env });
    expect(out).toBe('version_name=1.2.3\nversion_code=10203\nprerelease=false\napk_name=impostor-1.2.3.apk\n');
  });

  it('falls back to GITHUB_REF_NAME', () => {
    const out = execFileSync(process.execPath, [SCRIPT], {
      encoding: 'utf8',
      env: { ...env, GITHUB_REF_NAME: 'v0.1.0-rc.1' },
    });
    expect(out).toContain('version_name=0.1.0-rc.1\n');
  });

  it('exits with 1 and a stderr message for an invalid tag', () => {
    const result = spawnSync(process.execPath, [SCRIPT, 'v1.2'], { encoding: 'utf8', env });
    expect(result.status).toBe(1);
    expect(result.stdout).toBe('');
    expect(result.stderr).toMatch(/Invalid tag "v1.2"/);
  });

  it('exits with 1 when no tag is given', () => {
    const result = spawnSync(process.execPath, [SCRIPT], { encoding: 'utf8', env });
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/Usage/);
  });
});
