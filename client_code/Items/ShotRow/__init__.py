from anvil import *

from ._anvil_designer import ShotRowTemplate
from anvil.js import window


class ShotRow(ShotRowTemplate):
    """Shot list: one photo to take. item = {s: a shot from MG.shots, done, host}."""

    def __init__(self, **properties):
        super().__init__(**properties)
        n, s = self.dom_nodes, self.item["s"]
        n["sketch"].innerHTML = window.MG.shotSketch(s["kind"])  # our own drawing, no user text
        n["what"].textContent = "%d. %s" % (s["n"], s["what"])
        n["how"].textContent = s["how"]
        n["use"].textContent = "For: " + s["use"]
        n["box"].checked = bool(self.item["done"])
        n["row"].classList.toggle("on", bool(self.item["done"]))

    def box_change(self, event):
        on = bool(self.dom_nodes["box"].checked)
        self.dom_nodes["row"].classList.toggle("on", on)
        self.item["host"].tick(self.item["s"]["id"], on)
