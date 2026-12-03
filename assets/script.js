// WhatsApp number in international format, digits only (e.g. "60123456789").
// Every "Contact" / "WhatsApp" / package button on the page uses this one value.
const WA_NUMBER = "60166320899";

const waLink = (text) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

// ---------- Lead form ----------
// Every contact button opens the lead form first. On submit the details are
// formatted into one WhatsApp message to the business number. Nothing is stored.
const dlg = document.getElementById("lead");
const form = document.getElementById("lead-form");
const stepForm = form.querySelector('[data-step="form"]');
const stepDone = form.querySelector('[data-step="done"]');
const errorBox = form.querySelector(".lead__error");
const reopen = form.querySelector(".lead__reopen");
const canDialog = typeof dlg.showModal === "function";

function openLead(trigger) {
  stepForm.hidden = false;
  stepDone.hidden = true;
  errorBox.hidden = true;
  form.querySelectorAll(".is-invalid").forEach((f) => f.classList.remove("is-invalid"));
  const f = form.elements;
  if (trigger.dataset.package) f.package.value = trigger.dataset.package;
  if (trigger.dataset.goal) f.goal.value = trigger.dataset.goal;
  closeMenu();
  dlg.showModal();
  document.documentElement.classList.add("lead-open");
  setTimeout(() => f.name.focus(), 50);
}
function closeLead() {
  dlg.close();
}
dlg.addEventListener("close", () => document.documentElement.classList.remove("lead-open"));

document.querySelectorAll("[data-wa]").forEach((el) => {
  // Fallback for very old browsers: a plain WhatsApp link with a short message.
  el.href = waLink(el.dataset.wa);
  el.target = "_blank";
  el.rel = "noopener";
  if (!canDialog) return;
  el.addEventListener("click", (e) => {
    e.preventDefault();
    openLead(el);
  });
});

form.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeLead));
// Tap outside the card to close
dlg.addEventListener("click", (e) => { if (e.target === dlg) closeLead(); });

function phoneOk(v) {
  const digits = v.replace(/\D/g, "");
  return digits.length >= 9 && digits.length <= 13;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = form.elements;
  const mealRadios = form.querySelectorAll('input[name="mealplan"]');
  const checks = [
    [f.name, f.name.value.trim().length >= 2],
    [f.phone, phoneOk(f.phone.value)],
    [f.goal, !!f.goal.value],
    [f.mealplan[0] || mealRadios[0], !!f.mealplan.value],
    [f.area, !!f.area.value],
  ];
  let firstBad = null;
  checks.forEach(([field, ok]) => {
    field.closest(".field").classList.toggle("is-invalid", !ok);
    if (!ok && !firstBad) firstBad = field;
  });
  if (firstBad) {
    errorBox.textContent = !phoneOk(f.phone.value) && f.phone === firstBad
      ? "Please enter a valid phone number."
      : "Please fill in the fields marked *.";
    errorBox.hidden = false;
    firstBad.focus();
    return;
  }
  errorBox.hidden = true;

  const val = (x) => x.value.trim();
  const area = [val(f.area), val(f.location)].filter(Boolean).join(" – ");
  const lines = [
    "*New enquiry – Alpha Wolf Fitness website*",
    "",
    `*Name:* ${val(f.name)}`,
    `*Phone:* ${val(f.phone)}`,
    val(f.age) ? `*Age:* ${val(f.age)}` : null,
    val(f.gender) ? `*Gender:* ${val(f.gender)}` : null,
    `*Goal:* ${val(f.goal)}`,
    `*Package:* ${val(f.package) || "Not sure yet"}`,
    `*Meal plan (RM400/month):* ${f.mealplan.value}`,
    `*Area:* ${area}`,
    `*Preferred time:* ${val(f.time) || "Flexible"}`,
    val(f.notes) ? `*Notes:* ${val(f.notes)}` : null,
  ].filter((l) => l !== null);

  const url = waLink(lines.join("\n"));
  reopen.href = url;
  const w = window.open(url, "_blank");
  if (w) { try { w.opener = null; } catch (_) {} }
  stepForm.hidden = true;
  stepDone.hidden = false;
});

// ---------- Mobile menu ----------
const body = document.body;
const menuBtn = document.querySelector(".menu-btn");
function closeMenu() {
  body.classList.remove("menu-open");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.setAttribute("aria-label", "Open menu");
}
menuBtn.addEventListener("click", () => {
  const open = body.classList.toggle("menu-open");
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
});
document.querySelectorAll(".nav a").forEach((a) => a.addEventListener("click", closeMenu));

// ---------- Reveal on scroll ----------
const revealEls = document.querySelectorAll(".card, .tiles, .program, .price-table, .trust, .about__logo");
if ("IntersectionObserver" in window) {
  revealEls.forEach((el) => el.classList.add("reveal"));
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }),
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => io.observe(el));
}

document.getElementById("year").textContent = new Date().getFullYear();
