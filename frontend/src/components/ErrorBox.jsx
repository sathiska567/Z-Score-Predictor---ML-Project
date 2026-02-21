import { C } from "../constants/colors";

export default function ErrorBox({ msg }) {
  return (
    <div style={{
      background: "#EF444412",
      border: `1px solid ${C.error}40`,
      borderRadius: 12,
      padding: "13px 18px",
      color: C.error,
      fontSize: 14,
      marginBottom: 18,
      lineHeight: 1.6
    }}>
      ⚠️ {msg}
    </div>
  );
}