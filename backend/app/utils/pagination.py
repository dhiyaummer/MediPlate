import math


def paginate(page: int, page_size: int) -> tuple[int, int]:
    """
    Return (skip, limit) for a MongoDB query given 1-indexed page number.

    Usage::

        skip, limit = paginate(page=2, page_size=20)
        cursor = collection.find(query).skip(skip).limit(limit)
    """
    if page < 1:
        page = 1
    if page_size < 1:
        page_size = 10

    skip = (page - 1) * page_size
    return skip, page_size


def total_pages(total: int, page_size: int) -> int:
    """Calculate the total number of pages."""
    if page_size <= 0:
        return 0
    return math.ceil(total / page_size)
