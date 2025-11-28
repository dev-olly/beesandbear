import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Home from './home';
import { apiRequest } from '~/lib/utils';
import { toast } from 'sonner';
import { MemoryRouter } from 'react-router';

vi.mock('~/lib/utils', async (importOriginal) => {
    const actual = await importOriginal<typeof import('~/lib/utils')>()
    return {
        ...actual,
        cn: vi.fn((...classes: Array<string | undefined | null | false>): string =>
            classes.filter(Boolean).join(' ') as string
        ),
        apiRequest: vi.fn(),
    }
});

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const renderHome = () => {
  return render(
  <MemoryRouter>
    <Home />
  </MemoryRouter>);
}

describe('Home', () => {
  const mockCustomers = [
    {
      id: '1',
      first_name: 'Olly',
      last_name: 'Emmanuel',
      email: 'olly@gmail.com',
    },
    {
      id: '2',
      first_name: 'Precious',
      last_name: 'Kodi',
      email: 'kodi@gmail.com',
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the welcome message and description', () => {
    vi.mocked(apiRequest).mockResolvedValue([]);
    
    renderHome();
    
    expect(screen.getByText('Welcome!')).toBeInTheDocument();
    expect(screen.getByText('This is a list of your recent customers.')).toBeInTheDocument();
  });

  it('fetches and displays customers on page load', async () => {
    vi.mocked(apiRequest).mockResolvedValue(mockCustomers);

    renderHome();

    await waitFor(() => {
      expect(apiRequest).toHaveBeenCalledWith('customers', { method: 'GET' });
    });

    expect(screen.getByTestId('customer-table')).toBeInTheDocument();
    expect(screen.getByText('Olly')).toBeVisible();
    expect(screen.getByText('Precious')).toBeVisible();

    expect(toast.success).toHaveBeenCalledWith('Customers fetched successfully');
  });

  it('displays "No customers found" when customers array is empty', async () => {
    vi.mocked(apiRequest).mockResolvedValue([]);

    renderHome();

    await waitFor(() => {
      expect(screen.getByText('No customers found')).toBeInTheDocument();
    });
  });

  it('creates a new customer and adds it to the list', async () => {
        const newCustomer = {
            first_name: 'Bees',
            last_name: 'Bears',
            email: 'beesandbears@gmail.com',
        };

        vi.mocked(apiRequest)
            .mockResolvedValueOnce(mockCustomers)
            .mockResolvedValueOnce(newCustomer);

        const user = userEvent.setup();
        renderHome();

        // Wait for initial load
        await waitFor(() => {
            expect(screen.getByTestId('customer-table')).toBeInTheDocument();
        });

        // Open the dialog
        const addButton = screen.getByRole('button', { name: 'Add Customer' });
        await user.click(addButton);

        expect(screen.getByTestId('add-customer-dialog')).toBeInTheDocument();
        expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();

        // Fill in the form
        const firstNameInput = screen.getByLabelText(/first name/i);
        const lastNameInput = screen.getByLabelText(/last name/i);
        const emailInput = screen.getByLabelText(/email/i);

        await user.clear(firstNameInput);
        await user.type(firstNameInput, newCustomer.first_name);
        await user.clear(lastNameInput);
        await user.type(lastNameInput, newCustomer.last_name);
        await user.clear(emailInput);
        await user.type(emailInput, newCustomer.email);

        const submitButton = screen.getByRole('button', { name: /add customer/i });
        await user.click(submitButton);

        await waitFor(() => {
            expect(apiRequest).toHaveBeenCalledTimes(2);
            expect(apiRequest).toHaveBeenLastCalledWith(
            'customers',
            expect.objectContaining({
                method: 'POST',
                body: expect.stringContaining(newCustomer.email),
            })
            );
        });

        expect(toast.success).toHaveBeenCalledWith('Customer created successfully');
    });

  it('handles fetch customers error', async () => {
    const error = new Error('Network error');
    vi.mocked(apiRequest).mockRejectedValue(error);

    renderHome()

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Failed to fetch customers');
    });
  });


  it('renders AddCustomer component', () => {
    vi.mocked(apiRequest).mockResolvedValue([]);

    renderHome();

    expect(screen.getByText('Add Customer')).toBeInTheDocument();
  });
});