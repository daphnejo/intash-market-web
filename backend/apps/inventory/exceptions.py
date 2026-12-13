class InsufficientStockError(Exception):
    """Raised when a reservation or fulfillment would exceed what's
    actually available/reserved on a Stock row."""
