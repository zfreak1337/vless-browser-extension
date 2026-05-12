export interface VlessConfig {
  uuid: string;
  address: string;
  port: number;
  security: string;
  requestHost?: string;
  path?: string;
  type?: string;
  sni?: string;
  fp?: string;
  pbk?: string;
  sid?: string;
  flow?: string;
  name?: string;
}

export function parseVless(url: string): VlessConfig | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'vless:') return null;

    const uuid = parsed.username;
    const address = parsed.hostname;
    const port = parseInt(parsed.port);
    const params = new URLSearchParams(parsed.search);
    const name = decodeURIComponent(parsed.hash.substring(1));

    return {
      uuid,
      address,
      port,
      security: params.get('security') || 'none',
      type: params.get('type') || 'tcp',
      requestHost: params.get('host') || '',
      path: params.get('path') || '',
      sni: params.get('sni') || '',
      fp: params.get('fp') || '',
      pbk: params.get('pbk') || '',
      sid: params.get('sid') || '',
      flow: params.get('flow') || '',
      name
    };
  } catch (e) {
    console.error('Failed to parse VLESS URL:', e);
    return null;
  }
}
