import { useEffect, useState } from 'react';
import { openState, todayInShopTz, type Day, type OpenState } from '../lib/hours';

/** Live open/closed state in Africa/Algiers, refreshed every minute. null during prerender. */
export function useOpenNow(): { state: OpenState | null; today: Day | null } {
  const [value, setValue] = useState<{ state: OpenState | null; today: Day | null }>({
    state: null,
    today: null,
  });
  useEffect(() => {
    const tick = () => setValue({ state: openState(), today: todayInShopTz() });
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, []);
  return value;
}
