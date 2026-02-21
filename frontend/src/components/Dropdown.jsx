import { C } from "../constants/colors";

export default function Dropdown({ label, value, onChange, options, placeholder, loading }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
      <label style={{ fontSize: 12, color: C.muted, fontWeight: 600, letterSpacing: .4 }}>
        {label}
      </label>
      <div style={{ position: "relative" }}>
        <select
          value={value}
          onChange={e => onChange(e.target.value)}
          disabled={loading}
          style={{
            width: "100%",
            background: C.surface,
            border: `1px solid ${C.border}`,
            borderRadius: 10,
            color: value ? C.text : C.muted,
            padding: "11px 36px 11px 14px",
            fontSize: 14,
            cursor: loading ? "wait" : "pointer",
            appearance: "none",
            transition: "border-color .2s",
            opacity: loading ? .5 : 1,
            fontFamily: "inherit"
          }}
        >
          <option value="">{loading ? "Loading…" : placeholder}</option>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
        <svg style={{
          position: "absolute",
          right: 13,
          top: "50%",
          transform: "translateY(-50%)",
          pointerEvents: "none"
        }} width="12" height="12" viewBox="0 0 12 12">
          <path fill={C.muted} d="M6 8L1 3h10z" />
        </svg>
      </div>
    </div>
  );
}