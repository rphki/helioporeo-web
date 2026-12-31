---
status: proposed
updated: 2026-12-31
---

# HW-0002: Outlook add-in

## Summary

While creating an appointment in Outlook, the user opens Helioporeo next to it, finds a good time for all places and puts it into the appointment. The people are invited in Outlook as usual.

## Two ways to plan

| | Start in Helioporeo | Start in the calendar |
| --- | --- | --- |
| Way | Find the time, enter it in the calendar, invite people there | Create the appointment, open Helioporeo next to it, take over the time |
| Where | Mobile app, see [HW-0005](HW-0005-calendar-entry.md). Web app with a calendar file, as today | Outlook on a computer, this spec |

## Decisions (Raphael, 2026-12-31)

- Planning from inside the calendar is wanted, for example in Outlook.
- The add-in has a spec of its own. It is based on the web app and has nothing to do with the mobile app.

Everything below is a proposal.

## Behaviour

1. The user creates or edits an appointment in Outlook and chooses "Helioporeo" in the menu of the add-ins.
2. A side pane shows home place, groups and bars. Start and duration come from the appointment.
3. The user plans as in the web app. Nothing changes in the appointment yet.
4. "Take over time" sets start and end in the appointment. The pane says that it is done, and the time can be changed again.
5. Optional, off by default: the times of all places are added to the text of the appointment. Taking over a second time replaces them.

The user invites people and sends the appointment in Outlook. The add-in does not read who is invited.

## Where it runs

| | |
| --- | --- |
| Outlook on the web, new and classic Outlook for Windows, Outlook for Mac | Yes |
| Outlook on phones | No. Microsoft only allows providers of online meetings when creating appointments |
| Accounts | Microsoft 365 and Outlook.com. Gmail and other accounts mostly not |

Google Calendar and Apple Calendar are not part of this. Google documents no way for an add-on to change the time of the open appointment. For Apple Calendar only an extension for video conferences was found.

## Technical approach

- **One interface.** The add-in is a second page of the same build, for example `web.helioporeo.app/outlook/`, with the same components.
- **Script by Microsoft.** An add-in in the Marketplace has to load `office.js` from Microsoft's servers. Only the page of the add-in does so, never the web app. The script switches off `history.pushState` and `replaceState`, which SvelteKit needs, so they have to be restored after loading.
- **Platform layer.** It uses the same place in the code as the mobile app (`src/lib/platform/`, HW-0001 step 1). Whichever is built first creates it.
- **Manifest.** The file that tells Outlook about the add-in. Outlook for Mac only supports the older XML format, so the first version uses only that.
- **Rights.** The lowest level that allows writing to the open appointment. No access to the mailbox or other appointments.
- **Narrow pane.** The layout for phones is the starting point. To be checked in a draft.
- **Duration.** Outlook appointments are often 30 minutes long, the app starts at one hour. The add-in must show shorter ones correctly and must not lengthen them unasked.

## Places and groups

Browsers keep the storage of a page inside Outlook separate from the same page in a tab. So the add-in does not see the groups of the web app. They come over with the backup file or with the link for one group, see [HW-0003](HW-0003-share-group.md). Afterwards the add-in remembers them.

To check: whether they can be stored in the mailbox instead, so that they are the same on every computer.

### Later: groups on a server

Idea by Raphael (2026-12-31), not planned now: an optional service with a server that keeps the groups in sync between web app, mobile app and Outlook. Then they would be in the add-in right away. It would need accounts, a server and its own spec. Without it everything keeps working as described here, on the device only.

## Privacy

- Places, groups and times are calculated in the pane and not sent to a server of Helioporeo.
- Loading `office.js` contacts Microsoft. The privacy text needs a section about the add-in.

## Steps

1. **Trial:** a minimal add-in that sets start and end, installed by hand. Tests Outlook on the web and on the Mac.
2. **Draft** of the pane.
3. **Add-in** with groups, taking over the time and all nine languages.
4. **Distribution**, see below.

## Distribution

- **By hand:** users or administrators install the manifest. Possible from the start, enough for tests and first customers.
- **Microsoft Marketplace:** easy to find, but needs a review and a publisher account. According to an answer in Microsoft's forum this needs a work or school account, a personal one is not enough. Whether a sole proprietor is accepted has to be checked before step 4.

## Acceptance criteria

- Start and end in Outlook match the time chosen in the pane, also on days with a clock change and when Outlook uses another time zone than the home place.
- The duration of the appointment stays the same unless the user changes it.
- Nothing in the appointment changes before the user takes over the time.
- For a recurring appointment that cannot be changed, a clear message appears.
- The web app loads nothing from Microsoft.
- Works in Outlook on the web, for Windows and for Mac.

## Open decisions

1. Before or after the iPhone app? Recommendation: after, with step 1 at any time as a small trial.
2. Should the times of all places be added to the text by default?
3. Is a Microsoft 365 account or an Outlook.com account available for testing?
