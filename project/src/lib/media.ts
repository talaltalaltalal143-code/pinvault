// Media helpers: image compression, voice memo recording, clipboard capture, install prompts.

export async function compressImage(file: File, maxDim = 1280, quality = 0.8): Promise<Blob> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();
    return new Promise<Blob>((resolve) => {
      canvas.toBlob(
        (blob) => resolve(blob && blob.size < file.size ? blob : file),
        'image/jpeg',
        quality
      );
    });
  } catch {
    return file;
  }
}

export interface VoiceRecorderHandle {
  stop: () => Promise<Blob>;
}

export async function startVoiceRecorder(maxMs = 120 * 60 * 1000): Promise<VoiceRecorderHandle> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((m) =>
    MediaRecorder.isTypeSupported(m)
  );
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 24000 } : undefined);
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };
  const stopped = new Promise<void>((resolve) => {
    rec.onstop = () => resolve();
  });
  rec.start(1000);
  const timer = setTimeout(() => {
    if (rec.state !== 'inactive') rec.stop();
  }, maxMs);

  return {
    stop: () =>
      new Promise<Blob>((resolve) => {
        clearTimeout(timer);
        if (rec.state !== 'inactive') rec.stop();
        stopped.then(() => {
          stream.getTracks().forEach((t) => t.stop());
          resolve(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }));
        });
      }),
  };
}

// Clipboard read with graceful fallback (browsers often block without gesture).
export async function readClipboardSafe(): Promise<string | null> {
  try {
    if (!navigator.clipboard?.readText) return null;
    const text = await navigator.clipboard.readText();
    return text && text.trim().length > 0 ? text.trim() : null;
  } catch {
    return null;
  }
}

export type Platform = 'ios' | 'android' | 'other';

export function detectPlatform(): Platform {
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua) || (/mac/.test(ua) && 'ontouchend' in document)) return 'ios';
  if (/android/.test(ua)) return 'android';
  return 'other';
}

export interface InstallState {
  platform: Platform;
  standalone: boolean;
  deferredPrompt: { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> } | null;
}

export function getInstallState(): InstallState {
  return {
    platform: detectPlatform(),
    standalone:
      window.matchMedia('(display-mode: standalone)').matches ||
      ('standalone' in window.navigator && (navigator as { standalone?: boolean }).standalone === true),
    deferredPrompt: (window as { __pwaPrompt?: InstallState['deferredPrompt'] }).__pwaPrompt || null,
  };
}

export function listenForInstallPrompt(): () => void {
  const handler = (e: Event) => {
    e.preventDefault();
    (window as { __pwaPrompt?: unknown }).__pwaPrompt = e;
  };
  window.addEventListener('beforeinstallprompt', handler);
  return () => window.removeEventListener('beforeinstallprompt', handler);
}

// Web Share Target: shared links arrive as query params on app open.
export function readShareTargetParams(): { title?: string; text?: string; url?: string } | null {
  const params = new URLSearchParams(window.location.search);
  const title = params.get('title');
  const text = params.get('text');
  const url = params.get('url');
  if (!title && !text && !url) return null;
  return { title: title || undefined, text: text || undefined, url: url || undefined };
}

export function clearShareTargetParams(): void {
  const u = new URL(window.location.href);
  ['title', 'text', 'url', 'key', 'action', 'src'].forEach((p) => u.searchParams.delete(p));
  window.history.replaceState({}, '', u.pathname + (u.searchParams.toString() ? `?${u.searchParams}` : ''));
}

export function readLicenseParam(): string | null {
  const params = new URLSearchParams(window.location.search);
  return params.get('key');
}

// Text-to-speech guide for seniors / non-readers.
export function speak(text: string, lang: 'en' | 'ar'): void {
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'ar' ? 'ar-SA' : 'en-US';
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  } catch {
    // TTS unavailable — silent fallback.
  }
}

export function isSpeechRecognitionSupported(): boolean {
  return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
}

export async function shareFileOrText(payload: { title?: string; text?: string; files?: File[] }): Promise<void> {
  try {
    if (payload.files?.length && navigator.canShare?.({ files: payload.files })) {
      await navigator.share({ files: payload.files, title: payload.title });
      return;
    }
    await navigator.share({ title: payload.title, text: payload.text });
  } catch {
    // User cancelled or share unavailable — ignore.
  }
}
