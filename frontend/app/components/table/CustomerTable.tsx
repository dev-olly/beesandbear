import { Link } from "react-router";
import { Button } from "~/components/ui/button";
import {
Table,
TableBody,
TableCaption,
TableCell,
TableFooter,
TableHead,
TableHeader,
TableRow,
} from "~/components/ui/table"
import type { Customer } from "~/lib/types";

export function CustomerTable({ customers }: { customers: Customer[] }) {
  return (
    <Table data-testid="customer-table">
      <TableCaption>A list of your recent customers.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>First Name</TableHead>
          <TableHead>Last Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {customers.map((customer) => (
          <TableRow  key={customer.id}>
            <TableCell>{customer.first_name}</TableCell>
            <TableCell>{customer.last_name}</TableCell>
            <TableCell>{customer.email}</TableCell>
            <TableCell className="flex gap-2">
              <Button variant="outline" asChild>
                <Link to={`/customers/${customer.id}/loan-offers`}>View</Link>
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>Total</TableCell>
          <TableCell className="text-right">$2,500.00</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}