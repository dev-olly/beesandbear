from typing import List, Dict
from sqlmodel import Session
import uuid

from .repository import CustomerRepository, LoanOfferRepository
from .schema import CustomerCreate, LoanOfferCreate, LoanOfferResponse
from .model import Customer, LoanOffer


YEARS = [10, 15, 20]
class CustomerService:
    def __init__(self, session: Session):
        self.session = session
        self.customer_repository = CustomerRepository(session)
        self.loan_offer_repository = LoanOfferRepository(session)

    def create_customer(self, customer: CustomerCreate) -> Customer:
        return self.customer_repository.create(customer)

    def get_all_customers(self) -> List[Customer]:
        return self.customer_repository.get_all()
    
    def get_customer(self, customer_id: uuid.UUID) -> Customer:
        customer = self.customer_repository.get_by_id(customer_id)
        if not customer:
            raise ValueError("Customer not found")
        return customer

class LoanOfferService:
    def __init__(self, session: Session):
        self.session = session
        self.loan_offer_repository = LoanOfferRepository(session)

    def _calculate_loan_offer(self, loan_offer_data: LoanOffer) -> LoanOfferResponse:
        calculator = CalculationService(loan_offer_data.loan_amount, loan_offer_data.interest_rate)
        monthly_payment = calculator.calculate_monthly_payment(loan_offer_data.term_months)
        monthly_payments_projected = calculator.calculate_years(YEARS)
        return LoanOfferResponse(
            **loan_offer_data.model_dump(),
            monthly_payment=monthly_payment,
            monthly_payments_projected=monthly_payments_projected)

    def create_loan_offer(self, loan_offer: LoanOfferCreate) -> LoanOfferResponse:
        try:
            CustomerService(self.session).get_customer(loan_offer.customer_id)
        except ValueError as e:
            raise ValueError("Loan Offer cannot be created because customer does not exist")
        loan_offer = self.loan_offer_repository.create(loan_offer)
        return self._calculate_loan_offer(loan_offer)

    def get_customer_loan_offers(self, customer_id: uuid.UUID) -> List[LoanOfferResponse]:
        try:
            CustomerService(self.session).get_customer(customer_id)
        except ValueError as e:
            raise ValueError("Customer not found")
        loan_offers = self.loan_offer_repository.get_by_customer_id(customer_id)
        return [ self._calculate_loan_offer(loan_offer) for loan_offer in loan_offers ]


class CalculationService:
    def __init__(self, loan_amount: float, interest_rate: float):
        if loan_amount <= 0:
            raise ValueError("Loan amount must be greater than 0")
        if interest_rate < 0:
            raise ValueError("Interest rate must be greater than 0")
        self.loan_amount = loan_amount
        self.interest_rate = interest_rate

    def calculate_monthly_payment(self, term_months: int) -> float:
        if term_months <= 0:
            raise ValueError("Term months must be greater than 0")

        if self.interest_rate == 0:
            return round(self.loan_amount / term_months, 2)

        monthly_interest_rate = self.interest_rate / 100 / 12

        numerator = self.loan_amount * monthly_interest_rate * (1 + monthly_interest_rate) ** term_months
        denominator = (1 + monthly_interest_rate) ** term_months - 1

        monthly_payment = round((numerator/denominator), 2)

        return monthly_payment
    
    def calculate_years(self, years: List[int]) -> Dict[int, float]:
        return dict(zip(years, [ self.calculate_monthly_payment(year * 12) for year in years]))