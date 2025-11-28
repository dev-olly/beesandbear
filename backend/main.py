import uuid

from typing import Union, List
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .db import create_tables, get_session, Session
from .schema import CustomerCreate, LoanOfferCreate, LoanOfferResponse
from .model import Customer
from .service import CustomerService, LoanOfferService

app = FastAPI()

origins = [
    "http://localhost",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://127.0.0.1",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    create_tables()

@app.get("/")
def read_root():
    return {"Hello": "World"}

# @app.exception_handler(RequestValidationError)
# async def validation_exception_handler(request, exc):
#     # Log here 
#     return JSONResponse(status_code=400, content={"message": "Sorry an error occurred"})


@app.get("/items/{item_id}")
def read_item(item_id: int, q: Union[str, None] = None):
    return {"item_id": item_id, "q": q}

@app.post("/customers", response_model=Customer)
def create_customer(*, session: Session = Depends(get_session), customer: CustomerCreate):
    service = CustomerService(session)
    return service.create_customer(customer)

@app.get("/customers", response_model=List[Customer])
def fetch_customers(*, session: Session = Depends(get_session)):
    service = CustomerService(session)
    return service.get_all_customers()

@app.get("/customers/{customer_id}", response_model=Customer)
def fetch_customer(*, session: Session = Depends(get_session), customer_id: uuid.UUID):
    service = CustomerService(session)
    try:
        return service.get_customer(customer_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail= str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail= str(e))

@app.post("/loan-offers", response_model=LoanOfferResponse)
def create_loan_offer(*, session: Session = Depends(get_session), loan_offer: LoanOfferCreate):
    service = LoanOfferService(session)
    try:
        return service.create_loan_offer(loan_offer)
    except ValueError as e:
        raise HTTPException(status_code=404, detail= str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail= str(e))

@app.get("/customers/{customer_id}/loan-offers", response_model=List[LoanOfferResponse])
def fetch_customer_loan_offers(*, session: Session = Depends(get_session), customer_id: uuid.UUID):
    try:
        return LoanOfferService(session).get_customer_loan_offers(customer_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail= str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail= str(e))
