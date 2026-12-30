# Events and tickets

The club calendar lives in **Events** in the admin and shows at `/events`, on each event's own page, and in the **Events** block, which can go on the home page or any other page. Matches stay in Fixtures.

## Selling tickets for an event

1. Open the event. Its date must be **Fixed**.
2. Under Tickets choose **Sell tickets on this website** and press **+** next to Tickets.
3. Set the type to **Event ticket** and enter the price in cents (2500 = €25.00).
   - One kind of ticket: put the number available in **Stock**.
   - Adult and Child: under Variants add an option called "Ticket" with the values Adult and Child, tick "Create any missing variants", save, then set each one's price and stock.
   - A question per ticket, such as food: add it under **Custom fields**.
4. Optionally set when sales open and close, then publish the event.

Paid tickets are listed at the bottom of the event, for admins and shop managers. Each event needs its own ticket product.

- Tickets can be sold while the shop is hidden. Shop products can't.
- Cancelling or postponing an event stops its sales. Refunds are made from each order.
- A refund doesn't put the ticket back on sale: raise the stock by hand.
- Stock comes down when an order is paid, so two people paying for the last ticket at once can oversell. The order is then marked **Oversold**.

## Add to calendar

Each event's page offers Google Calendar and an `.ics` file for Apple Calendar and Outlook. It shows once the date is fixed, and goes away if the event is cancelled, postponed or over. Someone who already added an event doesn't get later changes, so tell people if the date moves.

## Loading the 2027 calendar

`pnpm seed-events` adds the events in `lib/seed/events.ts` that don't exist yet and never changes one that does. `ADD_TO_SITE=1 pnpm seed-events` also puts the block on the home page and Events in the menu.
