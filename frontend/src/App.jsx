import { useState, useEffect } from "react";

import GlobalStyle from "./components/GlobalStyle";
import Tag from "./components/Tag";
import SectionTitle from "./components/SectionTitle";
import ErrorBox from "./components/ErrorBox";
import Dropdown from "./components/Dropdown";
import NumberInput from "./components/NumberInput";
import YearPills from "./components/YearPills";
// import Chip from "./components/Chip";

import { C } from "./constants/colors";
import { API_BASE } from "./services/api";
import Chip from "./components/Chip";
import ShapExplanation from "./components/ShapExplanation";

export default function App() {
  const [opts, setOpts] = useState({ district: [], university: [], course: [], stream: [], exam_years: [] });
  const [optsLoading, setOptsLoading] = useState(true);
  const [form, setForm] = useState({ exam_year: "", district: "", university: "", course: "", stream: "" });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [intake, setIntake] = useState(null);
  const [intakeLoading, setIntakeLoading] = useState(false);
  const [intakeSource, setIntakeSource] = useState("");

  useEffect(() => {
    fetch(`${API_BASE}/options`)
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(data => { setOpts(data); setOptsLoading(false); })
      .catch(() => {
        setError("Cannot connect to Flask backend on port 5000. Run: python app.py");
        setOptsLoading(false);
      });
  }, []);

  const fetchIntake = async (university, course) => {
    if (!university || !course) {
      setIntake(null);
      setIntakeSource("");
      return;
    }

    setIntakeLoading(true);

    try {
      const res = await fetch(
        `${API_BASE}/intake?university=${encodeURIComponent(university)}&course=${encodeURIComponent(course)}`
      );
      const data = await res.json();

      if (data.error) {
        setIntake(150);   
        setIntakeSource("default");
      } else {
        setIntake(data.intake);
        setIntakeSource(data.source);  
      }
    } catch {
      setIntake(150);
      setIntakeSource("default");
    } finally {
      setIntakeLoading(false);
    }
  };

  const set = key => val => setForm(f => ({ ...f, [key]: val }));
  const allFilled = Object.values(form).every(v => v !== "" && v !== null);

  const predict = async () => {
    if (!allFilled) { setError("Please fill in all fields."); return; }
    setError(""); setLoading(true); setResult(null);
    try {
      const res = await fetch(`${API_BASE}/predict-explain`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          exam_year: parseInt(form.exam_year),
          intake: parseFloat(intake),
        }),
      });
      const data = await res.json();
      if (data.error) setError(data.error);
      else setResult(data);
    } catch {
      setError("Prediction failed. Is Flask running on port 5000?");
    } finally { setLoading(false); }
  };


  const reset = () => {
    setForm({ exam_year: "", district: "", university: "", course: "", stream: "" });
    setIntake(null);
    setResult(null);
    setError("");
  };

  const zColor = z =>
    z >= 2.0 ? "#10B981" :
      z >= 1.7 ? "#F59E0B" :
        "#EF4444";

  const zLabel = z =>
    z >= 2.0
      ? "🔴 Highly competitive — very high Z-score required"
      : z >= 1.7
        ? "🟡 Moderately competitive — good Z-score needed"
        : "🟢 Lower cutoff — accessible with average Z-score";

  return (
    <>
      <GlobalStyle />

      <div style={{
        minHeight: "100vh",
        padding: "48px 20px 80px",
        background: `radial-gradient(ellipse at 15% 15%,#1E3A5F18,transparent 55%),
                     radial-gradient(ellipse at 85% 85%,#1E3A5F18,transparent 55%),${C.bg}`
      }}>
        <div style={{ maxWidth: 880, margin: "0 auto" }}>

          {/* HEADER */}
          <div style={{ textAlign: "center", marginBottom: 52 }}>
            <Tag>🎓 Sri Lanka UGC · AI Powered</Tag>

            <h1 style={{
              fontSize: "clamp(28px,5vw,50px)",
              fontWeight: 800,
              lineHeight: 1.12,
              marginBottom: 14,
              background: `linear-gradient(135deg,${C.text} 40%,${C.accent})`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent"
            }}>
              UGC Cutoff Z-Score<br />Prediction System
            </h1>

            <p style={{
              color: C.muted,
              fontSize: 15,
              maxWidth: 460,
              margin: "0 auto",
              lineHeight: 1.75
            }}>
              LightGBM Regression · trained on 2020–2025 UGC data<br />
              Fill all fields below to get your instant Z-score prediction.
            </p>
          </div>

          {error && <ErrorBox msg={error} />}

          {/* FORM CARD */}
          <div style={{
            background: C.card,
            border: `1px solid ${C.border}`,
            borderRadius: 22,
            padding: "36px 40px",
            marginBottom: 20,
            boxShadow: "0 6px 40px #00000050"
          }}>

            <SectionTitle>University &amp; Course</SectionTitle>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))",
              gap: 18,
              marginBottom: 28
            }}>
              <Dropdown
                label="University"
                value={form.university}
                onChange={(val) => {
                  set("university")(val);
                  fetchIntake(val, form.course);   // ← auto fetch intake
                }}
                options={opts.university || []}
                placeholder="Select University"
                loading={optsLoading}
              />

              <Dropdown
                label="Course / Degree"
                value={form.course}
                onChange={(val) => {
                  set("course")(val);
                  fetchIntake(form.university, val);  // ← auto fetch intake
                }}
                options={opts.course || []}
                placeholder="Select Course"
                loading={optsLoading}
              />
            </div>

            <SectionTitle>Student &amp; Admission Details</SectionTitle>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
              gap: 18,
              marginBottom: 28
            }}>
              <Dropdown
                label="A/L Stream"
                value={form.stream}
                onChange={set("stream")}
                options={opts.stream || []}
                placeholder="Select Stream"
                loading={optsLoading}
              />

              <Dropdown
                label="District"
                value={form.district}
                onChange={set("district")}
                options={opts.district || []}
                placeholder="Select District"
                loading={optsLoading}
              />

              <NumberInput
                label="Course Intake (Number of Seats)"
                value={intake !== null ? intake : ""}
                onChange={set("intake")}
                min={1}
                max={10000}
                placeholder="e.g. 120"
              />
            </div>

            <div style={{ fontSize: 11, color: C.muted, marginBottom: 8 }}>
              📁 Historical Years (actual data)
            </div>

            <YearPills
              years={[2020, 2021, 2022, 2023, 2024, 2025]}
              selected={form.exam_year}
              onSelect={set("exam_year")}
            />

            <div style={{ fontSize: 11, color: "#F59E0B", marginTop: 16, marginBottom: 8 }}>
              🔮 Future Years (AI prediction)
            </div>

            <YearPills
              years={[2026, 2027, 2028, 2029, 2030]}
              selected={form.exam_year}
              onSelect={set("exam_year")}
            />
          </div>

          {/* PREDICT BUTTON */}
          <button
            onClick={predict}
            disabled={loading || !allFilled}
            style={{
              width: "100%",
              padding: "16px",
              borderRadius: 14,
              border: "none",
              fontFamily: "inherit",
              background: (!allFilled || loading)
                ? C.border
                : `linear-gradient(135deg,#3B82F6,#1D4ED8)`,
              color: (!allFilled || loading) ? C.muted : "#fff",
              fontSize: 16,
              fontWeight: 700,
              cursor: (!allFilled || loading) ? "not-allowed" : "pointer",
              transition: "all .25s",
              letterSpacing: .4,
              marginBottom: 20,
              boxShadow: (!allFilled || loading)
                ? "none"
                : "0 8px 28px #3B82F640"
            }}
          >
            {loading
              ? <>Predicting…</>
              : "⚡ Predict Cutoff Z-Score"}
          </button>

          {/* RESULT CARD */}
          {result && (
            <div className="fade-up" style={{
              background: `linear-gradient(135deg,#0A1929,#111F35)`,
              border: `1px solid ${C.accent}35`, borderRadius: 22, padding: "36px 40px", marginBottom: 20,
              boxShadow: `0 0 50px ${C.accent}15`
            }}>
              <SectionTitle color={C.gold}>Prediction Result</SectionTitle>

              <div style={{ textAlign: "center", padding: "20px 0 28px" }}>
                <div style={{ fontSize: 12, color: C.muted, letterSpacing: 3, textTransform: "uppercase", marginBottom: 6 }}>
                  Predicted Cutoff Z-Score
                </div>
                <div style={{
                  fontSize: "clamp(56px,12vw,88px)", fontWeight: 900, lineHeight: 1,
                  color: zColor(result.predicted_zscore),
                  filter: `drop-shadow(0 0 20px ${zColor(result.predicted_zscore)}50)`
                }}>
                  {result.predicted_zscore}
                </div>
                <div style={{ fontSize: 13, color: C.muted, marginTop: 12 }}>
                  {zLabel(result.predicted_zscore)}
                </div>
              </div>

              <div style={{ height: 1, background: C.border, margin: "4px 0 24px" }} />

              <div style={{ fontSize: 11, color: C.muted, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 14 }}>
                Your Selection
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))", gap: 12 }}>
                <Chip label="Exam Year" value={result.inputs.exam_year} />
                <Chip label="University" value={result.inputs.university} />
                <Chip label="Course" value={result.inputs.course} />
                <Chip label="Stream" value={result.inputs.stream} />
                <Chip label="District" value={result.inputs.district} />
                <Chip label="Intake" value={result.inputs.intake} />
              </div>

              <div style={{ height: 1, background: C.border, margin: "24px 0 20px" }} />
              <div style={{
                fontSize: 12, color: C.muted, lineHeight: 1.7,
                background: `${C.border}50`, borderRadius: 10, padding: "12px 16px", marginBottom: 20
              }}>
                ⚠️ This is an AI-based prediction using historical UGC data (2020–2025).
                Always verify with the official UGC publication before making decisions.
              </div>

              {/* SHAP EXPLANATION — below result card */}
              {result.shap_explanation && (
                <ShapExplanation
                  explanation={result.shap_explanation}
                  baseValue={result.base_value}
                  prediction={result.predicted_zscore}
                  totalPush={result.total_push}
                />
              )}

              <button onClick={reset} style={{
                width: "100%", padding: "11px", borderRadius: 10, fontFamily: "inherit",
                border: `1px solid ${C.border}`, background: "transparent", color: C.muted,
                fontSize: 14, cursor: "pointer"
              }}>
                ↩ Reset &amp; Predict Again
              </button>
            </div>
          )}

          {/* FOOTER */}
          <div style={{ textAlign: "center", color: C.muted, fontSize: 12, marginTop: 40, lineHeight: 2 }}>
            ML Cutoff Marks Predictor · LightGBM Regression · UGC Sri Lanka 2020–2025<br />
          </div>

        </div>
      </div>
    </>
  );
}