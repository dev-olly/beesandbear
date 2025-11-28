import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AddCustomer } from "~/components/modal/AddCustomer";
import { CustomerTable } from "~/components/table/CustomerTable";
import type { Customer, CustomerCreate } from "~/lib/types";
import { apiRequest } from "~/lib/utils";
import type { Route } from "./+types/home";


export function meta({}: Route.MetaArgs) {
  return [
    { title: "Loan Table" },
    { name: "description", content: "Loan Table" },
  ];
}

export default function Home() {
  const [customers, setCustomers] = useState<Customer[]>([]);

  const fetchCustomers = async () => {
    try {
      const data = await apiRequest<Customer[]>("customers", { method: "GET" });
      setCustomers(data);
      toast.success("Customers fetched successfully");
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch customers");
    }
  }

  const createCustomer = async (customer: CustomerCreate) => {
    try {
      const data = await apiRequest<Customer>("customers", { method: "POST", body: JSON.stringify(customer) });
      setCustomers([...customers, data]);
      toast.success("Customer created successfully");
    } catch (error) {
      console.error(error);
      toast.error("Failed to create customer");
    }
  }
  useEffect(() => {
    fetchCustomers()
  }, []);
  return (
    <div className="w-3/5 py-10  mx-auto">
      <h2 className="text-2xl font-bold text-center">
        Welcome! 
      </h2>
      <p className="text-gray-500 text-center">
        This is a list of your recent customers.
      </p>
      <div className="mt-6">
        <div className="text-right  mb-6">
          <AddCustomer onAdd={createCustomer} />
        </div>
        {customers.length > 0 ?  <CustomerTable customers={customers} /> : <div className="text-center">No customers found</div>}
      </div>
    </div>
  );
}
