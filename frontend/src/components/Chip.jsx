import { C } from "../constants/colors";

export default function Chip({ label, value }) {
  return (
    <div style={{
      background: C.surface,
      border: `1px solid ${C.border}`,
      borderRadius: 10,
      padding: "10px 14px"
    }}>
      <div style={{
        fontSize: 10,
        color: C.muted,
        letterSpacing: 1.2,
        textTransform: "uppercase",
        marginBottom: 4
      }}>
        {label}
      </div>
      <div style={{
        fontSize: 13,
        color: C.text,
        fontWeight: 600,
        wordBreak: "break-word"
      }}>
        {value}
      </div>
    </div>
  );
}