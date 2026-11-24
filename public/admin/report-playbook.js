// report-playbook.js — what an admin does with each kind of report.
// The admin Reports tab (reports.js) shows the matching entry inside each
// report, and the whole guide behind the "Playbook" button.
//
// Reports never change an account by themselves. These steps tell the
// person deciding what to check, what to do and what to write down.
// Keep keys in step with REPORT_REASONS in /report-modal.js.

export const PRIORITY = {
  urgent: { label: "Urgent", within: "Same day", rank: 0 },
  high: { label: "High", within: "Within 1 business day", rank: 1 },
  normal: { label: "Normal", within: "Within 2 business days", rank: 2 },
};

// Rules that apply to every report.
export const PLAYBOOK_RULES = [
  "A report never changes anything on its own. You decide what happens.",
  "Read the whole conversation or listing before you decide, not just the reported line.",
  "Never tell the reported person who reported them.",
  "When someone has 3 or more reports, read them all together before you decide.",
  "If an account you suspend has a held payment, tell moiz right away. The money needs a decision too.",
  "Always say what you did in the note. The next person to open this report depends on it.",
];

export const PLAYBOOK = {
  scam: {
    priority: "urgent",
    goal: "Stop money or personal details from changing hands.",
    steps: [
      "Open the item and read the messages around it.",
      "Check whether they asked for money, gift cards, logins or bank details.",
      "Check the Payments tab for any held payment between these two people.",
      "If they asked for payment details, codes or logins, suspend the account now and review it afterward.",
      "Tell the reporter not to send money or personal details, and thank them for reporting.",
    ],
    outcomes: ["Suspend the account", "Remove the listing", "Dismiss if it was a misunderstanding"],
    note: "Checked: … Found: … Did: … Told the reporter: …",
  },
  harassment: {
    priority: "urgent",
    goal: "Keep people safe and make sure they feel safe.",
    steps: [
      "Read the full thread, not just the reported message.",
      "If it includes threats, hate speech or sexual content, suspend the account right away.",
      "If it's rude but not threatening, email the sender a warning about how to treat people here.",
      "Check in with the reporter and offer to help end or hand off the project.",
      "If anyone may be in danger, tell them to contact local authorities, then tell moiz.",
    ],
    outcomes: ["Suspend the account", "Send a warning", "Dismiss if nothing crossed the line"],
    note: "What was said: … Severity: … Did: … Checked in with the reporter: …",
  },
  off_platform: {
    priority: "high",
    goal: "Keep payments protected, and keep the business on Grassroots.",
    steps: [
      "Read the message and look for payment apps, phone numbers or “pay me directly.”",
      "First time: email them a warning that paid work stays on Grassroots for 12 months (Terms section 11).",
      "Second time, or if money already moved: suspend the account and tell moiz.",
      "Remind the other person that payments are only protected on Grassroots.",
    ],
    outcomes: ["Send a warning", "Suspend on a repeat"],
    note: "First or repeat: … Money moved: yes / no … Did: …",
  },
  inappropriate: {
    priority: "high",
    goal: "Keep profiles, listings and messages professional.",
    steps: [
      "Open the item and decide whether it breaks the rules or is just low quality.",
      "Offensive content, spam or anything illegal: remove it, or ask them to edit it.",
      "Warn them the first time. Suspend if it happens again or is severe.",
    ],
    outcomes: ["Ask them to edit it", "Remove the listing", "Send a warning", "Dismiss if it's only low quality"],
    note: "What it was: … Did: … First time or repeat: …",
  },
  fake: {
    priority: "high",
    goal: "Make sure every business and student is who they say they are.",
    steps: [
      "Compare the profile or listing with what's public, like their website, Google listing or school.",
      "Look for copied photos, borrowed portfolio work or a name that doesn't match.",
      "If you can't confirm it, message them and pause the listing until they answer.",
      "If it's confirmed fake, suspend the account and remove their listings.",
    ],
    outcomes: ["Pause the listing until they answer", "Suspend and remove listings", "Dismiss if it checks out"],
    note: "Checked against: … Result: … Did: …",
  },
  other: {
    priority: "normal",
    goal: "Work out what the reporter needs, then handle it the right way.",
    steps: [
      "Read the reporter's note and decide whether it fits another reason. If it does, follow that reason's steps.",
      "Complaints about work quality or payment belong in the project's support flow, not here.",
      "If nothing breaks the rules, dismiss it and say why in the note.",
    ],
    outcomes: ["Follow another reason's steps", "Send to project support", "Dismiss"],
    note: "What they needed: … Did: …",
  },
};

export function playbookFor(reason) {
  return PLAYBOOK[reason] || PLAYBOOK.other;
}

export function priorityOf(reason) {
  return PRIORITY[playbookFor(reason).priority];
}
