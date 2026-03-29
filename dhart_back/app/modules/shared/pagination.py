def paginate_query(query, page=1, per_page=20, max_per_page=100):
    """Helper para paginar queries de SQLAlchemy."""
    per_page = min(per_page, max_per_page)
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    return {
        'items': pagination.items,
        'total': pagination.total,
        'page': pagination.page,
        'pages': pagination.pages,
    }
