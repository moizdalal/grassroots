# Payments & payouts

> Grassroots charges the business, holds the money, and pays the consultant when the business releases it. Stripe processes every card and payout. Our servers never see card or bank numbers.

This page summarizes [sections 6–10 of the terms](/terms.html#payments). If anything here differs, the terms win.

## The flow at a glance

```
business accepts offer  →  card charged by grassroots
                            ↓
                            payment held in grassroots' stripe balance
                            ↓
business marks work complete + submits review  →  payment released
                            ↓
                            stripe transfer to the consultant's connected account
                            ↓
                            stripe pays out to the consultant's bank
```

Grassroots is the merchant of record. The charge appears on your card statement from Grassroots, not from the consultant or Stripe. The consultant appoints Grassroots as their agent to collect payment, so paying Grassroots counts as paying the consultant.

Grassroots is not an escrow company or a bank. Held money sits in Grassroots' own Stripe balance until it's released or refunded.

## What business owners pay

1. You accept a consultant's offer, or a consultant accepts an offer you sent. If you send the offer, you add your card when you send it, and it's only charged if they accept.
2. A Stripe payment form opens when you accept. You pay the offer price plus a 10% platform fee. Until March 1, 2027, it's a 5% launch rate. The form shows the fee and your total before you pay.
3. Grassroots holds the payment while the work happens.
4. The consultant marks the work delivered.
5. You mark the work complete and submit your review. That releases the payment. If you do nothing for 14 days after delivery, it releases automatically.

Your rating doesn't change what the consultant is paid. The review is required, the score isn't.

Your card is saved with Stripe so retainer periods and future payments you approve can be charged without re-entering it. You can remove it any time.

## Pricing models

| Model | When you're charged | When it's released |
|---|---|---|
| **One-time** | Full offer plus the platform fee, at acceptance | When you mark it complete and review, or 14 days after delivery |
| **Phased: proposal fee** | At acceptance, for one or more consultants at once | Once you've met and decided whether to move forward, either way |
| **Phased: service fee** | When you move forward with a consultant | When you mark it complete and review, or 14 days after delivery |
| **Retainer** | At the start of each period, to your saved card | When you release it, right away if auto-release is on, or 14 days after the period ends |

The consultant marks the work delivered when it's done. From then you have 14 days to review before it releases automatically. Proposal fees only release when you decide. Anything still held 90 days after the charge goes to our team for a manual review instead.

Retainers stop billing after the number of periods in the offer. You can change the length, but not below the periods already paid. Either side can end it after the current period.

## What consultants receive

1. You finish Stripe payout setup before you can send or accept offers. See [Stripe onboarding](./stripe-onboarding.md).
2. When the business pays, the money is held by Grassroots. It isn't in your Stripe balance yet.
3. When the work is done, mark it delivered on the project page. The business has 14 days to review. Retainer periods don't need marking: the 14 days start when the period ends.
4. When it's released, Grassroots transfers your payout to your connected account.
5. Stripe pays out to your bank on your payout schedule, usually about 2 business days.

Your payout is the offer minus a flat **10%** platform fee. Card processing doesn't come out of your payout. Grassroots pays it. The offer screen shows your take-home before you send it.

## Fees

| Who | Fee |
|---|---|
| Business | 10% platform fee, added to the offer. Launch rate: ~~10%~~ 5% on payments charged before March 1, 2027. |
| Consultant | 10% platform fee, deducted from the payout |

Card processing is paid by Grassroots out of these fees. Each payment's fees are set when it's charged and don't change while it's held. Retainers are charged each period, so periods charged on or after March 1, 2027 carry the 10% business fee.

We'll give at least 30 days' notice before raising a fee.

## Payment states

Every offer carries a `payment_status`:

| State | Meaning |
|---|---|
| `unpaid` | Offer sent, not accepted yet |
| `authorizing` | Business is in the payment form |
| `held` | Card charged, Grassroots is holding the payment |
| `released` | Transferred to the consultant. Final. |
| `refunded` | Returned to the business's card |
| `failed` | Card declined or Stripe error |

## Refunds

This is the same policy as [section 7 of the terms](/terms.html#refunds). If anything here differs, the terms win.

1. **Within 24 hours (one-time jobs):** cancel from the project page for a full refund. This only works while the payment is still held.
2. **After 24 hours, before release:** report a problem from the project page during your 14-day review, or email [moiz@grassroots-marketplace.com](mailto:moiz@grassroots-marketplace.com) with the link to the project. This is also the only route for proposal fees, service fees, and retainer periods. The payment locks while we review. We then decide one of three things:
   - **The work meets scope:** it's released to the consultant.
   - **It falls short but can be fixed:** the consultant has 5 days to redo it once, or give the money back. A give-back refunds you minus card-processing fees. No answer in 5 days counts as a give-back.
   - **Scope was breached:** you get a full refund. The consultant gets nothing.
3. **After release:** no refund through Grassroots. The payment is final. Any return is between you and the consultant.
4. **Retainers:** a period that's already been charged isn't refunded when either side ends the retainer. There's no proration.
5. **14-day review window:** once the consultant marks the work delivered, you have 14 days to release it, request changes, or report a problem. After that it releases to the consultant automatically. You get a heads-up on day 7. For retainers, each period's 14 days start when the period ends.

Refunds land on your original card, usually within 5–10 business days.

## Chargebacks

Contact us before disputing a charge with your bank. While a card dispute is open, we don't release that payment. If a dispute is lost after the payment was released, Grassroots recovers the amount from the consultant's connected account or future payouts.

## Taxes & 1099s

Grassroots, through Stripe, issues tax forms to consultants when the law requires it. Stripe doesn't do this on its own. See [Stripe onboarding](./stripe-onboarding.md#taxes--1099s).

## FAQ

- **Can I pay in installments?** Use a phased offer or a monthly package (a retainer). A one-time job is charged in full at acceptance.
- **What cards work?** Anything Stripe accepts: visa, mastercard, amex, discover, plus apple pay and Google pay on supported devices.
- **Does Grassroots take a cut?** Yes. Businesses pay a 10% platform fee on top of the offer, with a ~~10%~~ 5% launch rate until March 1, 2027. Consultants pay a flat 10%, taken from the payout.
- **Is there a minimum?** Yes. Paid offers are at least $10.
- **Is this escrow?** No. Grassroots holds the payment in its own Stripe balance and releases it under the terms. No licensed escrow agent is involved.
