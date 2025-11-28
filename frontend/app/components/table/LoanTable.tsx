import { useState } from "react";
import { Button } from "~/components/ui/button";
import {
Table,
TableBody,
TableCaption,
TableCell,
TableHead,
TableHeader,
TableRow,
} from "~/components/ui/table"
import type { LoanOffer } from "~/lib/types";

const Years = ["10", "15", "20"] as const;


export function LoanTable({ loans }: { loans: LoanOffer[] }) {
  return (
    <Table data-testid="loan-table">
      <TableCaption>A list of your recent customers.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Loan Amount</TableHead>
          <TableHead>Interest rate </TableHead>
          <TableHead>Term Months</TableHead>
          <TableHead>Projections</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {loans.map((loan) => (
          <LoanTableRow key={loan.id} loan={loan} />
        ))}
      </TableBody>
    </Table>
  )
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(amount)
}

const LoanTableRow = ({loan}: {loan: LoanOffer}) => {
    const [showExpanded, setShowExpanded] = useState(false);
    const handleShowExpanded = () => {
        setShowExpanded(!showExpanded);
    }
    return (
        <TableRow key={loan.id}>
            <TableCell>{formatCurrency(loan.loan_amount)}</TableCell>
            <TableCell>{loan.interest_rate}%</TableCell>
            <TableCell>{loan.term_months}</TableCell>
            <TableCell className="flex gap-2    ">
                <div className="flex flex-col gap-2">
                    <Button variant="link" onClick={handleShowExpanded}>{showExpanded ? "Collapse" : "Expand"}</Button>
                    {showExpanded && (
                        <div>
                            <h3 className="text-xs mb-2">Monthly projections</h3>
                            <ul>
                                {Years.map((key) => (
                                    <li key={key} className="text-xs"><span className="text-base mb-2"> {loan.monthly_payments_projected[key]}  </span>euros   per {key} years</li>
                                ))}
                            </ul>
                        </div>
                    )}

                </div>
                
            </TableCell>
          </TableRow>
    )
}