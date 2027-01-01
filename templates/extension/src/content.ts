import type { ResponseMessage } from './lib/messages';

async function pingBackground(): Promise<ResponseMessage | null> {
  try {
    const response = await chrome.runtime.sendMessage({ type: 'PING' });
    return response as ResponseMessage;
  } catch {
    return null;
  }
}

void pingBackground().then((res) => {
  if (res?.ok) console.log('[myapp-extension] background worker reachable');
});
