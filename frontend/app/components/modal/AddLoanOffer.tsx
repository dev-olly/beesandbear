import { Button } from "~/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "~/components/ui/dialog"
import { Input } from "~/components/ui/input"



import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import type { LoanOfferCreate } from "~/lib/types"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form"

const formSchema = z.object({
  loan_amount: z.coerce.number().min(1000, {
    message: "Loan amount must be at least 1000.00",
  }),
  interest_rate: z.coerce.number().min(1, {
    message: "Interest rate must be at least 1.0.",
  }),
  term_months: z.coerce.number().min(1, {
    message: "Term months must be at least 12 months.",
  }),
})

export function AddLoanOffer({ onAdd }: { onAdd: (loan: LoanOfferCreate) => void}) {
  const [open, setOpen] = useState(false)
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      loan_amount: 0,
      interest_rate: 0.0,
      term_months: 12,
    },
  })
  function onSubmit(values: LoanOfferCreate ) {
    onAdd({ ...values })
    form.reset()
    setOpen(false)
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Form {...form}>
        <DialogTrigger asChild>
          <Button >Add Loan Offer</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add Loan Offer</DialogTitle>
            <DialogDescription>
              Add a new loan offer.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <div className="grid gap-3 mb-4">
                    <FormField
                        control={form.control}
                        name="loan_amount"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Loan Amount (€)</FormLabel>
                            <FormControl>
                                <Input  {...field} value={field.value as number} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="interest_rate"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Interest Rate(%)</FormLabel>
                            <FormControl>
                                <Input {...field} value={field.value as number} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="term_months"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Term Months</FormLabel>
                            <FormControl>
                                <Input {...field} value={field.value as number} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
                <Button type="submit">Add Loan Offer</Button>
            </form>
          </div>
          {/* <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            
          </DialogFooter> */}
        </DialogContent>
      </Form>
    </Dialog>
  )
}
