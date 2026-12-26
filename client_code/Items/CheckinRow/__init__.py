from anvil import *

from ._anvil_designer import CheckinRowTemplate
from ... import book

WORDS = {"stop": "Stop", "keep": "Keep", "watch": "Watch", "wait": "Too early", "ask": "Ask first", "compare": "Can't say yet"}


class CheckinRow(CheckinRowTemplate):
    """#numbers: the verdict on one paid channel. item = a row of MG.checkin."""

    def __init__(self, **properties):
        super().__init__(**properties)
        n, i = self.dom_nodes, self.item
        n["v"].textContent = WORDS[i["verdict"]]
        n["v"].classList.add(i["verdict"])
        n["label"].textContent = i["label"]
        n["sum"].textContent = "%s, %d %s" % (i["spend"], i["leads"], "enquiry" if i["leads"] == 1 else "enquiries")
        n["why"].textContent = i["why"]
        offer = i.get("next") if not i.get("example") else None
        n["next"].style.display = "" if offer else "none"
        n["next_t"].textContent = "(%s)" % offer["title"] if offer else ""

    def next_click(self, event):
        """The prompt that answers this verdict becomes the week's one task."""
        book.put_first(self.item["next"]["id"])
