# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Fisherfolk clients use the portal to manage their registration, request assistance, browse services and inventory, and submit purchase or rental requests.
- Administrators manage client accounts, assistance requests, service and inventory listings, order decisions, rental handovers and returns, and office contact/location details.

## Product Purpose

The Fisherfolk Registration & Assistance Management System connects fisherfolk clients with registration, assistance, service inquiries, and requests to buy or rent managed inventory. Administrators review and manage these client workflows.

## Positioning

The product brings fisherfolk registration and assistance together with an administrator-managed service and inventory workflow in one client and admin portal.

## Operating Context

- Rentals are requested for a start date and return date, and require administrator approval and handover/return management.
- Boat location sharing uses the client's phone browser while the portal is open and the client has granted location permission.
- Administrators can edit the office's public contact details and map coordinates.

## Capabilities and Constraints

- Clients can register, submit assistance requests, and see their request status and administrator notes.
- Planned inventory requests support purchase or rental; administrators manage listings, stock, approval, handover, and return.
- Service listings are for browsing and contacting the office; no service booking flow has been confirmed.
- Online payment processing is out of scope until a payment provider is selected.
- Boat location sharing is opt-in, limited to an active rental, visible only to that client and administrators, and stops when the rental is returned. Browser-based tracking is not reliable in the background.
- No external boat GPS hardware integration has been selected.
- OpenStreetMap tiles are the proposed default for Leaflet maps; tile requests can reveal the map area being viewed to the tile provider.
- Actual office contact details, address, and coordinates have not been supplied.

## Brand Commitments

- The user supplied `Fisherflok.jpg` as the requested logo asset.
- Preserve the existing Fisherfolk Services identity and portal roles.

## Evidence on Hand

- Existing client registration, fisherfolk profile, assistance request, and admin review workflows are implemented in the application.
- `Fisherflok.jpg` is present at the project root.
- No real office contact/location details, service catalog, inventory, prices, or payment provider have been supplied; do not fabricate them.

## Product Principles

- Keep client registration and support available alongside the new service and inventory workflows.
- Keep listings and fulfillment under administrator control.
- Make rental approval, handover, and return explicit lifecycle steps.
- Treat boat location as sensitive: require consent, restrict visibility, and end sharing at return.
