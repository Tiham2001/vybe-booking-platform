# Architecture overview

## Product shape

VYBE is one multi-category marketplace with three role-aware portals:

- Customer
- Business / event owner
- Platform administrator

The initial implementation is frontend-only. Domain boundaries should remain explicit so cinema, stadium, flights, dining, events, and attractions can evolve without fragmenting the shared platform.

## Shared capabilities

- Discovery and search
- Identity and role-aware navigation
- Venue / experience detail
- Media and 3D experience capability metadata
- Selection and availability presentation
- Checkout and digital ticket presentation

## 3D experience modes

Use explicit capability metadata rather than implying every venue has a complete model:

- `FULL_3D`
- `PANORAMA`
- `SEAT_SIMULATION`
- `STANDARD_2D`

Always preserve a 2D fallback. Label approximate and simulated views clearly.

## Future backend boundaries

The frontend must not become authoritative for pricing, availability, inventory holds, payment status, permissions, or booking confirmation. These must be validated by backend services before production.
