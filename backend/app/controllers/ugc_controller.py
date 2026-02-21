from flask import request, jsonify
import numpy as np
import pandas as pd
import os

from app.services.model_service import get_model_bundle
from app.utils import get_options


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