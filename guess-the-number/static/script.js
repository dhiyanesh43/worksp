// script.js — Handles user interaction for "Guess the Number"

// Track the last guess to help move the hint bar
let lastGuess = 50;

// Allow pressing Enter key to submit a guess
document.getElementById("guess-input").addEventListener("keydown", function (e) {
  if (e.key === "Enter") submitGuess();
});

/**
 * submitGuess()
 * Reads the input, sends it to /guess via fetch, and updates the UI.
 */
async function submitGuess() {
  const input = document.getElementById("guess-input");
  const guess = input.value.trim();

  // Basic client-side check
  if (guess === "") {
    showResult("error", "⚠️ Please enter a number first.");
    return;
  }

  try {
    // Send the guess to the Flask backend as JSON
    const response = await fetch("/guess", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guess: guess })
    });

    const data = await response.json();

    // Handle server-side validation errors
    if (data.error) {
      showResult("error", "⚠️ " + data.error);
      return;
    }

    // Update the attempts counter with a small pop animation
    updateAttempts(data.attempts);

    // Update hint bar position (shows how close the guess is)
    updateHintBar(parseInt(guess), data.result);

    // Show the result message
    showResult(data.result, data.message);

    // If the guess was correct, disable input and guess button
    if (data.result === "correct") {
      input.disabled = true;
      document.getElementById("guess-btn").disabled = true;
      document.getElementById("guess-btn").style.opacity = "0.4";
    }

  } catch (err) {
    showResult("error", "Something went wrong. Please try again.");
    console.error(err);
  }

  // Clear the input and refocus for the next guess
  input.value = "";
  if (!input.disabled) input.focus();
}

/**
 * restartGame()
 * Calls /restart, resets the UI back to a fresh state.
 */
async function restartGame() {
  try {
    await fetch("/restart", { method: "POST" });
  } catch (err) {
    console.error("Restart failed:", err);
  }

  // Reset UI elements
  document.getElementById("attempts-count").textContent = "0";
  document.getElementById("result-box").className = "result-box hidden";
  document.getElementById("result-message").textContent = "";

  const input = document.getElementById("guess-input");
  input.disabled = false;
  input.value = "";
  input.focus();

  const btn = document.getElementById("guess-btn");
  btn.disabled = false;
  btn.style.opacity = "1";

  // Reset hint bar to center
  updateHintBar(50, "reset");
  lastGuess = 50;
}

/**
 * showResult(type, message)
 * Displays a styled result box. type = "low" | "high" | "correct" | "error"
 */
function showResult(type, message) {
  const box = document.getElementById("result-box");
  const msg = document.getElementById("result-message");

  box.className = "result-box " + type;  // applies colour via CSS class
  msg.textContent = message;
}

/**
 * updateAttempts(count)
 * Updates the attempt counter with a bounce animation.
 */
function updateAttempts(count) {
  const el = document.getElementById("attempts-count");
  el.textContent = count;

  // Trigger pop animation
  el.classList.remove("pop");
  void el.offsetWidth;  // force reflow so animation restarts
  el.classList.add("pop");
  setTimeout(() => el.classList.remove("pop"), 200);
}

/**
 * updateHintBar(guess, result)
 * Moves the fill, thumb, and label to show where the guess lands.
 */
function updateHintBar(guess, result) {
  const fill  = document.getElementById("hint-fill");
  const thumb = document.getElementById("hint-thumb");
  const label = document.getElementById("hint-label");

  if (result === "reset") {
    fill.style.width          = "0%";
    thumb.style.left          = "0%";
    label.style.left          = "0%";
    label.classList.add("hidden");
    fill.style.background     = "var(--text)";
    thumb.style.background    = "var(--text)";
    return;
  }

  // Map 1–100 → 1%–99% so the thumb stays inside the track
  const pct = Math.max(1, Math.min(99, guess));

  fill.style.width       = pct + "%";
  thumb.style.left       = pct + "%";
  label.style.left       = pct + "%";
  label.textContent      = guess;
  label.classList.remove("hidden");

  if (result === "correct") {
    fill.style.background  = "var(--success)";
    thumb.style.background = "var(--success)";
  } else {
    fill.style.background  = "var(--text)";
    thumb.style.background = "var(--text)";
  }
}
