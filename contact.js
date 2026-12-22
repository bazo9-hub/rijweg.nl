// contact.js
function renderContact() {
  document.getElementById("v-contact").innerHTML = `
    <h1>${t("contactTitle")}</h1>
    <p>${t("contactText")}</p>`;
}
document.addEventListener("langchange", renderContact);
