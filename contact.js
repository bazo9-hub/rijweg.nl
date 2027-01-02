// contact.js
// The contact page and the row of contact icons, which is also in the footer.

// The address is put together here, so the files of the site do not have it in one piece for spam bots.
const contactAddress = () => ["rijwegtheorie", ["gmail", "com"].join(".")].join("@");

const CONTACT_LINKS = [
  ["contact", "E-mail", () => `${"mail"}to:${contactAddress()}`],
  ["instagram", "Instagram", () => "https://www.instagram.com/rijweg.nl/"],
  ["tiktok", "TikTok", () => "https://www.tiktok.com/@rijwegtheorienl"],
  ["youtube", "YouTube", () => "https://www.youtube.com/@rijwegnl"]
];

// Only icons. The names are for screen readers.
const contactIcons = () => CONTACT_LINKS.map(([name, label, link]) =>
  `<li><a href="${link()}" aria-label="${label}"${name === "contact" ? "" : ` target="_blank" rel="noopener noreferrer"`}>${icon(name)}</a></li>`).join("");

document.getElementById("footContact").innerHTML = contactIcons();
document.getElementById("footYear").textContent = `© ${new Date().getFullYear()} RijWegTheorie.nl`; // always this year

function renderContact() {
  document.getElementById("v-contact").innerHTML = `
    <h1>${t("contactTitle")}</h1>
    <p>${t("contactText")}</p>
    <ul class="contact-icons">${contactIcons()}</ul>`;
}
document.addEventListener("langchange", renderContact);
