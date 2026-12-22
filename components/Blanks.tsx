"use client";
// Form controls that sit inside a sentence, like blanks on a printed form

const blank = "border-b-2 border-ink font-medium text-ink";

export function Pick<T extends string>({ label, value, options, onChange }: {
  label: string; value: T; options: readonly (T | { value: T; label: string })[]; onChange: (v: T) => void;
}) {
  const list = options.map((o) => (typeof o === "string" ? { value: o, label: o as string } : o));
  return (
    <span className="relative inline-block max-w-full">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="peer absolute inset-0 h-full w-full cursor-pointer appearance-none text-base opacity-0"
      >
        {list.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <span aria-hidden className={`${blank} pointer-events-none leading-tight peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4`}>
        {list.find((o) => o.value === value)?.label}
        <svg viewBox="0 0 10 6" className="mb-[0.15em] ml-[0.3em] inline-block w-[0.4em]"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
      </span>
    </span>
  );
}

export function Money({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  const text = value ? value.toLocaleString("en-GB") : "";
  return (
    <span className={`${blank} inline-flex whitespace-nowrap leading-tight`}>
      £
      <input
        aria-label={label}
        inputMode="numeric"
        value={text}
        placeholder="0"
        onChange={(e) => onChange(Math.min(1e9, +e.target.value.replace(/\D/g, "")))}
        style={{ width: `${Math.max(1, text.length) * 0.56 + 0.1}em` }}
        className="bg-transparent [field-sizing:content] placeholder:text-fg3 supports-[field-sizing:content]:!w-auto"
      />
    </span>
  );
}

export function Text({ label, value, placeholder, onChange }: { label: string; value: string; placeholder: string; onChange: (v: string) => void }) {
  return (
    <input
      aria-label={label}
      value={value}
      placeholder={placeholder}
      maxLength={40}
      onChange={(e) => onChange(e.target.value)}
      style={{ width: `${Math.max(6, (value || placeholder).length) * 0.52 + 0.3}em` }}
      className={`${blank} max-w-full bg-transparent leading-tight [field-sizing:content] supports-[field-sizing:content]:!w-auto placeholder:font-normal placeholder:text-fg3`}
    />
  );
}
