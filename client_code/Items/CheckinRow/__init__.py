from anvil import *

from ._anvil_designer import CheckinRowTemplate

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
