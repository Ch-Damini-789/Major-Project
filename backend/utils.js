const zxcvbn = require("zxcvbn");

function strengthFromPlainText(password) {
  const result = zxcvbn(password || "");
  const labels = ["Very Weak", "Weak", "Fair", "Strong", "Excellent"];

  return {
    score: result.score,
    label: labels[result.score] || "Unknown",
    suggestions: result.feedback.suggestions || [],
    warning: result.feedback.warning || ""
  };
}

function strengthFromScore(score) {
  const labels = ["Very Weak", "Weak", "Fair", "Strong", "Excellent"];
  return labels[score] || "Unknown";
}

module.exports = { strengthFromPlainText, strengthFromScore };
