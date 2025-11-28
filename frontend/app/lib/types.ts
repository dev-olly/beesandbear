export type Customer = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
}

export type CustomerCreate = Omit<Customer, "id">;

export type LoanProjection = {
    [key in "10" | "15" | "20"]: number;
}

export type LoanOffer = {
  id: string;
  customer_id: string;
  loan_amount: number;
  interest_rate: number;
  term_months: number;
  monthly_payment: number;
  monthly_payments_projected: LoanProjection;
}



export type LoanOfferCreate = Omit<LoanOffer, "id" | "customer_id" | "monthly_payment" | "monthly_payments_projected">;