import uuid
from sqlmodel import Session, select
from typing import Optional

from .schema import CustomerCreate, LoanOfferCreate
from .model import Customer, LoanOffer


class CustomerRepository:
    def __init__(self, session: Session):
        self.session = session
    
    def create(self, customer_data: CustomerCreate) -> Customer:
        customer = Customer(**customer_data.model_dump())
        self.session.add(customer)
        self.session.commit()
        self.session.refresh(customer)
        return customer
    
    def get_by_id(self, customer_id: uuid.UUID) -> Optional[Customer]:
        return self.session.get(Customer, customer_id)
         
    
    def get_all(self) -> list[Customer]:
        statement = select(Customer)
        return list(self.session.exec(statement))


class LoanOfferRepository:
    def __init__(self, session: Session):
        self.session = session
    
    def create(self, loan_offer_data: LoanOfferCreate) -> LoanOffer:
        loan_offer = LoanOffer(**loan_offer_data.model_dump())
        self.session.add(loan_offer)
        self.session.commit()
        self.session.refresh(loan_offer)
        return loan_offer
    
    def get_by_id(self, loan_offer_id: uuid.UUID) -> Optional[LoanOffer]:
        return self.session.get(LoanOffer, loan_offer_id)
    
    def get_by_customer_id(self, customer_id: uuid.UUID) -> list[LoanOffer]:
        statement = select(LoanOffer).where(LoanOffer.customer_id == customer_id)
        return list(self.session.exec(statement))

