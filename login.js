const siteLoginForm = document.querySelector("#site-login-form");
const loginEmailInput = document.querySelector("#login-email");
const loginPasswordInput = document.querySelector("#login-password");
const loginSubmit = document.querySelector("#login-submit");
const loginFeedback = document.querySelector("#login-feedback");
const accountsCsvUrl = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTEV002sQpx3gRvO0rt3fHljROd0LIJw4wrVuRN_gwZrUDAV1EsQj6AOY2izbBb2_WfByUzRz56mxhs/pub?gid=56592066&single=true&output=csv";

async function loadDemoAccounts() {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 12000);
  let response;
  try {
    response = await fetch(accountsCsvUrl, {
      cache: "no-store",
      signal: controller.signal,
    });
  } finally {
    window.clearTimeout(timeout);
  }
  if (!response.ok) {
    throw new Error(`The account spreadsheet returned ${response.status}.`);
  }

  const rows = parseCsvRows(await response.text());
  const headers = rows.shift()?.map((header) => header.trim().replace(/^\uFEFF/, "").toLowerCase()) ?? [];
  const emailColumn = headers.indexOf("email");
  const passwordColumn = headers.indexOf("password");
  if (emailColumn < 0 || passwordColumn < 0) {
    throw new Error("The account spreadsheet needs Email and Password columns.");
  }

  return rows.map((row) => ({
    email: (row[emailColumn] ?? "").trim().toLowerCase(),
    password: row[passwordColumn] ?? "",
  }));
}

siteLoginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!siteLoginForm.reportValidity() || loginSubmit.disabled) return;

  loginSubmit.disabled = true;
  loginFeedback.textContent = "Checking the demo account sheet…";
  loginFeedback.hidden = false;

  try {
    const accounts = await loadDemoAccounts();
    const email = loginEmailInput.value.trim().toLowerCase();
    const password = loginPasswordInput.value;
    const account = accounts.find((row) => row.email === email && row.password === password);

    if (!account) {
      loginFeedback.textContent = "Email or password is incorrect.";
      loginFeedback.focus();
      return;
    }

    sessionStorage.removeItem("dhla-demo-accepted-application-status");
    sessionStorage.setItem(demoSessionStorageKey, JSON.stringify({
      email: account.email,
      signedInAt: new Date().toISOString(),
    }));
    window.location.assign("index.html");
  } catch (error) {
    console.error("Unable to check the demo account sheet.", error);
    loginFeedback.textContent = error.name === "AbortError"
      ? "The account sheet check timed out. Please try again."
      : "The account sheet could not be read. For this mockup, use only a test sheet accessible to the page.";
    loginFeedback.focus();
  } finally {
    loginSubmit.disabled = false;
  }
});
