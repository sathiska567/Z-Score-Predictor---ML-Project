import { C } from "../constants/colors";

export default function Tag({ children }) {
  return (
    <span style={{
      display: "inline-block",
      background: "#1D4ED818",
      border: `1px solid ${C.accent}35`,
      color: C.accent,
      fontSize: 11,
      letterSpacing: 3,
      textTransform: "uppercase",
      padding: "5px 16px",
      borderRadius: 20,
      marginBottom: 18
    }}>
      {children}
    </span>
  );
}