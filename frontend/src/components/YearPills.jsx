import { C } from "../constants/colors";

export default function YearPills({ years, selected, onSelect }) {
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      {years.map(y => (
        <button
          key={y}
          onClick={() => onSelect(String(y))}
          style={{
            flex: "1 1 60px",
            padding: "10px 6px",
            borderRadius: 10,
            border: "none",
            fontFamily: "inherit",
            background: selected == y ? `${C.accent}20` : C.surface,
            color: selected == y ? C.accent : C.muted,
            fontWeight: selected == y ? 700 : 400,
            outline: selected == y ? `1px solid ${C.accent}` : `1px solid ${C.border}`,
            fontSize: 14,
            cursor: "pointer",
            transition: "all .2s"
          }}
        >
          {y}
        </button>
      ))}
    </div>
  )
}