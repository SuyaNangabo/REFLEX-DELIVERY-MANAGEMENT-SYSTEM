from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from starlette.staticfiles import StaticFiles
from backend.database import assign_delivery, create_delivery, create_tables, get_deliveries, get_delivery, update_delivery_status

app = FastAPI(title="Reflex Delivery Management System")
create_tables()
FRONTEND_PATH = Path(__file__).parent.parent / "frontend"
app.mount("/static", StaticFiles(directory=FRONTEND_PATH), name="static")

class DeliveryRequest(BaseModel):
    customer_name: str = Field(min_length=2)
    customer_phone: str = Field(min_length=7)
    delivery_address: str = Field(min_length=3)
    item_description: str = Field(min_length=2)

class AssignmentRequest(BaseModel):
    rider_id: int
    rider_name: str

class StatusRequest(BaseModel):
    status: str

@app.get("/")
def home():
    return FileResponse(FRONTEND_PATH / "index.html")

@app.get("/health")
def health():
    return {"status": "ok", "service": "reflex-api"}

@app.get("/deliveries")
def deliveries():
    return get_deliveries()

@app.post("/deliveries")
def add_delivery(delivery: DeliveryRequest):
    return create_delivery(**delivery.model_dump())

@app.get("/deliveries/{delivery_id}")
def delivery_details(delivery_id: int):
    delivery = get_delivery(delivery_id)
    if not delivery:
        raise HTTPException(404, "Delivery not found")
    return delivery

@app.put("/deliveries/{delivery_id}/assign")
def assign_rider(delivery_id: int, assignment: AssignmentRequest):
    delivery = get_delivery(delivery_id)
    if not delivery:
        raise HTTPException(404, "Delivery not found")
    if delivery["status"] != "Pending":
        raise HTTPException(400, "Only pending deliveries can be assigned")
    return assign_delivery(delivery_id, assignment.rider_id, assignment.rider_name)

@app.put("/deliveries/{delivery_id}/status")
def change_status(delivery_id: int, request: StatusRequest):
    delivery = get_delivery(delivery_id)
    if not delivery:
        raise HTTPException(404, "Delivery not found")
    next_status = {"Assigned": "Picked Up", "Picked Up": "Delivered"}.get(delivery["status"])
    if request.status != next_status:
        raise HTTPException(400, f"Next status must be {next_status or 'none'}")
    return update_delivery_status(delivery_id, request.status)

@app.post("/deliveries/{delivery_id}/confirm")
def confirm(delivery_id: int):
    delivery = get_delivery(delivery_id)
    if not delivery:
        raise HTTPException(404, "Delivery not found")
    return {"verified": True, "delivery": delivery}