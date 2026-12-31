---
status: proposed
updated: 2026-12-31
---

# HW-0003: Sharing one group by link and QR code

## Summary

One group moves to another device or another person, without a file and without an account. Part of the web app, needs nothing else. The mobile app and the [Outlook add-in](HW-0002-outlook-add-in.md) use it later.

## Difference to the backup file

| | Backup file (exists) | Link and QR code |
| --- | --- | --- |
| Content | Home place and all groups | One group |
| Effect | Replaces everything | Adds the group |
| For | A new device, safekeeping | Taking along one group, sending it to somebody |

## Proposal

1. "Share" at a group shows a QR code and a button to copy the link.
2. The other device scans the code or opens the link.
3. Helioporeo asks: "Add the group 'Customers USA' with 2 places?" and shows the places.
4. After agreeing, the group is added. Existing groups stay as they are.

- **The QR code is the link as a picture.** If the group is too big for a code that is easy to scan, only the link is offered.
- **The group is in the link itself,** after "#", like a shared appointment. Browsers do not send this part to the server. Whoever has the link can read the group. The dialog says so.
- **Field "Paste link":** on an iPhone a link opens Safari, not the web app on the home screen, and the two have separate storage. The same is true for Outlook. There the user pastes the link into this field.
- **It is a copy.** Later changes do not reach the other device.

## Technical approach

- A format of its own with a version number, next to `src/lib/appointmentLink.ts` and with the same checks when reading. Links to appointments must stay readable, so the two have to be told apart.
- The QR code is made on the device. A library needs an approved license, see `scripts/licenses.mjs`.

## Acceptance criteria

- A group arrives with the same name, places and sorting.
- A damaged or cut off link shows a message and changes nothing.
- Existing links to appointments work as before.
- Reading and writing the link has tests.

## Open questions

- What happens if a group with the same name exists? Recommendation: add it anyway, the user can delete one.
- Up to how many places does the code scan well? To be tested.
