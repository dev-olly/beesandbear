import { AddLoanOffer } from "~/components/modal/AddLoanOffer";
import type { Route } from "./+types/LoanOffers";
import { LoanTable } from "~/components/table/LoanTable";
import type { Customer, LoanOffer, LoanOfferCreate } from "~/lib/types";
import { apiRequest } from "~/lib/utils";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Link } from "react-router";

export default function LoanOffers({ params }: Route.LoaderArgs) {
  const [customer, setCustomer] = useState<Customer>();
  const [loans, setLoans] = useState<LoanOffer[]>([]);

  const fetchCustomer = async () => {
    try {
      const data = await apiRequest<Customer>(`customers/${params.customerId}`, { method: "GET" });
      setCustomer(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch customer");
    }
  }

  const fetchLoans = async () => {
    try {
      const data = await apiRequest<LoanOffer[]>(`customers/${params.customerId}/loan-offers`, { method: "GET" });
      setLoans(data);
      toast.success("Loans fetched successfully");
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch loans");
    }
  }

  const createLoan = async (loan: LoanOfferCreate) => {
    if (!customer) {
      toast.error("Customer not found");
      return;
    }
    try {
      const data = await apiRequest<LoanOffer>(`loan-offers`, { method: "POST", body: JSON.stringify({...loan, customer_id: customer.id}) });
      setLoans([data, ...loans]);
      toast.success("Loan created successfully");
    } catch (error) {
      console.error(error);
      toast.error("Failed to create loan");
    }
  }

  useEffect(() => {
    fetchCustomer();
    fetchLoans();
  }, [params.customerId]);

  if (!customer) {
    return <div className="text-center">Loading...</div>;
  }
  
  return (
    <div className="w-3/5 py-10  mx-auto">
      <Link to="/" className="text-blue-500">Back to customers</Link>
      <h1 className="text-2xl font-bold text-center">{customer.first_name} Profile</h1>
      <p className="text-gray-500 text-center mt-2">
        This is a list of {customer.first_name}'s loans.
      </p>
      <div className="mt-8">
        <div className="text-right">
          <AddLoanOffer onAdd={createLoan} />
        </div>
        {loans.length > 0 ? <LoanTable loans={loans} /> : <div className="text-center">No loans found</div>}
      </div>


    </div>
  )
}