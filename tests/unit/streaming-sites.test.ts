import { describe, expect, it } from 'vitest';
import { isStreamingHost } from '../../src/shared/streaming-sites';

describe('isStreamingHost', () => {
  it('recognises streaming services and their subdomains', () => {
    for (const host of [
      'www.netflix.com',
      'netflix.com',
      'www.primevideo.com',
      'www.hotstar.com',
    ]) {
      expect(isStreamingHost(host)).toBe(true);
    }
    for (const host of [
      'www.amazon.com',
      'www.amazon.co.uk',
      'www.amazon.in',
      'www.amazon.com.br',
    ]) {
      expect(isStreamingHost(host)).toBe(true);
    }
  });

  it('does not match look-alike or unrelated hosts', () => {
    for (const host of ['notnetflix.com', 'netflix.com.evil.io', 'example.com', 'amazonaws.com']) {
      expect(isStreamingHost(host)).toBe(false);
    }
  });
});
