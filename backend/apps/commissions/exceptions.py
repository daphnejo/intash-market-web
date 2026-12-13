class CommissionRuleNotFoundError(Exception):
    """Raised when no CommissionRule applies to a (seller, category) pair
    — including no global default being configured at all."""
