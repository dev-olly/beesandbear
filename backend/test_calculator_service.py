import pytest

from .service import CalculationService

@pytest.mark.parametrize(
    "loan_amount, interest_rate, term_months",
    [
        (0, 5, 12),
        (-1000, 5, 12),
        (1000, -5, 12),
        (1000, 5, 0),
    ],
)
def test_invalid_inputs_error_raises(loan_amount, interest_rate, term_months):
    if loan_amount <= 0:
        with pytest.raises(ValueError, match="Loan amount must be greater than 0"):
            CalculationService(loan_amount, interest_rate)
    elif interest_rate < 0:
        with pytest.raises(ValueError, match="Interest rate must be greater than 0"):
            CalculationService(loan_amount, interest_rate)
    else:
        service = CalculationService(loan_amount, interest_rate)
        with pytest.raises(ValueError, match="Term months must be greater than 0"):
            service.calculate_monthly_payment(term_months)


def test_monthly_payment():
    service = CalculationService(loan_amount=100000, interest_rate=5.5)
    payment = service.calculate_monthly_payment(term_months=360)
    expected = 567.79 
    assert payment == expected

def test_calculate_yearly_monthly_payments():
    service = CalculationService(loan_amount=200000, interest_rate=4.5)
    projections = service.calculate_years([10, 15])
    expected = {
        10: 2072.77,
        15: 1529.99,
    }
    assert projections == expected

def test_zero_interest_rate_returns_even_monthly_payment():
    service = CalculationService(loan_amount=200000, interest_rate=0)
    payment = service.calculate_monthly_payment(term_months=360)
    expected = 555.56
    assert payment == expected