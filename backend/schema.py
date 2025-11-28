import uuid
from sqlmodel import SQLModel
from typing import Dict


class CustomerBase(SQLModel):
    first_name: str
    last_name: str
    email: str

class CustomerCreate(CustomerBase):
    pass

class LoanOfferBase(SQLModel):
    loan_amount: float
    interest_rate: float
    term_months: int

class LoanOfferCreate(LoanOfferBase):
    customer_id: uuid.UUID
    pass

class LoanOfferResponse(LoanOfferCreate):
    monthly_payment: float
    monthly_payments_projected: Dict[int, float]