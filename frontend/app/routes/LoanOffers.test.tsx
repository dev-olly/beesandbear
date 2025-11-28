import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import LoanOffers from './LoanOffers';
import { apiRequest } from '~/lib/utils';
import { toast } from 'sonner';
import type { Route } from './+types/LoanOffers';

vi.mock('~/lib/utils', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/lib/utils')>();
  return {
    ...actual,
    cn: vi.fn((...classes: Array<string | undefined | null | false>) =>
      classes.filter(Boolean).join(' ')
    ),
    apiRequest: vi.fn(),
  };
});

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const loaderArgs: Route.LoaderArgs = {
  params: { customerId: '123' },
  request: new Request('http://localhost/loan-offers'),
  context: {},
  unstable_pattern: '/customers/:customerId/loan-offers',
};

const renderLoanOffers = () =>
  render(
    <MemoryRouter>
      <LoanOffers {...loaderArgs}/>
    </MemoryRouter>
  );

describe('LoanOffers', () => {
  const mockCustomer = {
    id: '123',
    first_name: 'Olly',
    last_name: 'Emmanuel',
    email: 'olly@gmail.com',
  };

  const mockLoans = [
    {
      id: 'loan-1',
      customer_id: '123',
      loan_amount: 5000,
      interest_rate: 5,
      term_months: 24,
      monthly_payment: 220,
      monthly_payments_projected: { '10': 0, '15': 0, '20': 0 },
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows loading state before customer data arrives', () => {
    vi.mocked(apiRequest).mockResolvedValueOnce(null); 
    renderLoanOffers();
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('fetches customer and loans on mount', async () => {
    vi.mocked(apiRequest)
      .mockResolvedValueOnce(mockCustomer) 
      .mockResolvedValueOnce(mockLoans);

    renderLoanOffers();

    await waitFor(() => {
      expect(apiRequest).toHaveBeenNthCalledWith(1, 'customers/123', { method: 'GET' });
      expect(apiRequest).toHaveBeenNthCalledWith(2, 'customers/123/loan-offers', { method: 'GET' });
    });

    expect(screen.getByText('Olly Profile')).toBeInTheDocument();
    expect(screen.getByText("This is a list of Olly's loans.")).toBeInTheDocument();
    expect(screen.getByTestId('loan-table')).toBeInTheDocument?.(); // ensure LoanTable adds data-testid if needed

    expect(toast.success).toHaveBeenCalledWith('Loans fetched successfully');
  });

  it('handles fetch errors', async () => {
    const error = new Error('Network error');
    vi.mocked(apiRequest).mockRejectedValue(error);

    renderLoanOffers();

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Failed to fetch customer');
    });
  });

  it('throws an error if loan form is submitted with invalid values', async () => {
    vi.mocked(apiRequest)
      .mockResolvedValueOnce(mockCustomer)
      .mockResolvedValueOnce(mockLoans)
    const user = userEvent.setup();
    renderLoanOffers();

    await waitFor(() => {
      expect(screen.getByText('Add Loan Offer')).toBeInTheDocument();
    });

    const addButton = screen.getByRole('button', { name: 'Add Loan Offer' });
    await user.click(addButton);

    await waitFor(() => {
      expect(screen.getByLabelText(/loan amount/i)).toBeInTheDocument();
    });

    const submitButton = screen.getByRole('button', { name: /add loan offer/i });
    await user.click(submitButton);

    

    expect(screen.getByText('Loan amount must be at least 1000.00')).toBeVisible();
    expect(screen.getByText('Interest rate must be at least 1.0.')).toBeVisible();
  });

  it('creates a new loan via AddLoanOffer form', async () => {
    const newLoan = {
      customer_id: '123',
      loan_amount: 6000,
      interest_rate: 6,
      term_months: 36,
      monthly_payment: 200,
      monthly_payments_projected: { '10': 0, '15': 0, '20': 0 },
    };

    vi.mocked(apiRequest)
      .mockResolvedValueOnce(mockCustomer)
      .mockResolvedValueOnce(mockLoans)
      .mockResolvedValueOnce(newLoan);

    const user = userEvent.setup();
    renderLoanOffers();

    await waitFor(() => {
      expect(screen.getByText('Add Loan Offer')).toBeInTheDocument();
    });

    const addButton = screen.getByRole('button', { name: 'Add Loan Offer' });
    await user.click(addButton);

    await waitFor(() => {
      expect(screen.getByLabelText(/loan amount/i)).toBeInTheDocument();
    });

    await user.clear(screen.getByLabelText(/loan amount/i));
    await user.type(screen.getByLabelText(/loan amount/i), '6000');
    await user.clear(screen.getByLabelText(/interest rate/i));
    await user.type(screen.getByLabelText(/interest rate/i), '6');
    await user.clear(screen.getByLabelText(/term months/i));
    await user.type(screen.getByLabelText(/term months/i), '36');

    const submitButton = screen.getByRole('button', { name: /add loan offer/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(apiRequest).toHaveBeenCalledWith(
        'loan-offers',
        expect.objectContaining({
          method: 'POST',
          body: expect.stringContaining('"customer_id":"123"'),
        })
      );
    });

    expect(toast.success).toHaveBeenCalledWith('Loan created successfully');
  });

  it('shows "No loans found" when there are no loans', async () => {
    vi.mocked(apiRequest)
      .mockResolvedValueOnce(mockCustomer)
      .mockResolvedValueOnce([]);

    renderLoanOffers();

    await waitFor(() => {
      expect(screen.getByText('No loans found')).toBeInTheDocument();
    });
  });
});