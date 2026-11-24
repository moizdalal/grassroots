// report-playbook.js — what an admin does with each kind of report.
// The admin Reports tab (reports.js) shows the matching entry inside each
// report, and the whole guide behind the "Playbook" button.
//
// Reports never change an account by themselves. These steps tell the
// person deciding what to check, what to do and what to write down.
// Keep keys in step with REPORT_REASONS in /report-modal.js.
//
// Voice: the same as the training lessons. Full, plain sentences that
// read easily, second person, no fragments.

export const PRIORITY = {
  urgent: { label: "Urgent", within: "Same day", rank: 0 },
  high: { label: "High", within: "Within 1 business day", rank: 1 },
  normal: { label: "Normal", within: "Within 2 business days", rank: 2 },
};

// Rules that apply to every report.
export const PLAYBOOK_RULES = [
  "A report never changes anything on its own, so nothing happens until you decide.",
  "Read the whole conversation or listing before you decide, not just the line that was reported.",
  "Never tell the reported person who reported them, even if they ask.",
  "When someone has 3 or more reports, read all of them together before you decide anything.",
  "If you suspend an account that has a held payment, tell moiz right away so the money gets a decision too.",
  "Always write down what you did in the note, because the next person to open the report will rely on it.",
];

export const PLAYBOOK = {
  scam: {
    priority: "urgent",
    goal: "Your job here is to stop money or personal details from changing hands.",
    steps: [
      "Open the item and read the messages around it so you understand what was asked.",
      "Check whether they asked for money, gift cards, logins or bank details.",
      "Look in the Payments tab to see if there's a held payment between these two people.",
      "If they asked for payment details, codes or logins, suspend the account right away and review it afterward.",
      "Let the reporter know they shouldn't send any money or personal details, and thank them for speaking up.",
    ],
    outcomes: "Most scam reports end with a suspended account or a removed listing, and some turn out to be a misunderstanding you can dismiss.",
    note: "I checked … and found … . I … . I told the reporter … .",
  },
  harassment: {
    priority: "urgent",
    goal: "Your job here is to keep people safe and make sure they feel safe using Grassroots.",
    steps: [
      "Read the full conversation, not just the reported message, so you see the whole picture.",
      "If it includes threats, hate speech or sexual content, suspend the account right away.",
      "If it's rude but not threatening, email the sender a warning about how people are expected to treat each other here.",
      "Check in with the reporter and offer to help them end or hand off the project.",
      "If anyone could be in danger, tell them to contact local authorities, and then let moiz know.",
    ],
    outcomes: "Harassment reports usually end with a suspension or a warning, and you can dismiss one when nothing actually crossed the line.",
    note: "They said … . I judged it as … because … . I … , and I checked in with the reporter by … .",
  },
  off_platform: {
    priority: "high",
    goal: "Your job here is to keep payments protected and keep the work on Grassroots.",
    steps: [
      "Read the message and look for payment apps, phone numbers or phrases like “pay me directly.”",
      "If it's the first time, email them a warning that paid work with people they meet here stays on Grassroots for 12 months (Terms section 11).",
      "If it's happened before, or money has already moved, suspend the account and let moiz know.",
      "Remind the other person that their payment is only protected when it goes through Grassroots.",
    ],
    outcomes: "A first offense usually ends with a warning, and a repeat usually ends with a suspension.",
    note: "This was their … time. Money had / hadn't already moved. I … .",
  },
  inappropriate: {
    priority: "high",
    goal: "Your job here is to keep profiles, listings and messages professional.",
    steps: [
      "Open the item and decide whether it actually breaks the rules or is just low quality.",
      "If it's offensive, spam or illegal, remove it or ask them to edit it.",
      "Give them a warning the first time, and suspend the account if it happens again or is serious.",
    ],
    outcomes: "Most of these end with an edit, a removed listing or a warning, and you can dismiss one that's only low quality.",
    note: "It was … . This was their … time. I … .",
  },
  fake: {
    priority: "high",
    goal: "Your job here is to make sure every business and student is who they say they are.",
    steps: [
      "Compare the profile or listing with what's public, like their website, Google listing or school.",
      "Look for copied photos, borrowed portfolio work or a name that doesn't match.",
      "If you can't confirm who they are, message them and pause the listing until they answer.",
      "If you confirm it's fake, suspend the account and remove their listings.",
    ],
    outcomes: "These usually end with a paused listing while you wait to hear back, a suspension if it's fake, or a dismissal if everything checks out.",
    note: "I checked it against … and found … . I … .",
  },
  other: {
    priority: "normal",
    goal: "Your job here is to work out what the reporter needs and handle it the right way.",
    steps: [
      "Read the reporter's note and decide whether it really fits one of the other reasons. If it does, follow those steps instead.",
      "Complaints about work quality or payment belong in the project's support flow, not in reports.",
      "If nothing breaks the rules, dismiss the report and explain why in the note.",
    ],
    outcomes: "These often get handled under another reason or sent to project support, and the rest are usually dismissed.",
    note: "They needed … . I … .",
  },
};

export function playbookFor(reason) {
  return PLAYBOOK[reason] || PLAYBOOK.other;
}

export function priorityOf(reason) {
  return PRIORITY[playbookFor(reason).priority];
}
