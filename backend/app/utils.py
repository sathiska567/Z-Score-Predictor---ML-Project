def get_options(encoders):
    options = {}
    cat_cols = ["District", "University", "Course", "Stream"]

    for col in cat_cols:
        if col in encoders:
            options[col.lower()] = sorted(encoders[col].classes_.tolist())
        else:
            options[col.lower()] = []

    options["exam_years"] = list(range(2020, 2031))
    options["intake_min"] = 10
    options["intake_max"] = 10000

    return options