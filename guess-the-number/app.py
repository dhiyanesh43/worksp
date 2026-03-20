import random
from flask import Flask, render_template, request, session, jsonify

app = Flask(__name__)
app.secret_key = "guess-the-number-secret-key"

@app.route("/")
def index():
    if "secret_number" not in session:
        session["secret_number"] = random.randint(1, 100)
        session["attempts"] = 0
    return render_template("index.html")

@app.route("/guess", methods=["POST"])
def guess():
    data = request.get_json()
    user_guess = data.get("guess")
    try:
        user_guess = int(user_guess)
    except (ValueError, TypeError):
        return jsonify({"error": "Please enter a valid number."}), 400
    if user_guess < 1 or user_guess > 100:
        return jsonify({"error": "Please guess a number between 1 and 100."}), 400
    session["attempts"] = session.get("attempts", 0) + 1
    attempts = session["attempts"]
    secret = session["secret_number"]
    if user_guess < secret:
        return jsonify({"result": "low", "message": "📉 Too Low! Try higher.", "attempts": attempts})
    elif user_guess > secret:
        return jsonify({"result": "high", "message": "📈 Too High! Try lower.", "attempts": attempts})
    else:
        return jsonify({"result": "correct", "message": f"🎉 Correct! You got it in {attempts} attempt{'s' if attempts > 1 else ''}!", "attempts": attempts})

@app.route("/restart", methods=["POST"])
def restart():
    session.clear()
    session["secret_number"] = random.randint(1, 100)
    session["attempts"] = 0
    return jsonify({"message": "New game started!"})

if __name__ == "__main__":
    app.run(debug=True)