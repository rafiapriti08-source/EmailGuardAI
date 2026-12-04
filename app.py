
from flask import Flask, render_template, request, jsonify
from detector import check_email
from pathlib import Path
import pickle
import re

app = Flask(__name__)

app.config["MAX_CONTENT_LENGTH"] = 32 * 1024

# Load our locally trained AI model
model_path = Path(__file__).parent / "data" / "spam_model.pkl"

with open(model_path, "rb") as file:
    model = pickle.load(file)


@app.route("/")
def home():
    return render_template("index.html")


# Email address scanner
@app.route("/check-email", methods=["POST"])
def scan_email():
    data = request.get_json(silent=True) or {}
    if not isinstance(data, dict):
        return jsonify({"error": "Expected a JSON object."}), 400
    email = data.get("email", "")

    if not isinstance(email, str):
        return jsonify({"error": "Invalid input."}), 400

    email = email.strip()

    if not email or len(email) > 254:
        return jsonify({
            "error": "Please enter a valid email address."
        }), 400

    result = check_email(email)

    return jsonify(result)


# AI email message scanner
@app.route("/check-message", methods=["POST"])
def scan_message():
    data = request.get_json(silent=True) or {}
    if not isinstance(data, dict):
        return jsonify({"error": "Expected a JSON object."}), 400
    message = data.get("message", "")

    if not isinstance(message, str):
        return jsonify({"error": "Invalid input."}), 400

    message = message.strip()

    if not message or len(message) > 10000:
        return jsonify({
            "error": "Enter a message of up to 10,000 characters."
        }), 400

    prediction = model.predict([message])[0]

    probabilities = model.predict_proba([message])[0]

    spam_index = list(model.classes_).index("spam")

    score = round(float(probabilities[spam_index]) * 100)

    if prediction == "spam":
        result = "Potential Spam"
        recommendation = (
            "Be careful. Do not share personal information "
            "or click suspicious links."
        )
    else:
        result = "Likely Legitimate"
        recommendation = (
            "No strong spam pattern identified by the model. "
            "Always verify the sender."
        )

    # Flag direct requests for credentials independently of the SMS model.
    request_pattern = (
        r"(?:^|[.!?]\s+|\bplease\s+)(?:reply with|send|share)\s+"
        r"(?:(?:me|us)\s+)?(?:your|the)\s+"
        r"(?:password|one[- ]time code|verification code)\b"
    )
    credential_request = re.search(request_pattern, message, re.IGNORECASE)
    assessment = "Possible spam" if prediction == "spam" else "No strong spam pattern"
    evidence = "The classifier compares wording with its SMS spam training examples."
    if credential_request:
        assessment = "Sensitive information requested"
        evidence = "The wording asks the reader to send a password or sign-in code."
        recommendation = "Keep the information private. Check the request through the organization’s official app or a saved bookmark."

    return jsonify({
        "result": result,
        "assessment": assessment,
        "evidence": evidence,
        "score": score,
        "recommendation": recommendation,
        "note": "This text check cannot authenticate a sender or inspect links."
    })


@app.after_request
def security_headers(response):
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["Cache-Control"] = "no-store"
    return response


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
