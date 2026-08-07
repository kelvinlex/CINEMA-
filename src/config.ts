export const RENDER_PUBLIC_SERVER = 'https://cinema-bwu8.onrender.com';

export function getServerBaseUrl(): string {
  if (typeof window !== 'undefined') {
    // Check if running inside Capacitor Android app or webview
    const isCapacitor = !!(window as any).Capacitor;
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    
    // In Capacitor Android WebView, hostname is localhost. Connect directly to Render public server!
    if (isCapacitor || isLocalhost) {
      return RENDER_PUBLIC_SERVER;
    }
    return `${window.location.protocol}//${window.location.host}`;
  }
  return RENDER_PUBLIC_SERVER;
}

export function getWsUrl(): string {
  const baseUrl = getServerBaseUrl();
  const wsProtocol = baseUrl.startsWith('https') ? 'wss:' : 'ws:';
  const host = baseUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
  return `${wsProtocol}//${host}/ws`;
}
