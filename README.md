# Reflex Delivery Management System

A simple delivery management website for small Kenyan retailers.

## Problem

Retailers currently coordinate deliveries through WhatsApp and phone calls. This makes it difficult to know who owns a delivery, what its current status is, and whether the order has been confirmed.

## MVP Goal

Connect three users in one workflow:

- **Retailer:** creates and views delivery requests.
- **Dispatcher:** views open requests and assigns each one to a rider.
- **Rider:** views assigned deliveries and updates their status.

## Delivery Workflow

```text
Pending -> Assigned -> Picked Up -> Delivered
```

Only the rider can move an assigned delivery to `Picked Up` or `Delivered`. A dispatcher assigns a pending delivery to a rider. The retailer can create a delivery and view its status.

## Pages

1. **Login** - select or sign in as a retailer, dispatcher, or rider for the demonstration.
2. **Retailer Dashboard** - list deliveries and open the create-delivery form.
3. **Create Delivery** - capture customer name, phone, address, and item description.
4. **Dispatcher Dashboard** - list pending deliveries and assign a rider.
5. **Rider Dashboard** - list assigned deliveries and update their status.
6. **Delivery Details** - show the delivery information, status, and QR confirmation action.

## Delivery Data

- `id`
- `customer_name`
- `customer_phone`
- `delivery_address`
- `item_description`
- `status`
- `rider_id`
- `created_at`

## Core API

- `POST /deliveries` - create a delivery request.
- `GET /deliveries` - list deliveries visible to the current user.
- `GET /deliveries/{id}` - view one delivery.
- `PUT /deliveries/{id}/assign` - assign a rider.
- `PUT /deliveries/{id}/status` - update delivery status.
- `POST /deliveries/{id}/confirm` - confirm a QR scan.

## Technology Decision

- **Frontend:** React with Vite and TypeScript.
- **Backend:** Python with FastAPI.
- **Database:** SQLite for the first working version, so the project runs without an external service. PostgreSQL/Supabase can replace it later without changing the user workflow.

## Out Of Scope

GPS tracking, route optimization, payments, messaging, advanced analytics, offline mode, and complex external integrations are intentionally excluded from the MVP.

## Build Order

1. Project setup and health-check API.
2. Database model and delivery API.
3. Login/demo role selection.
4. Retailer create and view workflow.
5. Dispatcher assignment workflow.
6. Rider status workflow.
7. QR confirmation.
8. Documentation, testing, and deployment.
