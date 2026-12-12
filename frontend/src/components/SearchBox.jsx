import { useEffect, useState } from 'react';

export default function SearchBox({ value, onChange, placeholder }) {
  const [text, setText] = useState(value);

  useEffect(() => setText(value), [value]);

  useEffect(() => {
    if (text === value) return;
    const t = setTimeout(() => onChange(text.trim()), 350);
    return () => clearTimeout(t);
  }, [text]);

  return (
    <input
      type="search"
      value={text}
      placeholder={placeholder}
      onChange={(e) => setText(e.target.value)}
      aria-label="Search"
    />
  );
}
