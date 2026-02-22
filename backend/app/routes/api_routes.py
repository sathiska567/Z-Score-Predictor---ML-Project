from flask import Blueprint
from app.controllers.ugc_controller import home, fetch_options, predict_zscore ,get_intake,predict_explain

api = Blueprint("api", __name__)

api.route("/", methods=["GET"])(home)
api.route("/api/options", methods=["GET"])(fetch_options)
api.route("/api/predict", methods=["POST"])(predict_zscore)
api.route("/api/intake", methods=["GET"])(get_intake)
api.route("/api/predict-explain", methods=["POST"])(predict_explain)