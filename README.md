# ticketcheck

TicketCheck - validate event ticket tiers before sales open

Paste your ticket tiers (price, quantity, sale window) and sales so far. TicketCheck flags overselling, overlapping windows, later tiers cheaper than earlier ones, tiers sold past quantity and shows sell-through and revenue.

Ticketing bugs cost real money and real trust. Paste the event capacity, each tier with price, quantity and sale window, and what has sold, and TicketCheck checks that tier quantities do not exceed capacity, windows do not overlap or leave gaps, later general tiers are not cheaper than earlier ones, no tier has sold past its quantity, and every window is valid. It reports sell-through per tier and revenue so far against the potential. Runs in your browser.

## Run it

Open `index.html` in a browser. No build step, no server, no dependencies.

## Test it

```
node test.js
```
