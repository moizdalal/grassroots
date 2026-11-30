# Offers

> An offer is a price for a piece of work. Offers go both ways: a business can send one to a consultant, and a consultant can send them to a business. When one is accepted, the business pays, Grassroots holds the payment, and the project begins.

## Where offers come from

| From | To | When |
|---|---|---|
| Business | Consultant | The business picks one of the consultant's packages, or describes the work and suggests a price |
| Consultant | Business | After a conversation, the consultant sends one or more options, from their packages or a plan built for the business |
| Consultant | Business | The business [posted a project](./listings.md) and the consultant offers on it |

A consultant can send a few offers at once so the business can compare them, for example two packages and a custom plan. The business picks one.

## The lifecycle

```
sent  →  pending  →  accepted  →  project begins
                 ↘  different price suggested  →  accepted, or declined
                 ↘  declined / withdrawn
```

## Responding to an offer

Whoever receives an offer can:
- **Accept** it. The project begins, and the business pays (see below).
- **Suggest a different price** with a short note. The other side can accept the new price or decline it.
- **Decline** it. The other side gets a notification.

The sender can **withdraw** an offer any time before it's accepted.

## What a consultant sees before sending

The offer screen shows your take-home before you send it: the price minus the flat 10% platform fee. Card processing is paid by Grassroots, not taken from you.

You need active Stripe payouts before you can send or accept offers. See [Stripe onboarding](./stripe-onboarding.md).

## Acceptance triggers payment

- **When a business accepts a consultant's offer**, a Stripe payment form opens. The business pays the offer plus the platform fee, and Grassroots holds it.
- **When a business sends an offer**, it adds a card first. The card is only charged if the consultant accepts.

Either way, the money is held until the work is delivered and released. See [payments & payouts](./payments-and-payouts.md) for the full flow.

## States reference

| State | Meaning |
|---|---|
| `pending` | Sent, waiting for the other side |
| `countered` | The other side suggested a different price |
| `accepted` | Accepted and paid for, the project is live |
| `declined` | The other side said no |
| `withdrawn` | The sender took it back before it was accepted |

## FAQ

- **Can I edit an offer after sending it?** No. Withdraw it and send a new one.
- **Can a business accept more than one offer from the same consultant?** Yes. Each accepted offer becomes its own project.
- **What happens to my other offers when the business picks one?** The ones they didn't pick are declined automatically, and you get a notification.
- **Why can't I send an offer?** You haven't finished Stripe payout setup yet. See [Stripe onboarding](./stripe-onboarding.md).
