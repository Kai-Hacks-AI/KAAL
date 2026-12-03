import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const fields = ['repository', 'registry', 'releaseTagPattern', 'prereleaseDistTag'];

export function readPublishingConfig(consumerRoot) {
  if (typeof consumerRoot !== 'string' || !consumerRoot.trim()) {
    throw new TypeError('An explicit consumer root is required');
  }
  const path = resolve(consumerRoot, '.kaal', 'config', 'publishing.json');
  const policy = JSON.parse(readFileSync(path, 'utf8'));
  for (const field of fields) {
    if (typeof policy?.[field] !== 'string' || !policy[field].trim()) {
      throw new Error(`Invalid or missing ${field} in ${path}`);
    }
  }
  if (!policy.releaseTagPattern.startsWith('refs/tags/')) {
    throw new Error(`Expected a full tag ref pattern in ${path}`);
  }
  if (new URL(policy.registry).protocol !== 'https:') {
    throw new Error(`Expected an HTTPS registry in ${path}`);
  }
  return { path, policy };
}
