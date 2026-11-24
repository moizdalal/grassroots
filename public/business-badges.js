/* Business trust badges — shared by the marketplace card and listing
   detail. Data comes from the get_business_badges RPC
   (supabase/migrations/add_business_badges.sql); the rules live there.

   Every badge is a flower: an icon only, after the business name on a
   card and in a row under the name on the listing page. Hovering (mouse)
   or tapping an icon or "New" opens a small popover with the badge name
   and what it means (wireBadgeTips). The listing page adds a short
   facts line above the icons.

   Preview helper: ?fakebadges=1 swaps in fixture summaries so the UI
   can be checked before any business has released a payment. */

/* Flower glyphs on a 24px grid. Parts are classed, not colored, so the
   theme tokens in field-office.css paint them:
     .p  petals (the badge's own color)    .d  petal detail lines
     .c  flower center                     .s  stem and leaves */
const PETALS_10 = Array.from({ length: 10 }, (_, i) =>
  `<ellipse class="p" cx="12" cy="5.6" rx="2" ry="3.3" transform="rotate(${i * 36} 12 12)"/>`
).join("");

const ICONS = {
  sunflower: `${PETALS_10}<circle class="c" cx="12" cy="12" r="3.6"/><circle class="d-dot" cx="11" cy="11.2" r=".55"/><circle class="d-dot" cx="13.1" cy="11.6" r=".55"/><circle class="d-dot" cx="11.9" cy="13.1" r=".55"/>`,
  rose:
    '<path class="s-line" d="M12 13.5V21.5"/>' +
    '<path class="s" d="M12 18.2c-1.5-2-3.7-2.5-5.4-2 .5 1.9 2.8 3 5.4 2z"/>' +
    '<path class="s" d="M12 16.4c1.3-1.7 3.3-2.1 4.8-1.7-.5 1.6-2.5 2.5-4.8 1.7z"/>' +
    '<path class="p" d="M12 2.6c-3.4 0-6.1 2.5-6.1 5.7 0 3.1 2.7 5.5 6.1 5.5s6.1-2.4 6.1-5.5c0-3.2-2.7-5.7-6.1-5.7z"/>' +
    '<path class="d" d="M12 5.4c-1.9 0-3.1 1.2-3.1 2.7 0 1.4 1.1 2.3 2.6 2.3 1.3 0 2.2-.8 2.2-1.9 0-.9-.7-1.6-1.7-1.6M6.3 9.6c1.4 1 2.7 1.3 3.9 1.1M17.7 9.6c-1.4 1-2.7 1.3-3.9 1.1"/>',
  tulip:
    '<path class="s-line" d="M12 14v7.5"/>' +
    '<path class="s" d="M12 20.4c-.3-2.7-2.1-4.5-4.8-5 .2 2.7 2.1 4.6 4.8 5z"/>' +
    '<path class="s" d="M12 19.4c.3-2.4 1.9-4 4.3-4.4-.2 2.4-1.9 4.1-4.3 4.4z"/>' +
    '<path class="p" d="M6.3 4.6l3 2.6L12 3l2.7 4.2 3-2.6v5.2c0 3.3-2.5 5.6-5.7 5.6s-5.7-2.3-5.7-5.6z"/>' +
    '<path class="d" d="M9.3 7.4c.3 3 1.2 5.2 2.7 7M14.7 7.4c-.3 3-1.2 5.2-2.7 7"/>',
  lavender:
    '<path class="s-line" d="M12 6v15.5"/>' +
    '<path class="s" d="M12 19c-1.3-1.8-3.2-2.3-4.7-1.8.4 1.7 2.4 2.6 4.7 1.8z"/>' +
    '<path class="s" d="M12 17.6c1.2-1.6 3-2 4.3-1.6-.4 1.5-2.2 2.3-4.3 1.6z"/>' +
    '<ellipse class="p" cx="12" cy="2.9" rx="1.3" ry="1.7"/>' +
    [[10.3, 5.4, -25], [13.7, 5.4, 25], [10.1, 8.4, -25], [13.9, 8.4, 25], [10.3, 11.4, -25], [13.7, 11.4, 25]]
      .map(([x, y, r]) => `<ellipse class="p" cx="${x}" cy="${y}" rx="1.55" ry="2" transform="rotate(${r} ${x} ${y})"/>`)
      .join(""),
};

// Display order: active client first (the recency signal), then the
// rarer badges. Each badge has one flower and one color.
export const BADGES = [
  { key: "active_client", icon: "sunflower", flower: "Sunflower", label: "Active client", meaning: "Paid a student in the last 90 days." },
  { key: "repeat_client", icon: "rose", flower: "Rose", label: "Repeat client", meaning: "Has hired more than one student." },
  { key: "quick_approver", icon: "tulip", flower: "Tulip", label: "Quick approver", meaning: "Usually approves delivered work in under 3 days." },
  { key: "no_disputes", icon: "lavender", flower: "Lavender", label: "No disputes", meaning: "3+ paid projects, none reported or refunded." },
];

const FAKE_SUMMARIES = [
  { students_paid: 3, engagements_paid: 4, median_approval_days: 1.8, active_client: true, quick_approver: true, no_disputes: true, repeat_client: true },
  { students_paid: 1, engagements_paid: 1, median_approval_days: 2.4, active_client: true, quick_approver: false, no_disputes: false, repeat_client: false },
  null,
  { students_paid: 2, engagements_paid: 2, median_approval_days: 6.5, active_client: false, quick_approver: false, no_disputes: false, repeat_client: true },
];

function useFakeBadges() {
  try {
    return new URLSearchParams(window.location.search).get("fakebadges") === "1";
  } catch {
    return false;
  }
}

/* Returns Map<owner_id, summary|null>. A null entry means the business
   has never released a payment ("New"). Returns null when the RPC isn't
   available, so callers render nothing rather than a wrong "New". */
export async function loadBusinessBadges(client, ownerIds) {
  const ids = [...new Set((ownerIds || []).filter(Boolean))];
  if (!ids.length) return new Map();

  if (useFakeBadges()) {
    return new Map(ids.map((id, i) => [id, FAKE_SUMMARIES[i % FAKE_SUMMARIES.length]]));
  }

  const { data, error } = await client.rpc("get_business_badges", { target_owner_ids: ids });
  if (error) {
    console.warn("business badges:", error.message || error);
    return null;
  }
  const map = new Map(ids.map((id) => [id, null]));
  (data || []).forEach((row) => map.set(row.owner_id, row));
  return map;
}

export function earnedBadges(summary) {
  if (!summary) return [];
  return BADGES.filter((b) => summary[b.key]);
}

// Each flower takes its colors from the gr-biz-badge--<icon> modifier
// (--fo-badge-* tokens in field-office.css).
function iconHtml(badge) {
  return `<span class="gr-biz-badge gr-biz-badge--${badge.icon}" aria-hidden="true"><svg viewBox="0 0 24 24">${ICONS[badge.icon]}</svg></span>`;
}

/* Card slot: every earned flower (four at most). "New" for no history. */
export function renderBadgeIcons(summary) {
  if (summary === undefined) return "";
  if (summary === null) return '<span class="gr-biz-badges__new" data-badge-tip="new">New</span>';
  const earned = earnedBadges(summary);
  if (!earned.length) return "";
  const label = earned.map((b) => b.label).join(", ");
  return `<span class="gr-biz-badges" role="img" aria-label="${label}">${earned
    .map((b) => `<span class="gr-biz-badges__item" data-badge-tip="${b.key}">${iconHtml(b)}</span>`)
    .join("")}</span>`;
}

function plural(n, one, many) {
  return `${n} ${n === 1 ? one : many}`;
}

/* Listing page: a facts line, then one flower button per badge. The
   name and meaning live in the popover, so the row stays compact.
   Empty string when there is nothing to say (RPC missing, or history
   with no current badges and no facts worth showing). */
export function renderBadgeBlock(summary) {
  if (summary === undefined) return "";
  if (summary === null) {
    return `<div class="gr-biz-badge-block">
      <p class="gr-biz-badge-block__facts">New to Grassroots. No completed projects yet.</p>
    </div>`;
  }

  const facts = [];
  if (summary.students_paid) facts.push(`${plural(summary.students_paid, "student", "students")} paid`);
  if (summary.median_approval_days != null) {
    const days = Math.max(1, Math.round(Number(summary.median_approval_days)));
    facts.push(`approves in ~${plural(days, "day", "days")}`);
  }

  const earned = earnedBadges(summary);
  const icons = earned
    .map(
      (b) =>
        `<li><button type="button" class="gr-biz-badge-btn" data-badge-tip="${b.key}" aria-label="${b.label}: ${b.meaning}">${iconHtml(b)}</button></li>`
    )
    .join("");

  if (!facts.length && !icons) return "";
  const factsText = facts.join(" · ");
  return `<div class="gr-biz-badge-block">
    ${factsText ? `<p class="gr-biz-badge-block__facts">${factsText.charAt(0).toUpperCase()}${factsText.slice(1)}</p>` : ""}
    ${icons ? `<ul class="gr-biz-badge-block__icons" aria-label="Badges">${icons}</ul>` : ""}
  </div>`;
}

/* ── Badge popover ────────────────────────────────────────────────
   One set of delegated listeners for the page.
   - Mouse: hovering a badge shows its popover, and moving away hides it.
   - Tap or click: pins it open. Another tap on the same badge, a tap
     anywhere else, scrolling or Escape closes it.
   - Keyboard: focusing a listing-page badge shows it.
   Badges sit inside card links, so a tap is stopped before the link
   navigates. */
const NEW_TIP = { label: "New", meaning: "New to Grassroots. No completed projects yet." };
let tipEl = null;
let tipFor = null;
let tipPinned = false;

function closeBadgeTip() {
  tipEl?.remove();
  tipEl = null;
  tipFor = null;
  tipPinned = false;
}

function openBadgeTip(trigger) {
  const keys = trigger.dataset.badgeTip.split(",");
  const rows = keys
    .map((k) => (k === "new" ? NEW_TIP : BADGES.find((b) => b.key === k)))
    .filter(Boolean);
  if (!rows.length) return;
  closeBadgeTip();
  tipEl = document.createElement("div");
  tipEl.className = "gr-biz-tip";
  tipEl.setAttribute("role", "tooltip");
  tipEl.innerHTML = rows
    .map(
      (b) => `<div class="gr-biz-tip__row">${b.icon ? iconHtml(b) : ""}<div>
        <p class="gr-biz-tip__label">${b.label}</p>
        <p class="gr-biz-tip__text">${b.meaning}</p></div></div>`
    )
    .join("");
  document.body.appendChild(tipEl);
  tipFor = trigger;

  // Below the badge, flipped above if it would leave the screen, and
  // kept 12px inside the viewport edges.
  const r = trigger.getBoundingClientRect();
  const t = tipEl.getBoundingClientRect();
  const gap = 8;
  let top = r.bottom + gap;
  if (top + t.height > window.innerHeight - 12) top = r.top - gap - t.height;
  const left = Math.min(Math.max(12, r.left + r.width / 2 - t.width / 2), window.innerWidth - t.width - 12);
  tipEl.style.top = `${Math.max(12, top)}px`;
  tipEl.style.left = `${left}px`;
}

export function wireBadgeTips() {
  if (document.__grBadgeTips) return;
  document.__grBadgeTips = true;
  const canHover = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
  let hoverTimer = 0;

  // Capture phase so the card link never sees the tap.
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest?.("[data-badge-tip]");
    if (!trigger) {
      // A tap outside closes a pinned popover. Swallowing it keeps that
      // tap from also opening the card's listing.
      if (tipEl && tipPinned && !tipEl.contains(e.target)) {
        closeBadgeTip();
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    clearTimeout(hoverTimer);
    if (tipFor === trigger && tipPinned) return closeBadgeTip();
    if (tipFor !== trigger) openBadgeTip(trigger);
    tipPinned = true; // a click on a hover-opened popover keeps it open
  }, true);

  if (canHover) {
    document.addEventListener("mouseover", (e) => {
      const trigger = e.target.closest?.("[data-badge-tip]");
      if (!trigger || tipPinned || tipFor === trigger) return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => openBadgeTip(trigger), 60);
    });
    document.addEventListener("mouseout", (e) => {
      const trigger = e.target.closest?.("[data-badge-tip]");
      if (!trigger || trigger.contains(e.relatedTarget)) return;
      clearTimeout(hoverTimer);
      if (!tipPinned && tipFor === trigger) closeBadgeTip();
    });
  }

  document.addEventListener("focusin", (e) => {
    const trigger = e.target.closest?.("button[data-badge-tip]");
    if (trigger && tipFor !== trigger && !tipPinned) openBadgeTip(trigger);
  });
  document.addEventListener("focusout", (e) => {
    const trigger = e.target.closest?.("button[data-badge-tip]");
    if (trigger && tipFor === trigger && !tipPinned) closeBadgeTip();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeBadgeTip(); });
  window.addEventListener("scroll", closeBadgeTip, { passive: true, capture: true });
  window.addEventListener("resize", closeBadgeTip);
}
