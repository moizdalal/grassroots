# Your profile and packages

> Your profile is what business owners see when they search for help. Your strengths decide which searches you show up in, and your packages tell them what you offer and what it costs. It's the same surface whether you're a consultant or a business owner — the fields just shift based on role.

## Edit it from

**Settings → personal** (`/settings.html#personal`) for your photo, name, and contact links.
**Settings → professional** (`/settings.html#professional`) for your role-specific fields (education, resume, past work, or business + social profiles).

Every field saves through stripe-free Supabase storage. File uploads (photo, resume, work samples) are scoped to your account — no one else can read them unless you flip them public.

## Profile photo

Square crop. JPEG / PNG / WebP / GIF, up to 2 MB.

- Click **Change photo** to swap; the new image auto-uploads (no "save" needed)
- Click **Remove** to clear; you'll fall back to initials on a moss circle
- Shown next to your name on your search card, on offers, and in chat

## Personal details

- **Full name** (required)
- **Email** (read-only — comes from your account)
- **Phone number** (read-only — set at registration)
- **Linkedin** (optional, public)

## Education (consultants only)

- School
- Major + minor

Shown on your public profile.

## What you do (consultants only)

One sentence about the work you do and who it's for, like "I make Instagram and TikTok content that gets local cafes noticed." It shows on your search card under your name.

## Strengths (consultants only)

Pick the kinds of work you're good at, like Instagram, logos, websites or bookkeeping. You can also add your own.

Strengths are how businesses find you. When a business searches, consultants whose strengths match come first, and the matching strengths are highlighted on your card. Pick the ones you'd happily do this week, not everything you've ever tried.

## Packages (consultants only)

A package is a set piece of work with a price, so a business can see what you offer and send an offer for it in one click. You can have up to three.

Each package has:
- A name, like "Profile refresh"
- What's included, in a sentence or two
- A price, at least $10
- One-time or monthly

The editor shows what you keep after the flat 10% platform fee as you type a price. Not sure where to start? Pick a starter package for your area and edit it.

Packages are a starting point, not a limit. A business can still describe something different, and you can send them a plan built just for them. See [offers](./offers.md).

## Resume (consultants only)

Upload a single PDF, max 5 MB. Once uploaded:
- Click the filename to **preview** in-page
- Click the download icon to **download**
- Click **Remove** to clear (you can upload a different one)
- Toggle **Public** to make it visible to business owners

If you turn off public, the resume is private — even your own offers won't surface it to owners.

## Past experience / work samples (consultants only)

Upload work samples: PDFs, docs, slides, images, videos. Up to 25 MB each, no fixed limit on count.

Each item gets:
- The filename (click to preview)
- A small download icon
- An optional description (up to 300 chars)
- A **public** toggle (defaults to off — you decide what to show)

Samples toggled public appear on your profile under "past experience."

## Business profile (business owners only)

- Business name (required)
- Business address
- Website
- About (paragraph describing what you do)
- Social profiles (Instagram, Facebook, LinkedIn)

Each social platform is opt-in — toggle it on and paste the link.

## What's public vs private

| Field | Default visibility |
|---|---|
| Name, photo, role | Public |
| LinkedIn URL | Public if set |
| Education | Public if set |
| What you do, strengths, packages | Public |
| Resume | Private — flip toggle to share |
| Work samples | Private per-item — toggle each |
| Business name, website, about | Public |
| Email, phone | Private (account use only) |

## Preview as business (consultants only)

A link at the top of the settings → professional tab lets you see your own profile from a business owner's perspective. Open it to confirm what you're sharing reads cleanly before businesses find you.

## FAQ

- **Why is my photo a green circle?** You haven't uploaded one — that's the placeholder. It shows your initials in your role's accent color.
- **Can I make individual work samples public/private?** Yes, each item has its own toggle.
- **Can I change a package after a business sends an offer for it?** Yes. Offers already sent keep the price they were sent at.
- **Does removing the resume affect past offers?** The offer record stays. Owners who already received your resume keep their access; new viewers don't see it.
