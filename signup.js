const siteSignupForm = document.querySelector("#site-signup-form");
const signupPasswordInput = document.querySelector("#signup-password");
const signupPasswordConfirmInput = document.querySelector("#signup-password-confirm");
const signupSubmit = document.querySelector("#signup-submit");
const signupFeedback = document.querySelector("#signup-feedback");
const signupFormTarget = document.querySelector('iframe[name="signup-form-target"]');
let signupSubmissionPending = false;
let signupResponseTimeout = null;

function validateSignupPasswords() {
  const passwordsMatch = signupPasswordInput.value === signupPasswordConfirmInput.value;
  signupPasswordConfirmInput.setCustomValidity(passwordsMatch ? "" : "Passwords do not match.");
}

signupPasswordInput.addEventListener("input", validateSignupPasswords);
signupPasswordConfirmInput.addEventListener("input", validateSignupPasswords);

siteSignupForm.addEventListener("submit", (event) => {
  validateSignupPasswords();
  if (!siteSignupForm.reportValidity()) {
    event.preventDefault();
    return;
  }

  signupSubmissionPending = true;
  signupSubmit.disabled = true;
  signupFeedback.textContent = "Sending your demo account to Google Forms…";
  signupFeedback.hidden = false;
  signupResponseTimeout = window.setTimeout(() => {
    signupSubmissionPending = false;
    signupSubmit.disabled = false;
    signupFeedback.textContent = "Google Forms did not respond in time. Check your connection and try again.";
  }, 20000);
});

signupFormTarget.addEventListener("load", () => {
  if (!signupSubmissionPending) return;

  signupSubmissionPending = false;
  window.clearTimeout(signupResponseTimeout);
  signupSubmit.disabled = false;
  signupPasswordInput.value = "";
  signupPasswordConfirmInput.value = "";
  signupFeedback.textContent = "Google Forms responded, but this mockup cannot verify that the account was saved. Check the DEECO Accounts sheet before signing in.";
  signupFeedback.focus();
});
