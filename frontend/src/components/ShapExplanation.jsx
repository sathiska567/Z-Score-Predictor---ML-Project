import React from "react";

const C = {
  bg      : "#070D1A",
  surface : "#0F1829",
  card    : "#111F35",
  border  : "#1A2E4A",
  accent  : "#3B82F6",
  gold    : "#F59E0B",
  text    : "#E2E8F0",
  muted   : "#64748B",
  success : "#10B981",
  error   : "#EF4444",
  blue    : "#3B82F6",
  red     : "#EF4444",
};

const SecTitle = ({ children, color=C.accent }) => (
  <div style={{
    fontSize:11,
    letterSpacing:2.5,
    textTransform:"uppercase",
    color,
    fontWeight:700,
    marginBottom:18,
    display:"flex",
    alignItems:"center",
    gap:8,
  }}>
    <span style={{
      width:6,
      height:6,
      borderRadius:"50%",
      background:color,
      display:"inline-block"
    }}/>
    {children}
  </div>
);

export default function ShapExplanation({ explanation, baseValue, prediction, totalPush }) {

  const maxAbs = Math.max(...explanation.map(e => Math.abs(e.shap_value)));

  return (
    <div style={{
      background:`linear-gradient(135deg,#070F1E,${C.card})`,
      border:`1px solid ${C.accent}25`,
      borderRadius:22,
      padding:"32px 36px",
      marginBottom:20,
    }}>

      <SecTitle color={C.gold}>
        🔍 Why This Z-Score? — SHAP Explanation
      </SecTitle>

      {/* Equation Section */}
      <div style={{
        display:"flex",
        alignItems:"center",
        gap:12,
        flexWrap:"wrap",
        marginBottom:28,
        background:C.surface,
        border:`1px solid ${C.border}`,
        borderRadius:14,
        padding:"18px 22px",
      }}>
        <div>
          <div style={{fontSize:10,color:C.muted}}>Base</div>
          <div style={{fontSize:24,fontWeight:800,color:C.muted}}>
            {baseValue}
          </div>
        </div>

        <div style={{fontSize:22,color:C.muted}}>+</div>

        <div>
          <div style={{fontSize:10,color:C.muted}}>Push</div>
          <div style={{
            fontSize:24,
            fontWeight:800,
            color: totalPush >= 0 ? C.blue : C.red
          }}>
            {totalPush >= 0 ? "+" : ""}{totalPush}
          </div>
        </div>

        <div style={{fontSize:22,color:C.muted}}>=</div>

        <div>
          <div style={{fontSize:10,color:C.gold}}>Prediction</div>
          <div style={{
            fontSize:30,
            fontWeight:900,
            color:C.gold
          }}>
            {prediction}
          </div>
        </div>
      </div>

      {/* Feature Rows */}
      <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
        {explanation.map((e, i) => {
          const isUp   = e.direction === "up";
          const color  = isUp ? C.blue : C.red;
          const barPct = maxAbs > 0
            ? (Math.abs(e.shap_value) / maxAbs) * 100
            : 0;

          return (
            <div key={i} style={{
              background  : isUp ? "#3B82F608" : "#EF444408",
              border      : `1px solid ${isUp ? "#3B82F622" : "#EF444422"}`,
              borderLeft  : `4px solid ${color}`,
              padding     : "16px 18px",
              borderRadius:12,
            }}>

              <div style={{
                display:"flex",
                justifyContent:"space-between",
                marginBottom:10,
              }}>
                <div>
                  <strong>{e.label}</strong>
                  <div style={{fontSize:11,color:C.muted}}>
                    Input: {e.input_value}
                  </div>
                </div>

                <div style={{
                  fontWeight:800,
                  color,
                }}>
                  {isUp ? "+" : ""}{e.shap_value}
                </div>
              </div>

              <div style={{
                height:10,
                background:`${C.border}50`,
                borderRadius:8,
                overflow:"hidden"
              }}>
                <div style={{
                  height:"100%",
                  width:`${barPct}%`,
                  background:color,
                  borderRadius:8
                }}/>
              </div>

              <div style={{
                fontSize:12,
                color:C.muted,
                marginTop:8
              }}>
                💬 {e.plain_text}
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}