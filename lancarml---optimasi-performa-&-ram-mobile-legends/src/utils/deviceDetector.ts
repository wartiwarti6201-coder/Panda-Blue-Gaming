import { DeviceSnapshot, RamTier } from '../types/optimizer';

interface NetworkInfoLike {
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
}

interface BatteryManagerLike {
  level: number;
  charging: boolean;
}

interface NavigatorExtended extends Navigator {
  deviceMemory?: number;
  connection?: NetworkInfoLike;
  mozConnection?: NetworkInfoLike;
  webkitConnection?: NetworkInfoLike;
  getBattery?: () => Promise<BatteryManagerLike>;
}

function getWebGlRenderer(): string | null {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl') ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);
    if (!gl) return null;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (ext) {
      const renderer = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
      if (typeof renderer === 'string' && renderer.trim().length > 0) {
        return renderer.replace(/ANGLE \((.+)\)/, '$1').trim();
      }
    }
    const fallback = gl.getParameter(gl.RENDERER);
    return typeof fallback === 'string' ? fallback : null;
  } catch {
    return null;
  }
}

function parseDeviceSummary(ua: string): string {
  if (/Android/i.test(ua)) {
    const match = ua.match(/Android\s([0-9.]+)/i);
    return match ? `Android ${match[1]}` : 'Android';
  }
  if (/iPhone|iPad/i.test(ua)) return 'iOS / iPadOS';
  if (/Windows/i.test(ua)) return 'Windows Desktop';
  if (/Mac OS X/i.test(ua)) return 'macOS';
  if (/Linux/i.test(ua)) return 'Linux';
  return 'Perangkat Web';
}

export async function detectDeviceSnapshot(): Promise<DeviceSnapshot> {
  const nav = navigator as NavigatorExtended;
  const conn = nav.connection || nav.mozConnection || nav.webkitConnection;

  let batteryLevel: number | null = null;
  let batteryCharging: boolean | null = null;

  if (typeof nav.getBattery === 'function') {
    try {
      const battery = await nav.getBattery();
      batteryLevel = Math.round(battery.level * 100);
      batteryCharging = battery.charging;
    } catch {
      batteryLevel = null;
      batteryCharging = null;
    }
  }

  let storageUsedMb: number | null = null;
  let storageQuotaMb: number | null = null;

  if (navigator.storage && typeof navigator.storage.estimate === 'function') {
    try {
      const est = await navigator.storage.estimate();
      if (typeof est.usage === 'number') {
        storageUsedMb = Math.round(est.usage / (1024 * 1024));
      }
      if (typeof est.quota === 'number') {
        storageQuotaMb = Math.round(est.quota / (1024 * 1024));
      }
    } catch {
      storageUsedMb = null;
      storageQuotaMb = null;
    }
  }

  return {
    deviceMemoryGb: typeof nav.deviceMemory === 'number' ? nav.deviceMemory : null,
    cpuCores: typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : null,
    gpuRenderer: getWebGlRenderer(),
    screenWidth: window.screen.width,
    screenHeight: window.screen.height,
    devicePixelRatio: Number(window.devicePixelRatio.toFixed(2)),
    connectionType: conn?.effectiveType ? conn.effectiveType.toUpperCase() : null,
    downlinkMbps: typeof conn?.downlink === 'number' ? conn.downlink : null,
    rttMs: typeof conn?.rtt === 'number' ? conn.rtt : null,
    batteryLevel,
    batteryCharging,
    storageUsedMb,
    storageQuotaMb,
    userAgentSummary: parseDeviceSummary(navigator.userAgent),
  };
}

export function inferRamTier(deviceMemoryGb: number | null): RamTier {
  if (deviceMemoryGb === null) return '3gb';
  if (deviceMemoryGb <= 2) return '2gb';
  if (deviceMemoryGb <= 3) return '3gb';
  if (deviceMemoryGb <= 4) return '4gb';
  return '6gb';
}
