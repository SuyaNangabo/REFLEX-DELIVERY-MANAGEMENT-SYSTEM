const riders = [
  { id: 1, name: "Brian Otieno" },
  { id: 2, name: "Peter Kamau" },
  { id: 3, name: "Amina Noor" },
];
const $ = (s) => document.querySelector(s);
let deliveries = [];
async function api(url, options = {}) {
  const r = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const d = await r.json();
  if (!r.ok) throw Error(d.detail || "Request failed");
  return d;
}
function card(d, action = "") {
  const cls = d.status.replace(" ", "");
  return `<div class="card"><div><strong>${safe(d.customer_name)}</strong><small>#${d.id} · ${safe(d.customer_phone)}</small></div><div class="address">${safe(d.delivery_address)}<span class="item">${safe(d.item_description)}</span></div><div class="status ${cls}">${d.status}${d.rider_name ? `<span class="item">${safe(d.rider_name)}</span>` : ""}</div>${action}</div>`;
}
function safe(v) {
  return String(v).replace(
    /[&<>'"]/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "'": "&#039;",
        '"': "&quot;",
      })[c],
  );
}
function render() {
  const pending = deliveries.filter((d) => d.status === "Pending").length;
  $("#total").textContent = deliveries.length;
  $("#pending").textContent = pending;
  $("#complete").textContent = deliveries.filter(
    (d) => d.status === "Delivered",
  ).length;
  $("#open").textContent = pending;
  $("#retailer-list").innerHTML = deliveries.length
    ? deliveries.map((d) => card(d)).join("")
    : '<div class="empty">No deliveries yet. Create your first request.</div>';
  const queue = deliveries.filter((d) => d.status === "Pending");
  $("#dispatcher-list").innerHTML = queue.length
    ? queue
        .map((d) =>
          card(d, `<button onclick="assign(${d.id})">Assign rider</button>`),
        )
        .join("")
    : '<div class="empty">All requests have been assigned.</div>';
  const assigned = deliveries.filter((d) => d.rider_id);
  $("#rider-list").innerHTML = assigned.length
    ? assigned
        .map((d) => {
          const next =
            d.status === "Assigned"
              ? "Picked Up"
              : d.status === "Picked Up"
                ? "Delivered"
                : "";
          return card(
            d,
            next
              ? `<button onclick="advance(${d.id},'${next}')">Mark ${next}</button> <button onclick="confirmOrder(${d.id})">Verify QR</button>`
              : '<span class="status Delivered">Complete</span>',
          );
        })
        .join("")
    : '<div class="empty">No deliveries assigned yet.</div>';
}
async function load() {
  try {
    deliveries = await api("/deliveries");
    render();
  } catch (e) {
    notice(e.message, true);
  }
}
function notice(message, error = false) {
  const n = $("#notice");
  n.textContent = message;
  n.hidden = false;
  n.style.cssText = `padding:12px 16px;margin-top:18px;border-radius:5px;background:${error ? "#ffe2d8" : "#e7f5c2"};font-size:13px`;
  setTimeout(() => (n.hidden = true), 3500);
}
window.assign = async (id) => {
  const answer = prompt(
    "Enter rider number:\n1. Brian Otieno\n2. Peter Kamau\n3. Amina Noor",
    "1",
  );
  const rider = riders[Number(answer) - 1];
  if (!rider) return;
  try {
    await api(`/deliveries/${id}/assign`, {
      method: "PUT",
      body: JSON.stringify({ rider_id: rider.id, rider_name: rider.name }),
    });
    notice(`Delivery #${id} assigned to ${rider.name}.`);
    load();
  } catch (e) {
    notice(e.message, true);
  }
};
window.advance = async (id, status) => {
  try {
    await api(`/deliveries/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
    notice(`Delivery #${id} marked ${status.toLowerCase()}.`);
    load();
  } catch (e) {
    notice(e.message, true);
  }
};
window.confirmOrder = async (id) => {
  try {
    await api(`/deliveries/${id}/confirm`, { method: "POST" });
    notice(`QR order #${id} verified.`);
  } catch (e) {
    notice(e.message, true);
  }
};
document.querySelectorAll(".nav").forEach(
  (b) =>
    (b.onclick = () => {
      document
        .querySelectorAll(".nav")
        .forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      document
        .querySelectorAll(".view")
        .forEach((v) => (v.hidden = v.id !== `${b.dataset.role}-view`));
      $("#title").textContent =
        `${b.dataset.role[0].toUpperCase() + b.dataset.role.slice(1)} dashboard`;
      load();
    }),
);
$("#new-delivery").onclick = () => $("#dialog").showModal();
$("#close").onclick = () => $("#dialog").close();
$("#delivery-form").onsubmit = async (e) => {
  e.preventDefault();
  try {
    await api("/deliveries", {
      method: "POST",
      body: JSON.stringify(Object.fromEntries(new FormData(e.target))),
    });
    e.target.reset();
    $("#dialog").close();
    notice("Delivery request created and sent to dispatch.");
    load();
  } catch (x) {
    notice(x.message, true);
  }
};
$("#today").textContent = new Intl.DateTimeFormat("en-KE", {
  weekday: "long",
  day: "numeric",
  month: "long",
})
  .format(new Date())
  .toUpperCase();
load();
