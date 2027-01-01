import { useCallback, useEffect, useState } from 'react';
import type { ResponseMessage } from '../lib/messages';

export function Popup() {
  const [count, setCount] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    const res = (await chrome.runtime.sendMessage({ type: 'GET_COUNT' })) as ResponseMessage;
    if (res?.ok && typeof res.count === 'number') setCount(res.count);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const increment = useCallback(async () => {
    const res = (await chrome.runtime.sendMessage({ type: 'INCREMENT' })) as ResponseMessage;
    if (res?.ok && typeof res.count === 'number') setCount(res.count);
  }, []);

  return (
    <div>
      <strong>MyApp Extension</strong>
      <p>Counter: {count ?? '…'}</p>
      <button type="button" onClick={increment}>
        Increment
      </button>
    </div>
  );
}
