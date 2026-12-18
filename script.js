/* Site público LINA PIZZA: conteúdo remoto, WhatsApp, navegação e animações. */
import { db } from "./firebase-config.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";

const DEFAULT_CONFIG = {
  brand: "LINA PIZZA", whatsapp: "5541985406475", theme: "dark",
  heroTitle: "Pizzetas para o seu negócio crescer.",
  heroText: "Uma solução prática e saborosa para cafeterias, bares, botecos, lanchonetes, restaurantes e pequenos mercados de Curitiba.",
  logoUrl: "", showBusiness: true, showProducts: true, showBenefits: true, showPricing: true,
  showProcess: true, showStory: true, showResellers: true
};
const WHATSAPP_MESSAGES = {
  empresa: "Olá! Tenho uma cafeteria / bar / boteco / restaurante e gostaria de conhecer as condições de atacado da LINA PIZZA. Pode me enviar o catálogo, os preços e as informações para fazer um pedido?",
  empreendedor: "Olá! Tenho interesse em começar a revender as pizzetas da LINA PIZZA. Quero entender como funciona a parceria para vender primeiro, fazer meu pedido, retirar e pagar na retirada. Pode me explicar as condições?",
  geral: "Olá! Gostaria de conhecer as pizzetas congeladas e as condições comerciais da LINA PIZZA."
};

function whatsappUrl(number, message) {
  const clean = String(number || DEFAULT_CONFIG.whatsapp).replace(/\D/g, "");
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}
function applyPublicConfig(config) {
  document.querySelectorAll("[data-brand]").forEach(el => el.textContent = config.brand || DEFAULT_CONFIG.brand);
  const title = document.getElementById("public-hero-title");
  if (title && config.heroTitle) title.textContent = config.heroTitle;
  const heroText = document.getElementById("public-hero-text");
  if (heroText && config.heroText) heroText.textContent = config.heroText;
  document.querySelectorAll("[data-public-section]").forEach(section => {
    const key = section.dataset.publicSection;
    section.hidden = config[key] === false;
  });
  document.querySelectorAll("[data-logo]").forEach(img => {
    img.src = config.logoUrl || "logo.png";
    img.alt = config.brand || "LINA PIZZA";
    img.onerror = () => { img.src = "logo.png"; };
  });
  if (config.accentColor) document.documentElement.style.setProperty("--gold", config.accentColor);
  document.querySelectorAll("[data-whatsapp]").forEach(link => {
    const kind = link.dataset.whatsapp || "geral";
    link.href = whatsappUrl(config.whatsapp, WHATSAPP_MESSAGES[kind] || WHATSAPP_MESSAGES.geral);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });
  document.body.classList.toggle("theme-light", config.theme === "light");
  if (config.metaDescription) {
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = config.metaDescription;
  }
}
function setupMenu() {
  const toggle = document.querySelector(".menu-toggle"), nav = document.querySelector(".nav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false");
  }));
}
function setupReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    items.forEach(item => item.classList.add("visible")); return;
  }
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); }
  }), { threshold: .1 });
  items.forEach(item => observer.observe(item));
}

// A leitura pública é liberada pelas regras do Firestore; somente o painel autenticado pode gravar.
async function loadPublishedConfig() {
  try {
    const snapshot = await getDoc(doc(db, "siteConfig", "public"));
    if (snapshot.exists()) return { ...DEFAULT_CONFIG, ...snapshot.data() };
  } catch (error) { console.warn("Não foi possível carregar a configuração remota; usando o padrão.", error); }
  return { ...DEFAULT_CONFIG };
}

document.addEventListener("DOMContentLoaded", async () => {
  applyPublicConfig(await loadPublishedConfig());
  setupMenu(); setupReveal();
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
});
