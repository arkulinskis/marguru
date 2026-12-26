from anvil import *

from ._anvil_designer import AuditOptionTemplate


class AuditOption(AuditOptionTemplate):
    """One answer in the audit. item = {id, label, on}; a click raises x-pick on the panel."""

    def __init__(self, **properties):
        super().__init__(**properties)
        self.dom_nodes["btn"].textContent = self.item["label"]
        self.dom_nodes["btn"].classList.toggle("on", bool(self.item.get("on")))

    def btn_click(self, event):
        self.parent.raise_event("x-pick", value=self.item["id"])
