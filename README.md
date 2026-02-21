# UGC Z-Score Predictor — Setup Guide

## STEP 1 — Add to Colab Notebook (bottom)

### Cell 1 — Save bundle
```python
import pickle
bundle = {
    "model":        best_model,
    "encoders":     le_dict,
    "feature_cols": X_train.columns.tolist()
}
with open("ugc_bundle.pkl", "wb") as f:
    pickle.dump(bundle, f)
print("Saved!")
```

### Cell 2 — Download
```python
from google.colab import files
files.download("ugc_bundle.pkl")
```

## STEP 2 — Put ugc_bundle.pkl inside backend/ folder

## STEP 3 — Run Flask
```bash
cd backend
pip install flask flask-cors lightgbm numpy pandas scikit-learn
python app.py
```

## STEP 4 — Run React
```bash
cd frontend
npm create vite@latest . -- --template react
npm install
# copy App.jsx into src/App.jsx
npm run dev
```

Open: http://localhost:5173
