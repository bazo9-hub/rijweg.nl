// contact.js
function renderContact() {
  document.getElementById("v-contact").innerHTML = `
    <h1>${t("contactTitle")}</h1>
    <p>${t("contactText")}</p>
    <p><a href="mailto:YOUR_EMAIL_HERE">info@rijweg.nl</a></p>`;
}
document.addEventListener("langchange", renderContact);
