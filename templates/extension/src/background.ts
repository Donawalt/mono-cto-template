import { parseMessage } from './lib/messages';
import { getCount, incrementCount } from './lib/storage';

chrome.runtime.onMessage.addListener((raw, _sender, sendResponse) => {
  const message = parseMessage(raw);
  if (!message) {
    sendResponse({ ok: false, error: 'Unknown message' });
    return false;
  }
  if (message.type === 'PING') {
    sendResponse({ ok: true });
  } else if (message.type === 'GET_COUNT') {
    void getCount().then((count) => sendResponse({ ok: true, count }));
    return true;
  } else if (message.type === 'INCREMENT') {
    void incrementCount().then((count) => sendResponse({ ok: true, count }));
    return true;
  }
  return false;
});
