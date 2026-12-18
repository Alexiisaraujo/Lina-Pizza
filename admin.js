/* Painel administrativo LINA PIZZA — Firebase Authentication + Cloud Firestore. */
import { auth, db } from "/firebase-config.js";
import {
  signInWithEmailAndPassword, onAuthStateChanged, signOut,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";
import {
  doc, getDoc, setDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";

const DEFAULTS = {
  brand: "LINA PIZZA",
  whatsapp: "5541985406475",
  heroTitle: "Pizzetas para o seu negócio crescer.",
  heroText: "Uma solução prática e saborosa para cafeterias, bares, botecos, lanchonetes, restaurantes e pequenos mercados de Curitiba.",
  metaDescription: "Pizzetas congeladas de mussarela e linguiça no atacado em Curitiba.",
  logoUrl: "", faviconUrl: "", theme: "dark", accentColor: "#d9aa58",
  showBusiness: true, showProducts: true, showBenefits: true,
  showPricing: true, showProcess: true, showStory: true,
  showResellers: true, extraProductsEnabled: false, extraProducts: []
};

const $ = id => document.getElementById(id);
const configRef = doc(db, "siteConfig", "public");
let config = structuredClone(DEFAULTS);
let currentUser = null;
let busy = false;

function toast(message, isError = false) {
  const node = $("toast");
  if (!node) return;
  node.textContent = message;
  node.classList.toggle("error-toast", isError);
  node.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => node.classList.remove("show"), 4500);
}

function showLoginError(message, isError = true) {
  const node = $("login-error");
  if (!node) return;
  node.textContent = message;
  node.classList.toggle("error", isError);
  node.classList.toggle("success-message", !isError);
}

function firebaseMessage(error) {
  const messages = {
    "auth/invalid-credential": "E-mail ou senha incorretos.",
    "auth/invalid-login-credentials": "E-mail ou senha incorretos.",
    "auth/user-not-found": "Não existe usuário com esse e-mail no Firebase Authentication.",
    "auth/wrong-password": "Senha incorreta. Confira e tente novamente.",
    "auth/too-many-requests": "Muitas tentativas. Aguarde alguns minutos e tente novamente.",
    "auth/invalid-email": "O formato do e-mail não é válido.",
    "auth/network-request-failed": "Falha de conexão. Verifique sua internet e tente novamente.",
    "auth/operation-not-allowed": "Ative o método E-mail/senha no Firebase Authentication.",
    "auth/unauthorized-domain": "Adicione lina-pizza.vercel.app aos domínios autorizados do Firebase Authentication.",
    "permission-denied": "O Firebase bloqueou esta operação. Confira as regras do Firestore e o e-mail autorizado.",
    "unavailable": "O Firestore está indisponível no momento. Tente novamente."
  };
  return messages[error?.code] || `Não foi possível concluir. ${error?.message || "Verifique as configurações do Firebase."}`;
}

function setBusy(value) {
  busy = value;
  const submit = $("login-form")?.querySelector('button[type="submit"]');
  if (submit) {
    submit.disabled = value;
    submit.textContent = value ? "Conectando..." : "Entrar no painel";
  }
}

async function login(event) {
  event.preventDefault();
  if (busy) return;
  showLoginError("");
  const email = $("login-email").value.trim();
  const password = $("login-password").value;
  if (!email || !password) return showLoginError("Informe seu e-mail e sua senha.");
  setBusy(true);
  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    showLoginError(firebaseMessage(error));
  } finally {
    setBusy(false);
  }
}

async function resetPassword() {
  const email = $("login-email").value.trim();
  if (!email) return showLoginError("Digite seu e-mail no campo acima para receber o link de redefinição.");
  try {
    await sendPasswordResetEmail(auth, email);
    showLoginError("Se o endereço estiver cadastrado, você receberá um link para redefinir a senha.", false);
  } catch (error) {
    showLoginError(firebaseMessage(error));
  }
}

async function loadRemoteConfig() {
  const snapshot = await getDoc(configRef);
  config = snapshot.exists() ? { ...structuredClone(DEFAULTS), ...snapshot.data() } : structuredClone(DEFAULTS);
  if (!Array.isArray(config.extraProducts)) config.extraProducts = [];
}

function showApp(user) {
  currentUser = user;
  $("login-screen").hidden = true;
  $("admin-app").hidden = false;
  $("connection-status").textContent = `Autenticado · ${user.email || "Administrador"}`;
  $("connection-status").style.color = "#8fbd8b";
  loadRemoteConfig()
    .then(() => {
      if (currentUser?.uid === user.uid) loadForm();
    })
    .catch(error => {
      toast(firebaseMessage(error), true);
      $("connection-status").textContent = "Falha ao carregar Firestore";
      $("connection-status").style.color = "#ff9b8f";
    });
}

async function saveConfig() {
  if (busy) return;
  if (!currentUser) return toast("Sua sessão expirou. Entre novamente.", true);
  collectForm();
  busy = true;
  document.querySelectorAll(".save-button").forEach(button => {
    button.disabled = true;
    button.dataset.originalText ||= button.textContent;
    button.textContent = "Salvando...";
  });
  try {
    await setDoc(configRef, {
      ...config,
      updatedAt: serverTimestamp(),
      updatedBy: currentUser.uid
    });
    toast("Alterações publicadas no site com sucesso.");
  } catch (error) {
    toast(firebaseMessage(error), true);
  } finally {
    busy = false;
    document.querySelectorAll(".save-button").forEach(button => {
      button.disabled = false;
      button.textContent = button.dataset.originalText || "Salvar alterações";
    });
  }
}

function collectForm() {
  const value = id => $(id)?.value ?? "";
  config.brand = value("brand").trim() || DEFAULTS.brand;
  config.whatsapp = value("whatsapp").replace(/\D/g, "") || DEFAULTS.whatsapp;
  config.heroTitle = value("heroTitle").trim() || DEFAULTS.heroTitle;
  config.heroText = value("heroText").trim() || DEFAULTS.heroText;
  config.metaDescription = value("metaDescription").trim() || DEFAULTS.metaDescription;
  config.logoUrl = value("logoUrl").trim();
  config.faviconUrl = value("faviconUrl").trim();
  config.theme = document.querySelector('input[name="theme"]:checked')?.value || "dark";
  config.accentColor = value("accentColor") || DEFAULTS.accentColor;
  [
    "showBusiness", "showProducts", "showBenefits", "showPricing",
    "showProcess", "showStory", "showResellers", "extraProductsEnabled"
  ].forEach(id => { if ($(id)) config[id] = $(id).checked; });
}

function loadForm() {
  $("brand").value = config.brand || DEFAULTS.brand;
  $("whatsapp").value = config.whatsapp || DEFAULTS.whatsapp;
  $("heroTitle").value = config.heroTitle || DEFAULTS.heroTitle;
  $("heroText").value = config.heroText || DEFAULTS.heroText;
  $("metaDescription").value = config.metaDescription || DEFAULTS.metaDescription;
  $("logoUrl").value = config.logoUrl || "";
  $("faviconUrl").value = config.faviconUrl || "";
  $("accentColor").value = config.accentColor || DEFAULTS.accentColor;
  [
    "showBusiness", "showProducts", "showBenefits", "showPricing",
    "showProcess", "showStory", "showResellers", "extraProductsEnabled"
  ].forEach(id => { $(id).checked = config[id] !== false; });
  const theme = document.querySelector(`input[name="theme"][value="${config.theme}"]`);
  if (theme) theme.checked = true;
  updateLogoPreview();
  renderExtraProducts();
}

function updateLogoPreview() {
  const image = $("logo-preview"), placeholder = $("logo-placeholder");
  if (!image || !placeholder) return;
  image.onload = () => { image.hidden = false; placeholder.hidden = true; };
  image.onerror = () => {
    image.hidden = true;
    placeholder.hidden = false;
    placeholder.textContent = "Não foi possível carregar o logotipo. Verifique a URL.";
  };
  image.src = $("logoUrl").value.trim() || "/logo.png";
}

function setupTabs() {
  document.querySelectorAll("#side-nav button").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll("#side-nav button").forEach(item => item.classList.toggle("active", item === button));
      document.querySelectorAll(".tab-panel").forEach(panel => panel.classList.remove("active"));
      const panel = $("tab-" + button.dataset.tab);
      if (panel) panel.classList.add("active");
      $("page-title").textContent = button.textContent.trim();
    });
  });
}

function renderExtraProducts() {
  const enabled = $("extraProductsEnabled").checked;
  $("extra-products-area").hidden = enabled;
  $("extra-product-form").hidden = !enabled;
  $("extra-list").replaceChildren();
  (config.extraProducts || []).forEach((product, index) => {
    const row = document.createElement("div");
    row.className = "extra-item";
    const name = document.createElement("span");
    name.textContent = `${product.name || "Produto"} · ${product.price || "Preço sob consulta"}`;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "logout";
    remove.textContent = "Excluir";
    remove.addEventListener("click", () => {
      if (confirm("Deseja excluir este produto?")) {
        config.extraProducts.splice(index, 1);
        renderExtraProducts();
        toast("Produto removido. Salve as alterações para publicar.");
      }
    });
    row.append(name, remove);
    $("extra-list").append(row);
  });
}

function addExtraProduct() {
  const name = $("extraName").value.trim();
  const link = $("extraLink").value.trim();
  if (!name) return toast("Informe o nome do produto.", true);
  if (link && !/^https?:\/\//i.test(link)) return toast("O link deve começar com http:// ou https://.", true);
  config.extraProducts ||= [];
  config.extraProducts.push({
    name,
    price: $("extraPrice").value.trim(),
    description: $("extraDescription").value.trim(),
    image: $("extraImage").value.trim(),
    link
  });
  ["extraName", "extraPrice", "extraDescription", "extraImage", "extraLink"].forEach(id => $(id).value = "");
  renderExtraProducts();
  toast("Produto adicionado. Clique em Salvar alterações para publicar.");
}

function exportBackup() {
  collectForm();
  const blob = new Blob([JSON.stringify(config, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "lina-pizza-backup.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function importBackup(file) {
  try {
    const parsed = JSON.parse(await file.text());
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Formato inválido");
    config = { ...structuredClone(DEFAULTS), ...parsed };
    if (!Array.isArray(config.extraProducts)) config.extraProducts = [];
    loadForm();
    toast("Backup carregado. Salve para publicar.");
  } catch {
    toast("Arquivo JSON inválido ou incompatível.", true);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  setupTabs();
  $("login-form").addEventListener("submit", login);
  $("reset-password").addEventListener("click", resetPassword);
  $("logout").addEventListener("click", async () => {
    try { await signOut(auth); } catch (error) { toast(firebaseMessage(error), true); }
  });
  document.querySelectorAll(".save-button").forEach(button => button.addEventListener("click", saveConfig));
  $("logoUrl").addEventListener("input", updateLogoPreview);
  $("extraProductsEnabled").addEventListener("change", renderExtraProducts);
  $("add-extra").addEventListener("click", addExtraProduct);
  $("export-config").addEventListener("click", exportBackup);
  $("import-config").addEventListener("change", event => {
    if (event.target.files?.[0]) importBackup(event.target.files[0]);
    event.target.value = "";
  });
  onAuthStateChanged(auth, user => {
    if (user) showApp(user);
    else {
      currentUser = null;
      $("admin-app").hidden = true;
      $("login-screen").hidden = false;
    }
  });
});
