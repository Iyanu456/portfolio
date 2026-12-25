# Christmas Card Maker Context

- Work only in this portfolio repository, on `feat/holiday-cards`.
- The existing `/christmas` gift/unwrap experience is protected. Do not modify its page, layout, styles, components, or data.
- The new customizable art card lives at `/christmas/cards`; its admin settings live at `/admin/christmas-cards`.
- MyGrad is a read-only UX reference. Do not edit or import from that repository.
- Design project social links and the brand guideline PDF are already supported in the existing admin and public project page. Leave those files unchanged unless an actual defect is found.
- Card artwork direction: warm textured ivory, red ribbon and bow, inset ornament photo, recipient name, Merry Christmas heading, short editable greeting, and sender sign-off.
- Default ornament image layer: `/christmas-card/Picture asset.png` (the supplied Polaroid artwork includes the default photo).
- Card fields: recipient, greeting (240 chars maximum), sender, optional uploaded photo.
- Free export defaults: 540 x 675 pixels, JPEG quality 45. Admin can change both dimensions and quality.
- Paid export defaults: NGN 1,000, 1080 x 1350 Instagram portrait, and 1080 x 1920 WhatsApp Status.
- HD checkout is currently suspended; new visitors can download the free export only. Existing verified paid returns remain supported.
- Export typography: Cinzel Decorative only for “Merry Christmas”; Montserrat Medium for recipient and greeting, Montserrat Bold for sender.
- Preview renders offscreen and swaps a complete frame in, with cached artwork and fonts, to prevent blank-frame flicker while editing.
- Use Paystack for paid HD. The server must verify the transaction with Paystack before the UI offers a paid export.
- Store card maker settings, drafts, and purchase records in dedicated MongoDB collections, separate from gift cards and support payments.
- Visitor photos are uploaded to Cloudinary for the payment redirect and must be treated as user content. Drafts expire after seven days, with uploaded photos cleaned on the next draft request after expiry. Validate type and size; never accept arbitrary remote URLs as uploaded photos.
- Keep the feature's styles and components namespaced so global portfolio and gift styles cannot leak into the card art.

## UX flow

1. Edit the recipient name, greeting, sender, and optional photo beside a live card preview.
2. Download the free card at the dimensions and JPEG quality configured by the admin.
3. New HD purchases are temporarily disabled; existing verified paid returns can still retrieve their HD exports.

## Visual thesis

Premium holiday stationery: tactile ivory paper, ruby ribbon, warm gold light, and a restrained editorial layout.

## Completion checks

- Free and paid exports have the configured dimensions and retain the user's photo and copy.
- Invalid or unverified payment references never unlock HD.
- Admin settings persist and affect new exports and displayed price.
- The gift/unwrap experience remains untouched.
- Existing project guideline and social link editing/rendering still works.
