import { C } from "../constants/colors";

export default function NumberInput({ label, value, onChange, min, max, placeholder }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
      <label style={{ fontSize: 12, color: C.muted, fontWeight: 600, letterSpacing: .4 }}>
        {label}
      </label>
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        style={{
          background: C.surface,
          border: `1px solid ${C.border}`,
          borderRadius: 10,
          color: C.text,
          padding: "11px 14px",
          fontSize: 14,
          width: "100%",
          transition: "border-color .2s",
          fontFamily: "inherit"
        }}
      />
    </div>
  );
}