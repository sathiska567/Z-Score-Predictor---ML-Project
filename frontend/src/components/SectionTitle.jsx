import { C } from "../constants/colors";

export default function SectionTitle({ children, color = C.accent }) {
  return (
    <div style={{
      fontSize: 11,
      letterSpacing: 2.5,
      textTransform: "uppercase",
      color,
      fontWeight: 700,
      marginBottom: 18,
      display: "flex",
      alignItems: "center",
      gap: 8
    }}>
      <span style={{
        display: "inline-block",
        width: 6,
        height: 6,
        borderRadius: "50%",
        background: color
      }} />
      {children}
    </div>
  );
}