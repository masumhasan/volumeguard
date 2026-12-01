/**
 * Streaming services that protect their audio with DRM, so only compatibility mode (tab capture)
 * can level them. The popup offers compatibility mode on these hosts straight away instead of
 * waiting for a video to be detected as protected.
 */
const STREAMING_DOMAINS: readonly string[] = [
  'netflix.com',
  'primevideo.com',
  'disneyplus.com',
  'hotstar.com',
  'max.com',
  'hbomax.com',
  'hulu.com',
  'peacocktv.com',
  'paramountplus.com',
  'tv.apple.com',
  'crunchyroll.com',
  'sonyliv.com',
  'zee5.com',
  'jiocinema.com',
  'mubi.com',
];

/** Prime Video also plays on the Amazon stores (amazon.com, amazon.co.uk, amazon.in, ...). */
const AMAZON_STORE = /(^|\.)amazon\.(com|co\.[a-z]{2}|com\.[a-z]{2}|[a-z]{2})$/;

export function isStreamingHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return (
    AMAZON_STORE.test(host) ||
    STREAMING_DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`))
  );
}
