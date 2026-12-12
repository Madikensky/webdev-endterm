import { useSearchParams } from 'react-router-dom';

export default function useListParams(defaults = {}) {
  const [sp, setSp] = useSearchParams();
  const params = { ...defaults, ...Object.fromEntries(sp) };

  const setParams = (patch) => {
    const next = new URLSearchParams(sp);
    for (const [key, value] of Object.entries(patch)) {
      if (value === '' || value == null || value === defaults[key]) next.delete(key);
      else next.set(key, String(value));
    }
    if (!('page' in patch)) next.delete('page');
    setSp(next);
  };

  return { params, setParams };
}
