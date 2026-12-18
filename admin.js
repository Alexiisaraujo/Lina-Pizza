/* Painel administrativo LINA PIZZA com Firebase Authentication e Cloud Firestore. */
import { auth, db } from "./firebase-config.js";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";
import { doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";

const DEFAULTS = {
  brand:"LINA PIZZA", whatsapp:"5541985406475",
  heroTitle:"Pizzetas para o seu negócio crescer.",
  heroText:"Uma solução prática e saborosa para cafeterias, bares, botecos, lanchonetes, restaurantes e pequenos mercados de Curitiba.",
  metaDescription:"Pizzetas congeladas de mussarela e linguiça no atacado em Curitiba.",
  logoUrl:"", faviconUrl:"", theme:"dark", accentColor:"#d9aa58",
  showBusiness:true, showProducts:true, showBenefits:true, showPricing:true, showProcess:true,
  showStory:true, showResellers:true, extraProductsEnabled:false, extraProducts:[]
};
let config = { ...DEFAULTS };
let currentUser = null;
const $ = id => document.getElementById(id);
const configRef = doc(db, "siteConfig", "public");

function toast(message, isError = false) {
  const node = $("toast"); if (!node) return;
  node.textContent = message;
  node.classList.toggle("error-toast", isError);
  node.classList.add("show");
  window.setTimeout(() => node.classList.remove("show"), 3200);
}
function showLoginError(message) { $("login-error").textContent = message; }
function showApp(user) {
  currentUser = user;
  $("login-screen").hidden = true;
  $("admin-app").hidden = false;
  $("connection-status").textContent = `Firebase conectado · ${user.email || "Administrador"}`;
  $("connection-status").style.color = "#8fbd8b";
  loadRemoteConfig().then(loadForm).catch(error => toast(`Erro ao carregar dados: ${error.message}`, true));
}
async function loadRemoteConfig() {
  const snapshot = await getDoc(configRef);
  config = snapshot.exists() ? { ...DEFAULTS, ...snapshot.data() } : { ...DEFAULTS };
}
async function login(event) {
  event.preventDefault(); showLoginError("");
  const email = $("login-email").value.trim();
  const password = $("login-password").value;
  try { await signInWithEmailAndPassword(auth, email, password); }
  catch (error) {
    const messages = {
      "auth/invalid-credential":"E-mail ou senha incorretos.",
      "auth/too-many-requests":"Muitas tentativas. Aguarde e tente novamente.",
      "auth/invalid-email":"O e-mail informado não é válido."
    };
    showLoginError(messages[error.code] || "Não foi possível entrar. Confira o acesso e tente novamente.");
  }
}
async function resetPassword() {
  const email = $("login-email").value.trim();
  if (!email) return showLoginError("Informe seu e-mail acima para receber o link de redefinição.");
  try { await sendPasswordResetEmail(auth, email); showLoginError("Se o e-mail estiver cadastrado, você receberá um link para redefinir a senha."); }
  catch { showLoginError("Não foi possível enviar o e-mail. Confira o endereço e as configurações do Firebase."); }
}
async function saveConfig() {
  collectForm();
  if (!currentUser) return toast("Entre com sua conta administrativa para publicar alterações.", true);
  try {
    await setDoc(configRef, { ...config, updatedAt: serverTimestamp(), updatedBy: currentUser.uid });
    toast("Alterações publicadas no Firebase com sucesso.");
  } catch (error) { toast(`Não foi possível salvar: ${error.message}`, true); }
}
function collectForm() {
  config.brand = $("brand").value.trim() || DEFAULTS.brand;
  config.whatsapp = $("whatsapp").value.replace(/\D/g, "");
  config.heroTitle = $("heroTitle").value.trim();
  config.heroText = $("heroText").value.trim();
  config.metaDescription = $("metaDescription").value.trim();
  config.logoUrl = $("logoUrl").value.trim();
  config.theme = document.querySelector('input[name="theme"]:checked')?.value || "dark";
  config.faviconUrl = $("faviconUrl").value.trim();
  config.accentColor = $("accentColor").value;
  ["showBusiness","showProducts","showBenefits","showPricing","showProcess","showStory","showResellers","extraProductsEnabled"].forEach(id => config[id] = $(id).checked);
}
function loadForm() {
  $("brand").value = config.brand;
  $("whatsapp").value = config.whatsapp;
  $("heroTitle").value = config.heroTitle;
  $("heroText").value = config.heroText;
  $("metaDescription").value = config.metaDescription;
  $("logoUrl").value = config.logoUrl || "";
  $("faviconUrl").value = config.faviconUrl || "";
  $("accentColor").value = config.accentColor || "#d9aa58";
  ["showBusiness","showProducts","showBenefits","showPricing","showProcess","showStory","showResellers","extraProductsEnabled"].forEach(id => $(id).checked = config[id] !== false);
  const theme = document.querySelector(`input[name="theme"][value="${config.theme}"]`);
  if (theme) theme.checked = true;
  updateLogoPreview(); renderExtraProducts();
}
function updateLogoPreview() {
  const url = $("logoUrl").value.trim(), image = $("logo-preview"), placeholder = $("logo-placeholder");
  image.onload = () => { image.hidden = false; placeholder.hidden = true; };
  image.onerror = () => { image.hidden = true; placeholder.hidden = false; placeholder.textContent = "Não foi possível carregar esta imagem."; };
  image.src = url || "logo.png";
}
function setupTabs() {
  document.querySelectorAll("#side-nav button").forEach(button => button.addEventListener("click", () => {
    document.querySelectorAll("#side-nav button").forEach(item => item.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach(panel => panel.classList.remove("active"));
    button.classList.add("active"); $("tab-" + button.dataset.tab).classList.add("active");
    $("page-title").textContent = button.textContent;
  }));
}
function renderExtraProducts() {
  const enabled = $("extraProductsEnabled").checked;
  $("extra-products-area").hidden = enabled; $("extra-product-form").hidden = !enabled;
  $("extra-list").innerHTML = "";
  (config.extraProducts || []).forEach((product, index) => {
    const row = document.createElement("div"); row.className = "extra-item";
    const name = document.createElement("span"); name.textContent = `${product.name} · ${product.price || "Preço sob consulta"}`;
    const remove = document.createElement("button"); remove.className = "logout"; remove.textContent = "Excluir";
    remove.addEventListener("click", () => { if (confirm("Deseja excluir este produto?")) { config.extraProducts.splice(index, 1); renderExtraProducts(); } });
    row.append(name, remove); $("extra-list").append(row);
  });
}
function addExtraProduct() {
  const name = $("extraName").value.trim(), link = $("extraLink").value.trim();
  if (!name) return toast("Informe o nome do produto.", true);
  if (link && !/^https?:\/\//i.test(link)) return toast("O link deve começar com https:// ou http://.", true);
  config.extraProducts = config.extraProducts || [];
  config.extraProducts.push({ name, price:$("extraPrice").value.trim(), description:$("extraDescription").value.trim(), image:$("extraImage").value.trim(), link });
  ["extraName","extraPrice","extraDescription","extraImage","extraLink"].forEach(id => $(id).value = "");
  renderExtraProducts(); toast("Produto adicionado. Salve as alterações para publicar.");
}
function exportBackup() {
  collectForm();
  const blob = new Blob([JSON.stringify(config, null, 2)], { type:"application/json" });
  const url = URL.createObjectURL(blob), link = document.createElement("a");
  link.href = url; link.download = "lina-pizza-backup.json"; link.click(); URL.revokeObjectURL(url);
}
async function importBackup(file) {
  try { config = { ...DEFAULTS, ...JSON.parse(await file.text()) }; loadForm(); toast("Backup carregado. Salve para publicar."); }
  catch { toast("Arquivo JSON inválido.", true); }
}

document.addEventListener("DOMContentLoaded", () => {
  setupTabs();
  $("login-form").addEventListener("submit", login);
  $("reset-password").addEventListener("click", resetPassword);
  $("logout").addEventListener("click", () => signOut(auth));
  document.querySelectorAll(".save-button").forEach(button => button.addEventListener("click", saveConfig));
  $("logoUrl").addEventListener("input", updateLogoPreview);
  $("extraProductsEnabled").addEventListener("change", renderExtraProducts);
  $("add-extra").addEventListener("click", addExtraProduct);
  $("export-config").addEventListener("click", exportBackup);
  $("import-config").addEventListener("change", event => { if (event.target.files[0]) importBackup(event.target.files[0]); });
  onAuthStateChanged(auth, user => {
    if (user) showApp(user);
    else { currentUser = null; $("admin-app").hidden = true; $("login-screen").hidden = false; }
  });
});
