/* Painel administrativo Lina Pizza.
   Modo local: demonstração em um navegador, sem autenticação segura ou sincronização.
   Modo Supabase: autenticação real e gravação compartilhada, após configurar URL, chave e SQL. */
const DEFAULTS = {
  brand:"LINA PIZZA", whatsapp:"5541985406475",
  heroTitle:"Mais sabor para seus clientes. Mais praticidade para o seu negócio.",
  heroText:"Pizzetas congeladas, feitas sob encomenda para cafeterias, bares, botecos, lanchonetes e revendedores de Curitiba.",
  metaDescription:"Pizzetas congeladas de mussarela e linguiça no atacado em Curitiba.",
  logoUrl:"", faviconUrl:"", theme:"dark", accentColor:"#d9aa58",
  showProducts:true, showBenefits:true, showPricing:true, showProcess:true, showStory:true, showResellers:true,
  extraProductsEnabled:false, extraProducts:[]
};
let config = { ...DEFAULTS };
let supabaseClient = null;
let localMode = false;
const $ = id => document.getElementById(id);

// Lê a configuração local e as credenciais públicas do Supabase.
function readStoredConfig() {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem("linaPizzaConfig") || "{}") }; }
  catch (error) { console.warn("Configuração local inválida:", error); return { ...DEFAULTS }; }
}
function getSupabaseSettings() {
  try { return JSON.parse(localStorage.getItem("linaSupabaseSettings") || "{}"); }
  catch { return {}; }
}
function connectClient() {
  const stored = getSupabaseSettings();
  const publicSettings = window.LINA_SUPABASE_CONFIG || {};
  const settings = { url: stored.url || publicSettings.url, key: stored.key || publicSettings.anonKey };
  if (settings.url && settings.key && window.supabase) {
    supabaseClient = window.supabase.createClient(settings.url, settings.key);
    return true;
  }
  return false;
}

// Exibe uma mensagem curta de sucesso ou erro.
function toast(message, isError = false) {
  const node = $("toast");
  if (!node) return;
  node.textContent = message;
  node.classList.toggle("error-toast", isError);
  node.classList.add("show");
  window.setTimeout(() => node.classList.remove("show"), 3000);
}

// Alterna entre tela de login e painel.
function showApp(isDemo) {
  localMode = isDemo;
  $("login-screen").hidden = true;
  $("admin-app").hidden = false;
  $("connection-status").textContent = isDemo ? "Demonstração local" : "Conectado ao Supabase";
  $("connection-status").style.color = isDemo ? "#d9b779" : "#8fbd8b";
  loadForm();
}

// Autenticação real do Supabase. Não existe senha fixa no JavaScript.
async function login(event) {
  event.preventDefault();
  $("login-error").textContent = "";
  if (!supabaseClient) {
    $("login-error").textContent = "Configure o Supabase em Configurações ou use a demonstração local.";
    return;
  }
  const { error } = await supabaseClient.auth.signInWithPassword({
    email: $("login-email").value.trim(), password: $("login-password").value
  });
  if (error) { $("login-error").textContent = error.message; return; }
  await loadRemoteConfig();
  showApp(false);
}

// Recupera configuração compartilhada. A política RLS do SQL controla quem pode escrever.
async function loadRemoteConfig() {
  if (!supabaseClient) return;
  const { data, error } = await supabaseClient.from("site_config").select("config").eq("id", 1).maybeSingle();
  if (error) throw error;
  if (data && data.config) config = { ...DEFAULTS, ...data.config };
  else config = { ...DEFAULTS };
}

// Salva no navegador ou no banco remoto, conforme o modo ativo.
async function saveConfig() {
  collectForm();
  try {
    if (localMode) {
      localStorage.setItem("linaPizzaConfig", JSON.stringify(config));
      toast("Alterações salvas neste navegador.");
      return;
    }
    if (!supabaseClient) throw new Error("Supabase não configurado.");
    const { data: sessionData } = await supabaseClient.auth.getSession();
    if (!sessionData.session) throw new Error("Sua sessão expirou. Entre novamente.");
    const { error } = await supabaseClient.from("site_config").upsert({ id:1, config, updated_at:new Date().toISOString() });
    if (error) throw error;
    toast("Alterações publicadas com sucesso.");
  } catch (error) { toast(error.message || "Não foi possível salvar.", true); }
}

// Copia os valores dos campos para o objeto que alimenta o site.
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
  config.showProducts = $("showProducts").checked;
  config.showBenefits = $("showBenefits").checked;
  config.showPricing = $("showPricing").checked;
  config.showProcess = $("showProcess").checked;
  config.showStory = $("showStory").checked;
  config.showResellers = $("showResellers").checked;
  config.extraProductsEnabled = $("extraProductsEnabled").checked;
}

// Preenche os campos com a configuração carregada.
function loadForm() {
  $("brand").value = config.brand;
  $("whatsapp").value = config.whatsapp;
  $("heroTitle").value = config.heroTitle;
  $("heroText").value = config.heroText;
  $("metaDescription").value = config.metaDescription;
  $("logoUrl").value = config.logoUrl || "";
  $("faviconUrl").value = config.faviconUrl || "";
  $("accentColor").value = config.accentColor || "#d9aa58";
  ["showProducts","showBenefits","showPricing","showProcess","showStory","showResellers","extraProductsEnabled"].forEach(id => $(id).checked = config[id] !== false);
  const theme = document.querySelector(`input[name="theme"][value="${config.theme}"]`);
  if (theme) theme.checked = true;
  updateLogoPreview();
  renderExtraProducts();
}

// Verifica se a URL da imagem é utilizável antes de mostrar a prévia.
function updateLogoPreview() {
  const url = $("logoUrl").value.trim();
  const image = $("logo-preview");
  const placeholder = $("logo-placeholder");
  if (!url) { image.onload = () => { image.hidden = false; placeholder.hidden = true; }; image.onerror = () => { image.hidden = true; placeholder.hidden = false; }; image.src = "logo.png"; return; }
  image.onload = () => { image.hidden = false; placeholder.hidden = true; };
  image.onerror = () => { image.hidden = true; placeholder.hidden = false; placeholder.textContent = "Não foi possível carregar esta imagem."; };
  image.src = url;
}

// Navegação por abas do painel.
function setupTabs() {
  document.querySelectorAll("#side-nav button").forEach(button => button.addEventListener("click", () => {
    document.querySelectorAll("#side-nav button").forEach(item => item.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach(panel => panel.classList.remove("active"));
    button.classList.add("active");
    $("tab-" + button.dataset.tab).classList.add("active");
    $("page-title").textContent = button.textContent;
  }));
}

// Produtos extras ficam desativados por padrão. São dados de catálogo, não uma loja com checkout.
function renderExtraProducts() {
  const enabled = $("extraProductsEnabled").checked;
  $("extra-products-area").hidden = enabled;
  $("extra-product-form").hidden = !enabled;
  $("extra-list").innerHTML = "";
  (config.extraProducts || []).forEach((product, index) => {
    const row = document.createElement("div");
    row.className = "extra-item";
    const name = document.createElement("span");
    name.textContent = `${product.name} · ${product.price || "Preço sob consulta"}`;
    const remove = document.createElement("button");
    remove.className = "logout";
    remove.textContent = "Excluir";
    remove.addEventListener("click", () => {
      if (confirm("Deseja excluir este produto?")) {
        config.extraProducts.splice(index, 1);
        renderExtraProducts();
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
  if (link && !/^https?:\/\//i.test(link)) return toast("O link deve começar com https:// ou http://.", true);
  config.extraProducts = config.extraProducts || [];
  config.extraProducts.push({ name, price:$("extraPrice").value.trim(), description:$("extraDescription").value.trim(), image:$("extraImage").value.trim(), link });
  ["extraName","extraPrice","extraDescription","extraImage","extraLink"].forEach(id => $(id).value = "");
  renderExtraProducts();
  toast("Produto adicionado. Salve as alterações para persistir.");
}

// Exporta e importa cópias JSON para facilitar manutenção.
function exportBackup() {
  collectForm();
  const blob = new Blob([JSON.stringify(config, null, 2)], { type:"application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = "lina-pizza-backup.json"; link.click();
  URL.revokeObjectURL(url);
}
async function importBackup(file) {
  try {
    const imported = JSON.parse(await file.text());
    config = { ...DEFAULTS, ...imported };
    loadForm();
    toast("Backup carregado. Salve para aplicar.");
  } catch { toast("Arquivo JSON inválido.", true); }
}

document.addEventListener("DOMContentLoaded", () => {
  config = readStoredConfig();
  connectClient();
  setupTabs();
  $("login-form").addEventListener("submit", login);
  $("demo-login").addEventListener("click", () => { config = readStoredConfig(); showApp(true); });
  $("logout").addEventListener("click", async () => {
    if (!localMode && supabaseClient) await supabaseClient.auth.signOut();
    $("admin-app").hidden = true; $("login-screen").hidden = false;
  });
  document.querySelectorAll(".save-button").forEach(button => button.addEventListener("click", saveConfig));
  $("logoUrl").addEventListener("input", updateLogoPreview);
  $("extraProductsEnabled").addEventListener("change", renderExtraProducts);
  $("add-extra").addEventListener("click", addExtraProduct);
  $("export-config").addEventListener("click", exportBackup);
  $("import-config").addEventListener("change", event => { if (event.target.files[0]) importBackup(event.target.files[0]); });
  $("connect-supabase").addEventListener("click", () => {
    const url = $("supabaseUrl").value.trim(), key = $("supabaseKey").value.trim();
    if (!/^https:\/\/.+\.supabase\.co$/.test(url) || !key) return toast("Informe uma URL Supabase válida e a chave anon.", true);
    localStorage.setItem("linaSupabaseSettings", JSON.stringify({ url, key }));
    toast("Conexão salva. Recarregando...");
    setTimeout(() => location.reload(), 900);
  });
  const stored = getSupabaseSettings();
  const publicSettings = window.LINA_SUPABASE_CONFIG || {};
  $("supabaseUrl").value = stored.url || publicSettings.url || "";
  $("supabaseKey").value = stored.key || publicSettings.anonKey || "";
});
