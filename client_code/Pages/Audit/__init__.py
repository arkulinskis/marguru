from ._anvil_designer import AuditTemplate


class Audit(AuditTemplate):
    """#audit: the five-minute audit on a page of its own (Components/AuditBox does the work)."""

    def __init__(self, args=(), **properties):
        super().__init__(**properties)
