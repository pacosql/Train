const F = ["first", "last", "preferred", "legal", "email", "phone", "linkedin", "website", "address", "postal", "city", "region", "country", "company", "title", "salario", "d_genero", "d_raza", "d_orientacion", "d_trans", "d_discapacidad", "d_veterano", "d_hispano"];
const CV = ["partner", "preventa", "direccion"];
const $ = (id) => document.getElementById(id);
const b64 = (file) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(file); });

chrome.storage.local.get(["perfil", "cvs"], ({ perfil = {}, cvs = {} }) => {
  F.forEach((k) => ($(k).value = perfil[k] || ""));
  CV.forEach((k) => ($("st_" + k).textContent = cvs[k] ? "✓ guardado: " + cvs[k].name : ""));
});
$("save").addEventListener("click", async () => {
  const perfil = {}; F.forEach((k) => (perfil[k] = $(k).value.trim()));
  const { cvs = {} } = await chrome.storage.local.get("cvs");
  for (const k of CV) {
    const f = $("cv_" + k).files[0];
    if (f) cvs[k] = { name: f.name, type: f.type || "application/pdf", data: await b64(f) };
  }
  await chrome.storage.local.set({ perfil, cvs });
  CV.forEach((k) => ($("st_" + k).textContent = cvs[k] ? "✓ guardado: " + cvs[k].name : ""));
  $("ok").textContent = cvs.partner ? "✓ Guardado. Ya puedes abrir ofertas." : "✓ Datos guardados. Falta subir el CV principal.";
});
