from flask import request, jsonify
import numpy as np
import pandas as pd
import os

from app.services.model_service import get_model_bundle
from app.utils import get_options
import shap


DATA_PATH = os.path.join(
    os.path.dirname(os.path.dirname(__file__)),
    "models",
    "ugc_dataset.csv"
)

df_lookup = None

if os.path.exists(DATA_PATH):
    df_lookup = pd.read_csv(DATA_PATH)
    print("Intake dataset loaded successfully!")
else:
    print("ugc_dataset.csv not found — intake API will use default values.")


def home():
    return jsonify({
        "message": "UGC Z-Score Predictor API is running!",
        "status": "ok",
        "endpoints": [
            "/api/options (GET)",
            "/api/predict (POST)",
            "/api/intake (GET)"
        ]
    })


def fetch_options():
    model, encoders, _ = get_model_bundle()

    if model is None:
        return jsonify({"error": "Model bundle not loaded."}), 500

    return jsonify(get_options(encoders))


def predict_zscore():
    model, encoders, feature_cols = get_model_bundle()

    if model is None:
        return jsonify({"error": "Model bundle not loaded."}), 500

    try:
        data = request.get_json()

        required = ["exam_year", "district", "university", "course", "stream", "intake"]
        for field in required:
            if field not in data or data[field] in ["", None]:
                return jsonify({"error": f"Missing or empty field: '{field}'"}), 400

        cat_map = {
            "District": str(data["district"]),
            "University": str(data["university"]),
            "Course": str(data["course"]),
            "Stream": str(data["stream"]),
        }

        encoded = {}
        for col, val in cat_map.items():
            if col not in encoders:
                return jsonify({"error": f"No encoder found for column '{col}'."}), 500

            le = encoders[col]

            if val not in le.classes_:
                return jsonify({
                    "error": f"'{val}' is not valid for '{col}'.",
                    "valid_options": sorted(le.classes_.tolist())
                }), 400

            encoded[col] = int(le.transform([val])[0])

        feature_row = np.array([[  
            int(data["exam_year"]),
            encoded["District"],
            encoded["University"],
            encoded["Course"],
            encoded["Stream"],
            float(data["intake"])
        ]])

        feature_df = pd.DataFrame(feature_row, columns=feature_cols)

        prediction = model.predict(feature_df)[0]
        prediction = round(float(prediction), 4)

        return jsonify({
            "status": "success",
            "predicted_zscore": prediction,
            "inputs": data
        })

    except Exception as e:
        return jsonify({"error": f"Prediction failed: {str(e)}"}), 500


def get_intake():
    try:
        university = request.args.get("university", "")
        course     = request.args.get("course", "")

        if not university or not course:
            return jsonify({
                "error": "Both university and course are required",
                "intake": None
            }), 400

        if df_lookup is None:
            return jsonify({
                "intake": 150,
                "source": "default",
                "found": False
            })

        filtered = df_lookup[
            (df_lookup['University'] == university) &
            (df_lookup['Course'] == course)
        ]

        if filtered.empty:
            return jsonify({
                "intake": 150,
                "source": "default",
                "found": False
            })

        latest = (
            filtered
            .sort_values('Exam Year')
            .iloc[-1]
        )

        return jsonify({
            "intake": int(latest['Intake']),
            "exam_year": int(latest['Exam Year']),
            "source": "dataset",
            "found": True
        })

    except Exception as e:
        return jsonify({"error": str(e), "intake": 150}), 500
    
    
# 6. PREDICT + SHAP EXPLANATION
def predict_explain():
    model, encoders, feature_cols = get_model_bundle()

    if model is None:
        return jsonify({"error": "Model bundle not loaded."}), 500

    try:
        data = request.get_json()

        required = ["exam_year", "district", "university", "course", "stream", "intake"]
        for field in required:
            if field not in data or data[field] in ["", None]:
                return jsonify({"error": f"Missing field: '{field}'"}), 400

        cat_map = {
            "District"   : str(data["district"]),
            "University" : str(data["university"]),
            "Course"     : str(data["course"]),
            "Stream"     : str(data["stream"]),
        }

        encoded = {}
        for col, val in cat_map.items():
            if col not in encoders:
                return jsonify({"error": f"No encoder for '{col}'."}), 500
            le = encoders[col]
            if val not in le.classes_:
                return jsonify({"error": f"'{val}' not found in '{col}'."}), 400
            encoded[col] = int(le.transform([val])[0])

        # ── Build feature DataFrame ────────────────────
        feature_row = np.array([[
            int(data["exam_year"]),
            encoded["District"],
            encoded["University"],
            encoded["Course"],
            encoded["Stream"],
            float(data["intake"])
        ]])
        feature_df = pd.DataFrame(feature_row, columns=feature_cols)

        # ── Predict ────────────────────────────────────
        prediction = round(float(model.predict(feature_df)[0]), 4)

        # ── SHAP values (same as your Colab code) ─────
        explainer   = shap.TreeExplainer(model)
        shap_values = explainer.shap_values(feature_df)   
        base_value  = round(float(explainer.expected_value), 4)
        shap_list   = shap_values[0].tolist()

        # ── Display labels ─────────────────────────────
        display_names = {
            "Exam Year"  : "Exam Year",
            "District"   : "District",
            "University" : "University",
            "Course"     : "Course / Degree",
            "Stream"     : "A/L Stream",
            "Intake"     : "Course Intake",
        }

        # ── Original input values for display ──────────
        input_values = {
            "Exam Year"  : str(data["exam_year"]),
            "District"   : str(data["district"]),
            "University" : str(data["university"]),
            "Course"     : str(data["course"]),
            "Stream"     : str(data["stream"]),
            "Intake"     : str(data["intake"]),
        }

        # ── Build explanation list ─────────────────────
        total_abs = sum(abs(v) for v in shap_list)

        explanation = []
        for feat, sv in zip(feature_cols, shap_list):
            sv        = round(float(sv), 4)
            direction = "up"      if sv >= 0 else "down"
            color     = "#3B82F6" if sv >= 0 else "#EF4444"
            pct       = round((abs(sv) / total_abs) * 100, 1) if total_abs > 0 else 0
            label     = display_names.get(feat, feat)

            plain = (
                f"{label} pushed Z-score UP by {abs(sv)}"
                if direction == "up"
                else f"{label} pushed Z-score DOWN by {abs(sv)}"
            )

            explanation.append({
                "feature"     : feat,
                "label"       : label,
                "input_value" : input_values.get(feat, "—"),
                "shap_value"  : sv,
                "percentage"  : pct,
                "direction"   : direction,
                "color"       : color,
                "plain_text"  : plain,
            })

        # Sort by most influential first
        explanation = sorted(explanation, key=lambda x: abs(x["shap_value"]), reverse=True)

        return jsonify({
            "status"           : "success",
            "predicted_zscore" : prediction,
            "base_value"       : base_value,
            "total_push"       : round(prediction - base_value, 4),
            "shap_explanation" : explanation,
            "inputs"           : data,
        })

    except Exception as e:
        return jsonify({"error": f"Explanation failed: {str(e)}"}), 500