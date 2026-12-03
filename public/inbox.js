// inbox.js — two-pane email-style inbox for the dashboard.
// Group messages by (listing_id + other_user_id). Track unread counts via
// public.message_reads (per-thread last_read_at, scoped to the user). When
// the recipient opens a thread we update last_read_at and, if both parties
// have read receipts on, stamp messages.read_at so the sender can see ✓✓.

import { getSupabaseClient } from "/supabase-loader.js";
import { getInitials } from "/initials.js";
import { reportLinkHtml, wireReportLinks } from "/report-modal.js";

const $ = (id) => document.getElementById(id);
const escape = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function relTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.round(diff / 60)}m`;
  if (diff < 86400) return `${Math.round(diff / 3600)}h`;
  if (diff < 604800) return `${Math.round(diff / 86400)}d`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function fmtTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function publicAvatarUrl(client, path) {
  if (!path) return null;
  const { data } = client.storage.from("avatars").getPublicUrl(path);
  return data?.publicUrl ?? null;
}

function avatarHtml(client, profile, fallbackName) {
  const url = publicAvatarUrl(client, profile?.avatar_path);
  if (url) return `<img src="${escape(url)}" alt="" />`;
  const initial = getInitials(fallbackName || profile?.full_name);
  return `<span class="inbox__avatar-fallback">${escape(initial)}</span>`;
}

const THREAD_CONTEXT_SEPARATOR = "";

function parseBody(raw) {
  const body = String(raw || "");
  const sep = body.indexOf(THREAD_CONTEXT_SEPARATOR);
  if (sep === -1) return { context: null, body: body.trim() };
  return {
    context: body.slice(0, sep).replace(/^re:\s*/i, "").trim() || null,
    body: body.slice(sep + 1).trim(),
  };
}

const state = {
  client: null,
  userId: null,
  myProfile: null,
  threads: new Map(), // key = `${listingId}:${otherUserId}` -> thread
  profiles: new Map(),
  listings: new Map(),
  businessNames: new Map(),
  reads: new Map(), // key -> last_read_at iso
  activeKey: null,
  filter: "all",
  search: "",
  channel: null,
  initialized: false,
};

function threadKey(listingId, otherUserId) {
  return `${listingId}:${otherUserId}`;
}

function counterpartLabel(thread) {
  const profile = thread.otherProfile;
  const biz = state.businessNames.get(thread.otherUserId);
  if (profile?.role === "business_owner") return biz || profile?.full_name || "business";
  return profile?.full_name || biz || "consultant";
}

function listingTitle(thread) {
  return state.listings.get(thread.listingId)?.title || "(Untitled listing)";
}

async function loadProfiles(ids) {
  const fresh = [...new Set(ids.filter((id) => id && !state.profiles.has(id)))];
  if (!fresh.length) return;
  const { data } = await state.client
    .from("profiles")
    .select("id, full_name, role, avatar_path")
    .in("id", fresh);
  for (const row of data || []) state.profiles.set(row.id, row);

  const ownerIds = (data || []).filter((p) => p.role === "business_owner").map((p) => p.id);
  if (ownerIds.length) {
    const { data: bizRows } = await state.client
      .from("business_profiles")
      .select("user_id, business_name")
      .in("user_id", ownerIds);
    for (const row of bizRows || []) state.businessNames.set(row.user_id, row.business_name);
  }
}

async function loadListings(ids) {
  const fresh = [...new Set(ids.filter((id) => id && !state.listings.has(id)))];
  if (!fresh.length) return;
  const { data } = await state.client
    .from("listings")
    .select("id, owner_id, title, status, business_display_name")
    .in("id", fresh);
  for (const row of data || []) state.listings.set(row.id, row);
}

async function loadReads() {
  const { data } = await state.client
    .from("message_reads")
    .select("listing_id, other_user_id, last_read_at")
    .eq("user_id", state.userId);
  state.reads.clear();
  for (const row of data || []) {
    state.reads.set(threadKey(row.listing_id, row.other_user_id), row.last_read_at);
  }
}

async function loadAllMessages() {
  const { data, error } = await state.client
    .from("messages")
    .select("id, listing_id, sender_id, recipient_id, body, created_at, read_at")
    .or(`sender_id.eq.${state.userId},recipient_id.eq.${state.userId}`)
    .order("created_at", { ascending: true })
    .limit(2000);
  if (error) {
    console.warn("inbox: messages load failed", error);
    return [];
  }
  return data || [];
}

function ingestMessages(messages) {
  state.threads.clear();
  for (const msg of messages) {
    const otherUserId = msg.sender_id === state.userId ? msg.recipient_id : msg.sender_id;
    if (!otherUserId || !msg.listing_id) continue;
    const key = threadKey(msg.listing_id, otherUserId);
    let thread = state.threads.get(key);
    if (!thread) {
      thread = {
        key,
        listingId: msg.listing_id,
        otherUserId,
        messages: [],
        lastAt: msg.created_at,
        lastBody: msg.body,
        lastFromMe: msg.sender_id === state.userId,
      };
      state.threads.set(key, thread);
    }
    thread.messages.push(msg);
    if (!thread.lastAt || new Date(msg.created_at) > new Date(thread.lastAt)) {
      thread.lastAt = msg.created_at;
      thread.lastBody = msg.body;
      thread.lastFromMe = msg.sender_id === state.userId;
    }
  }
  // Annotate per-thread unread count (incoming messages newer than last_read_at)
  for (const thread of state.threads.values()) {
    const lastReadIso = state.reads.get(thread.key);
    const lastRead = lastReadIso ? new Date(lastReadIso).getTime() : 0;
    thread.unread = thread.messages.filter(
      (m) => m.recipient_id === state.userId && new Date(m.created_at).getTime() > lastRead
    ).length;
    thread.otherProfile = state.profiles.get(thread.otherUserId);
  }
}

function sortedThreads() {
  return [...state.threads.values()].sort((a, b) => new Date(b.lastAt) - new Date(a.lastAt));
}

function filteredThreads() {
  const q = state.search.trim().toLowerCase();
  return sortedThreads().filter((t) => {
    if (state.filter === "unread" && !t.unread) return false;
    if (q) {
      // Search across counterpart, listing title, and every message in the
      // thread (not just the most recent). This matches user expectation
      // that typing a word from a buried message surfaces the conversation.
      const messageHay = t.messages.map((m) => m.body || "").join(" ");
      const hay = `${counterpartLabel(t)} ${listingTitle(t)} ${messageHay}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function countMatchesInThread(thread, q) {
  if (!q || !thread) return 0;
  const lc = q.toLowerCase();
  return thread.messages.filter((m) => (m.body || "").toLowerCase().includes(lc)).length;
}

function totalUnread() {
  let n = 0;
  for (const t of state.threads.values()) n += t.unread;
  return n;
}

/* Consultants only: a tag on conversations where the business wrote
   last and is still waiting. It appears at 12 hours ("Reply soon") and
   turns warm at 24 ("Waiting on you"), matching the training's one-day
   reply rule. Separately, a once-a-day email lists the messages that
   passed 20 hours unanswered. */
function waitingTag(t) {
  if (state.myProfile?.role !== "consultant") return "";
  if (!t.messages.length || t.lastFromMe || t.otherProfile?.role !== "business_owner") return "";
  const hours = (Date.now() - new Date(t.lastAt).getTime()) / 3600000;
  if (hours < 12) return "";
  const age = hours < 48 ? `${Math.floor(hours)}h` : `${Math.floor(hours / 24)}d`;
  return hours >= 24
    ? `<span class="inbox__thread-waiting is-late">Waiting on you · ${age}</span>`
    : `<span class="inbox__thread-waiting">Reply soon · ${age}</span>`;
}

function renderThreads() {
  const root = $("inbox-threads");
  const empty = $("inbox-list-empty");
  if (!root || !empty) return;
  const list = filteredThreads();
  if (!list.length) {
    root.innerHTML = "";
    empty.hidden = false;
    empty.textContent = state.search
      ? "No conversations match that search."
      : state.filter === "unread"
        ? "No unread conversations."
        : "No conversations yet.";
  } else {
    empty.hidden = true;
    root.innerHTML = list
      .map((t) => {
        const parsed = parseBody(t.lastBody);
        const preview = !t.messages.length
          ? "No messages yet. Say hello."
          : (t.lastFromMe ? "You: " : "") + (parsed.body || "[No text]");
        const action = t.unread ? "mark-read" : "mark-unread";
        const actionLabel = t.unread ? "Mark as read" : "Mark as unread";
        // Hover-revealed icon: filled-dot when read (click → unread),
        // checkmark when unread (click → read). Stops propagation so
        // it doesn't trigger thread selection.
        const actionGlyph = t.unread
          ? '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3.5 8.5 6.5 11.5 12.5 5"/></svg>'
          : '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="8" cy="8" r="3.2"/></svg>';
        const stateClasses = `${t.unread ? " is-unread" : ""}${state.activeKey === t.key ? " is-active" : ""}`;
        return `
          <div class="inbox__thread-wrap${stateClasses}">
            <button type="button" class="inbox__thread${stateClasses}" data-key="${escape(t.key)}">
              <span class="inbox__thread-avatar">${avatarHtml(state.client, t.otherProfile, counterpartLabel(t))}</span>
              <span class="inbox__thread-body">
                <span class="inbox__thread-row1">
                  <span class="inbox__thread-name">${escape(counterpartLabel(t))}</span>
                  <span class="inbox__thread-time">${escape(relTime(t.lastAt))}</span>
                </span>
                <span class="inbox__thread-listing">re: ${escape(listingTitle(t))}</span>
                <span class="inbox__thread-preview">${escape(preview)}</span>
                ${waitingTag(t)}
              </span>
              ${t.unread ? `<span class="inbox__thread-unread" aria-label="${t.unread} unread">${t.unread}</span>` : ""}
            </button>
            <button type="button" class="inbox__thread-action" data-action="${action}" data-key="${escape(t.key)}" aria-label="${actionLabel}" title="${actionLabel}">
              ${actionGlyph}
            </button>
          </div>
        `;
      })
      .join("");
  }

  // sidebar inbox badge + filter pill
  const total = totalUnread();
  const sidebarBadge = $("dash-inbox-badge");
  if (sidebarBadge) {
    sidebarBadge.textContent = String(total);
    sidebarBadge.hidden = total === 0;
  }
  const filterPill = $("inbox-unread-pill");
  if (filterPill) {
    filterPill.textContent = String(total);
    filterPill.hidden = total === 0;
  }
  const markAllBtn = $("inbox-mark-all");
  if (markAllBtn) markAllBtn.hidden = total === 0;
}

function renderConversation() {
  const placeholder = $("inbox-placeholder");
  const conv = $("inbox-conversation");
  const body = $("inbox-conv-body");
  const nameEl = $("inbox-conv-name");
  const listingEl = $("inbox-conv-listing");
  const avatarEl = $("inbox-conv-avatar");
  const matchEl = $("inbox-conv-matches");
  if (!placeholder || !conv || !body || !nameEl || !listingEl || !avatarEl) return;

  const thread = state.activeKey ? state.threads.get(state.activeKey) : null;
  if (!thread) {
    conv.hidden = true;
    placeholder.hidden = false;
    return;
  }
  conv.hidden = false;
  placeholder.hidden = true;

  nameEl.textContent = counterpartLabel(thread);
  listingEl.textContent = listingTitle(thread);
  listingEl.href = `/listing.html?id=${encodeURIComponent(thread.listingId)}`;
  avatarEl.innerHTML = avatarHtml(state.client, thread.otherProfile, counterpartLabel(thread));

  const q = state.search.trim();
  const qLc = q.toLowerCase();
  if (matchEl) {
    if (q) {
      const matches = countMatchesInThread(thread, q);
      matchEl.textContent = matches === 1 ? "1 match" : `${matches} matches`;
      matchEl.hidden = false;
    } else {
      matchEl.hidden = true;
    }
  }

  // Render messages with day separators
  const html = [];
  let lastDay = "";
  for (const msg of thread.messages) {
    const d = new Date(msg.created_at);
    const dayKey = d.toDateString();
    if (dayKey !== lastDay) {
      html.push(`<div class="inbox__day-divider">${escape(d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }))}</div>`);
      lastDay = dayKey;
    }
    const fromMe = msg.sender_id === state.userId;
    const parsed = parseBody(msg.body);
    const isMatch = q && (parsed.body || "").toLowerCase().includes(qLc);
    const receipt =
      fromMe && msg.read_at
        ? `<span class="inbox__msg-receipt" title="Read ${fmtTime(msg.read_at)}">✓✓ Read</span>`
        : fromMe
          ? `<span class="inbox__msg-receipt inbox__msg-receipt--sent">Sent</span>`
          : "";
    html.push(`
      <div class="inbox__msg${fromMe ? " is-mine" : ""}${isMatch ? " is-match" : ""}">
        ${parsed.context ? `<div class="inbox__msg-context">Re: ${escape(parsed.context)}</div>` : ""}
        <div class="inbox__msg-bubble">${escape(parsed.body || "")}</div>
        <div class="inbox__msg-meta"><span>${escape(fmtTime(msg.created_at))}</span>${receipt}${fromMe ? "" : reportLinkHtml({ type: "message", id: msg.id, label: "Report" })}</div>
      </div>
    `);
  }
  if (!thread.messages.length) {
    html.push(`<p class="gr-empty-state">No messages yet. Write to ${escape(counterpartLabel(thread))} below.</p>`);
  }
  body.innerHTML = html.join("");
  wireReportLinks(body);
  body.scrollTop = body.scrollHeight;
}

async function markThreadRead(thread) {
  if (!thread) return;
  // Update message_reads (upsert)
  const nowIso = new Date().toISOString();
  state.reads.set(thread.key, nowIso);
  thread.unread = 0;
  await state.client
    .from("message_reads")
    .upsert(
      {
        user_id: state.userId,
        listing_id: thread.listingId,
        other_user_id: thread.otherUserId,
        last_read_at: nowIso,
      },
      { onConflict: "user_id,listing_id,other_user_id" }
    );

  // If I have read receipts on, stamp read_at on incoming unread messages
  // so the sender can see ✓✓ when they have receipts on too.
  if (state.myProfile?.read_receipts_enabled) {
    const ids = thread.messages
      .filter((m) => m.recipient_id === state.userId && !m.read_at)
      .map((m) => m.id);
    if (ids.length) {
      await state.client
        .from("messages")
        .update({ read_at: nowIso })
        .in("id", ids);
      for (const id of ids) {
        const m = thread.messages.find((x) => x.id === id);
        if (m) m.read_at = nowIso;
      }
    }
  }
}

async function selectThread(key) {
  state.activeKey = key;
  renderThreads();
  renderConversation();
  const thread = state.threads.get(key);
  if (thread && thread.unread) {
    await markThreadRead(thread);
    renderThreads();
    renderConversation();
  }
}

async function markThreadUnread(thread) {
  if (!thread) return;
  // Rewind last_read_at to just before the most recent incoming message,
  // so every newer incoming message counts as unread again. Falls back to
  // null (epoch) if there's nothing incoming, which is harmless.
  const lastIncoming = [...thread.messages]
    .reverse()
    .find((m) => m.recipient_id === state.userId);
  const newReadAt = lastIncoming
    ? new Date(new Date(lastIncoming.created_at).getTime() - 1).toISOString()
    : null;

  if (newReadAt === null) {
    // No incoming messages — nothing to mark unread.
    return;
  }

  state.reads.set(thread.key, newReadAt);
  thread.unread = thread.messages.filter(
    (m) => m.recipient_id === state.userId && new Date(m.created_at).getTime() > new Date(newReadAt).getTime()
  ).length;

  await state.client
    .from("message_reads")
    .upsert(
      {
        user_id: state.userId,
        listing_id: thread.listingId,
        other_user_id: thread.otherUserId,
        last_read_at: newReadAt,
      },
      { onConflict: "user_id,listing_id,other_user_id" }
    );
}

async function markAllRead() {
  const unreadThreads = [...state.threads.values()].filter((t) => t.unread > 0);
  // Update locally first so the UI feels immediate.
  for (const t of unreadThreads) {
    const nowIso = new Date().toISOString();
    state.reads.set(t.key, nowIso);
    t.unread = 0;
  }
  renderThreads();
  if (state.activeKey) renderConversation();

  // Persist in parallel; failures are non-fatal — next load resyncs.
  await Promise.all(
    unreadThreads.map((t) =>
      state.client.from("message_reads").upsert(
        {
          user_id: state.userId,
          listing_id: t.listingId,
          other_user_id: t.otherUserId,
          last_read_at: new Date().toISOString(),
        },
        { onConflict: "user_id,listing_id,other_user_id" }
      )
    )
  );
}

async function sendMessage(text) {
  const thread = state.threads.get(state.activeKey);
  if (!thread || !text.trim()) return;
  const payload = {
    listing_id: thread.listingId,
    sender_id: state.userId,
    recipient_id: thread.otherUserId,
    body: text.trim(),
  };
  const { data, error } = await state.client
    .from("messages")
    .insert(payload)
    .select("id, listing_id, sender_id, recipient_id, body, created_at, read_at")
    .single();
  if (error) {
    console.warn("inbox: send failed", error);
    return;
  }
  thread.messages.push(data);
  thread.lastAt = data.created_at;
  thread.lastBody = data.body;
  thread.lastFromMe = true;
  renderThreads();
  renderConversation();
}

function handleIncoming(msg) {
  // Realtime arrival. We only render messages in our threads.
  const otherUserId = msg.sender_id === state.userId ? msg.recipient_id : msg.sender_id;
  if (otherUserId !== msg.sender_id && otherUserId !== msg.recipient_id) return;
  if (msg.sender_id !== state.userId && msg.recipient_id !== state.userId) return;

  const key = threadKey(msg.listing_id, otherUserId);
  let thread = state.threads.get(key);
  const existed = !!thread;
  if (!thread) {
    thread = {
      key,
      listingId: msg.listing_id,
      otherUserId,
      messages: [],
      lastAt: msg.created_at,
      lastBody: msg.body,
      lastFromMe: msg.sender_id === state.userId,
      unread: 0,
    };
    state.threads.set(key, thread);
  }
  if (thread.messages.find((m) => m.id === msg.id)) return; // dedupe
  thread.messages.push(msg);
  thread.lastAt = msg.created_at;
  thread.lastBody = msg.body;
  thread.lastFromMe = msg.sender_id === state.userId;

  if (msg.recipient_id === state.userId) {
    const lastReadIso = state.reads.get(key);
    const lastRead = lastReadIso ? new Date(lastReadIso).getTime() : 0;
    if (new Date(msg.created_at).getTime() > lastRead) {
      thread.unread = (thread.unread || 0) + 1;
    }
  }

  // Hydrate profile/listing for new threads as needed
  if (!existed) {
    Promise.all([
      loadProfiles([thread.otherUserId]),
      loadListings([thread.listingId]),
    ]).then(() => {
      thread.otherProfile = state.profiles.get(thread.otherUserId);
      renderThreads();
      if (state.activeKey === key) renderConversation();
    });
  }

  renderThreads();
  if (state.activeKey === key) {
    renderConversation();
    // If we're viewing this thread, immediately mark as read
    if (msg.recipient_id === state.userId) markThreadRead(thread).then(renderThreads);
  }
}

function handleUpdate(msg) {
  // A message we sent was just stamped read_at.
  for (const thread of state.threads.values()) {
    const local = thread.messages.find((m) => m.id === msg.id);
    if (local) {
      local.read_at = msg.read_at;
      if (state.activeKey === thread.key) renderConversation();
      break;
    }
  }
}

function subscribeRealtime() {
  if (state.channel) return;
  try {
    state.channel = state.client
      .channel(`inbox:${state.userId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, (payload) => {
        const m = payload.new;
        if (m.sender_id === state.userId || m.recipient_id === state.userId) handleIncoming(m);
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "messages" }, (payload) => {
        const m = payload.new;
        if (m.sender_id === state.userId || m.recipient_id === state.userId) handleUpdate(m);
      })
      .subscribe();
  } catch (err) {
    console.warn("inbox: realtime subscribe failed", err);
  }
}

function wireUI() {
  const threads = $("inbox-threads");
  const search = $("inbox-search");
  const composer = $("inbox-composer");
  const composerInput = $("inbox-composer-input");
  const closeBtn = $("inbox-conv-close");
  const markAllBtn = $("inbox-mark-all");

  threads?.addEventListener("click", (e) => {
    // Per-thread action button (mark read/unread). Stop propagation so the
    // thread row click handler below doesn't also fire.
    const action = e.target.closest(".inbox__thread-action");
    if (action) {
      e.stopPropagation();
      const key = action.dataset.key;
      const thread = state.threads.get(key);
      if (!thread) return;
      const op = action.dataset.action === "mark-unread" ? markThreadUnread : markThreadRead;
      op(thread).then(() => {
        renderThreads();
        if (state.activeKey === key) renderConversation();
      });
      return;
    }
    const btn = e.target.closest("[data-key]");
    if (btn) selectThread(btn.dataset.key);
  });

  markAllBtn?.addEventListener("click", () => {
    markAllRead();
  });

  document.querySelectorAll(".inbox__filter").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".inbox__filter").forEach((x) => x.classList.toggle("active", x === b));
      state.filter = b.dataset.filter;
      renderThreads();
    });
  });

  search?.addEventListener("input", (e) => {
    state.search = e.target.value;
    renderThreads();
    // Also re-render the open conversation so match highlights + the
    // match-count badge update live as the user types.
    if (state.activeKey) renderConversation();
  });

  composer?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = composerInput.value;
    if (!text.trim()) return;
    const sendBtn = $("inbox-composer-send");
    composerInput.value = "";
    composerInput.focus();
    sendBtn?.classList.add("is-loading");
    try {
      await sendMessage(text);
    } finally {
      sendBtn?.classList.remove("is-loading");
    }
  });

  composerInput?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      composer.requestSubmit();
    }
  });

  closeBtn?.addEventListener("click", () => {
    state.activeKey = null;
    renderThreads();
    renderConversation();
  });
}

// A link like "Open the conversation" can point at a pair that hasn't
// messaged yet. Open an empty thread for it, but only when the two are the
// listing owner and a consultant with an offer on that listing.
async function openEmptyThread(listingId, otherUserId) {
  if (!listingId || !otherUserId || otherUserId === state.userId) return false;
  const { data: listing } = await state.client
    .from("listings")
    .select("id, owner_id, title, status, business_display_name")
    .eq("id", listingId)
    .maybeSingle();
  if (!listing) return false;
  const iOwn = listing.owner_id === state.userId;
  const theyOwn = listing.owner_id === otherUserId;
  if (!iOwn && !theyOwn) return false;
  const consultantId = iOwn ? otherUserId : state.userId;
  const { data: bid } = await state.client
    .from("bids")
    .select("id")
    .eq("listing_id", listingId)
    .eq("consultant_id", consultantId)
    .limit(1)
    .maybeSingle();
  if (!bid) return false;

  state.listings.set(listing.id, listing);
  await loadProfiles([otherUserId]);
  const key = threadKey(listingId, otherUserId);
  if (!state.threads.has(key)) {
    state.threads.set(key, {
      key,
      listingId,
      otherUserId,
      messages: [],
      lastAt: new Date().toISOString(),
      lastBody: "",
      lastFromMe: false,
      unread: 0,
      otherProfile: state.profiles.get(otherUserId),
    });
  }
  return true;
}

async function maybeOpenFromHash() {
  const hash = window.location.hash;
  // accepts #inbox?thread=<listingId>:<otherUserId>
  const m = /thread=([0-9a-f-]+):([0-9a-f-]+)/i.exec(hash);
  if (!m) return;
  const key = `${m[1]}:${m[2]}`;
  if (!state.threads.has(key)) {
    try {
      if (!(await openEmptyThread(m[1], m[2]))) return;
    } catch (err) {
      console.warn("inbox: could not open thread", err);
      return;
    }
  }
  selectThread(key);
  $("inbox-composer-input")?.focus();
}

function renderSkeletons() {
  const root = $("inbox-threads");
  if (!root || root.children.length) return;
  // Five skeleton rows mimicking the thread structure (avatar + 2-line body).
  root.innerHTML = Array.from({ length: 5 }).map(() => `
    <div class="inbox__thread inbox__thread--skeleton" aria-hidden="true">
      <span class="gr-skeleton gr-skeleton--avatar"></span>
      <span class="inbox__thread-body">
        <span class="gr-skeleton gr-skeleton--row" style="width: 60%"></span>
        <span class="gr-skeleton gr-skeleton--line" style="width: 90%"></span>
        <span class="gr-skeleton gr-skeleton--line" style="width: 75%"></span>
      </span>
    </div>
  `).join("");
}

export async function initInbox() {
  if (state.initialized) return;
  state.initialized = true;
  renderSkeletons();
  state.client = await getSupabaseClient();
  const { data: { session } } = await state.client.auth.getSession();
  if (!session?.user) return;
  state.userId = session.user.id;

  const { data: me } = await state.client
    .from("profiles")
    .select("id, full_name, role, avatar_path, read_receipts_enabled")
    .eq("id", state.userId)
    .single();
  state.myProfile = me || null;

  const messages = await loadAllMessages();
  const otherIds = new Set();
  const listingIds = new Set();
  for (const m of messages) {
    listingIds.add(m.listing_id);
    otherIds.add(m.sender_id === state.userId ? m.recipient_id : m.sender_id);
  }
  await Promise.all([loadProfiles([...otherIds]), loadListings([...listingIds]), loadReads()]);
  ingestMessages(messages);

  wireUI();
  renderThreads();
  renderConversation();
  subscribeRealtime();
  maybeOpenFromHash();
  window.addEventListener("hashchange", maybeOpenFromHash);
}
