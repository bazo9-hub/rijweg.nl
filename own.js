// own.js
// Private data of the visitor that is not about points: every feature registers its own piece with ownData().
// Without an account it is saved on this device. For a signed-in user it is saved in `account.extra`, and account.js
// keeps it in the private document users/{uid}, in the field "extra". It never goes to the leaderboard.

const OWN = {};

// name: key on the device and in the account. merge(a, b): puts two versions together and leaves out anything invalid;
// a and b can be missing, so merge() is an empty start.
function ownData(name, merge) {
  OWN[name] = { merge, guest: merge(readStore(name)) };
  if (account) account.extra[name] = merge(account.extra[name]);
  return {
    get value() { return account ? account.extra[name] : OWN[name].guest; },
    set value(next) {
      if (account) account.extra[name] = next;
      else OWN[name].guest = next;
      saveOwn(name);
    }
  };
}

function saveOwn(...names) {
  for (const name of names) writeStore(name, textOf(OWN[name].guest) === textOf(OWN[name].merge()) ? null : OWN[name].guest);
  writeStore("account", account);
  document.dispatchEvent(new CustomEvent("own", { detail: names }));
}

// The same text for the same data, also when the server gives the keys in another order.
const textOf = data => JSON.stringify(data, (_, v) => v && typeof v === "object" && !Array.isArray(v)
  ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : 1)) : v);

// Two versions of everything together. Pieces this version of the site does not know are kept.
function mergeOwn(a, b) {
  const all = { ...a, ...b };
  for (const name in OWN) all[name] = OWN[name].merge(a?.[name], b?.[name]);
  return all;
}

// At sign-in the data of this device moves to the account.
function takeDeviceOwn() {
  account.extra = mergeOwn(account.extra, Object.fromEntries(Object.entries(OWN).map(([name, o]) => [name, o.guest])));
  for (const name in OWN) OWN[name].guest = OWN[name].merge();
  saveOwn(...Object.keys(OWN));
}
