import {
  clearSession,
  getCurrentUser,
  loadSavedSession,
  loginUser,
  registerUser,
  saveSession,
} from "./api.js?v=4";

const elements = {
  authModal: document.querySelector("#auth-modal"),
  guestActions: document.querySelector("#guest-account-actions"),
  userActions: document.querySelector("#user-account-actions"),
  accountName: document.querySelector("#account-name"),
  logoutButton: document.querySelector("#logout"),
  loginForm: document.querySelector("#login-form"),
  registerForm: document.querySelector("#register-form"),
  loginError: document.querySelector("#login-error"),
  registerError: document.querySelector("#register-error"),
};

const authModal = bootstrap.Modal.getOrCreateInstance(elements.authModal);
let currentSession = loadSavedSession();

function renderAccount() {
  const isAuthenticated = Boolean(currentSession?.usuario);

  elements.guestActions.classList.toggle("d-none", isAuthenticated);
  elements.userActions.classList.toggle("d-none", !isAuthenticated);
  elements.userActions.classList.toggle("d-flex", isAuthenticated);
  elements.accountName.textContent = currentSession?.usuario?.nombre || "";
  elements.accountName.title = currentSession?.usuario?.email || "";
  window.dispatchEvent(new CustomEvent("alfie:auth-changed", { detail: currentSession }));
}

function showFormError(element, message) {
  element.textContent = message;
  element.classList.remove("d-none");
}

function clearFormError(element) {
  element.textContent = "";
  element.classList.add("d-none");
}

function setLoading(form, loading, loadingText) {
  const submitButton = form.querySelector('button[type="submit"]');

  if (!submitButton.dataset.defaultText) {
    submitButton.dataset.defaultText = submitButton.textContent;
  }

  submitButton.disabled = loading;
  submitButton.textContent = loading ? loadingText : submitButton.dataset.defaultText;
}

function copyGuestDataToNewUser(userId) {
  ["alfie-timer-settings", "alfie-study-projects", "alfie-study-sessions"].forEach((baseKey) => {
    const guestKey = `${baseKey}:guest`;
    const userKey = `${baseKey}:user:${userId}`;
    const guestValue = localStorage.getItem(guestKey);

    if (guestValue !== null && localStorage.getItem(userKey) === null) {
      localStorage.setItem(userKey, guestValue);
    }
  });
}

function completeAuthentication(authPayload, importGuestData = false) {
  if (importGuestData) copyGuestDataToNewUser(authPayload.usuario.id);
  currentSession = authPayload;
  saveSession(authPayload.token, authPayload.usuario);
  // Recargar hace que app.js reconstruya sus arrays con las claves del nuevo usuario.
  window.location.reload();
}

async function handleLogin(event) {
  event.preventDefault();
  clearFormError(elements.loginError);
  const formData = new FormData(elements.loginForm);

  try {
    setLoading(elements.loginForm, true, "Entrando...");
    const authPayload = await loginUser(formData.get("email"), formData.get("password"));
    completeAuthentication(authPayload);
  } catch (error) {
    showFormError(elements.loginError, error.message);
  } finally {
    setLoading(elements.loginForm, false);
  }
}

async function handleRegister(event) {
  event.preventDefault();
  clearFormError(elements.registerError);
  const formData = new FormData(elements.registerForm);
  const password = formData.get("password");

  if (password !== formData.get("passwordConfirmation")) {
    showFormError(elements.registerError, "Las contraseñas no coinciden.");
    return;
  }

  try {
    setLoading(elements.registerForm, true, "Creando cuenta...");
    const authPayload = await registerUser(
      formData.get("nombre"),
      formData.get("email"),
      password,
    );
    completeAuthentication(authPayload, true);
  } catch (error) {
    showFormError(elements.registerError, error.message);
  } finally {
    setLoading(elements.registerForm, false);
  }
}

function logout() {
  clearSession();
  window.location.reload();
}

async function validateSavedSession() {
  if (!currentSession) return;

  // Primero mostramos la sesión guardada y después comprobamos el token con el backend.
  renderAccount();

  try {
    currentSession.usuario = await getCurrentUser(currentSession.token);
    saveSession(currentSession.token, currentSession.usuario);
    renderAccount();
  } catch (error) {
    // Un fallo de conexión no debe cerrar la sesión; un token inválido se revisará
    // de nuevo cuando hagamos la primera operación sincronizada.
    if (error.message !== "No se pudo conectar con el backend de Alfie.") logout();
  }
}

elements.loginForm.addEventListener("submit", handleLogin);
elements.registerForm.addEventListener("submit", handleRegister);
elements.logoutButton.addEventListener("click", logout);
elements.authModal.addEventListener("hidden.bs.modal", () => {
  clearFormError(elements.loginError);
  clearFormError(elements.registerError);
});

renderAccount();
validateSavedSession();
