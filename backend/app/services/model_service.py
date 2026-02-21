import pickle
import os

BUNDLE_PATH = os.path.join(
    os.path.dirname(os.path.dirname(__file__)),
    "models",
    "ugc_bundle.pkl"
)

_model = None
_encoders = None
_feature_cols = None


def load_bundle():
    global _model, _encoders, _feature_cols

    if not os.path.exists(BUNDLE_PATH):
        print("❌ Model bundle not found.")
        return None, None, None

    with open(BUNDLE_PATH, "rb") as f:
        bundle = pickle.load(f)

    _model = bundle["model"]
    _encoders = bundle["encoders"]
    _feature_cols = bundle["feature_cols"]

    print("✅ Model loaded successfully!")
    return _model, _encoders, _feature_cols


def get_model_bundle():
    global _model

    if _model is None:
        return load_bundle()

    return _model, _encoders, _feature_cols