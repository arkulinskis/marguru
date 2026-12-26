from anvil import *

from ._anvil_designer import FindingTemplate


class Finding(FindingTemplate):
    """Check a draft: one thing found. item = a finding from MG.checkDraft."""

    def __init__(self, **properties):
        super().__init__(**properties)
        n, i = self.dom_nodes, self.item
        n["row"].classList.add(i["level"])
        n["title"].textContent = i["title"]
        n["words"].textContent = i["words"]
        n["words"].style.display = "" if i["words"] else "none"
        n["why"].textContent = i["why"]
        n["how"].textContent = i["how"]
