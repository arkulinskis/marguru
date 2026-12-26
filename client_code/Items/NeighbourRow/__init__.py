from anvil import *

from ._anvil_designer import NeighbourRowTemplate

from ... import state


class NeighbourRow(NeighbourRowTemplate):
    """Neighbour comparison: one question for you and three neighbours. item = {r: a row of MG.NB_ROWS, vals: [us, a, b, c], names, host}. A click goes ? > Yes > No."""

    def __init__(self, **properties):
        super().__init__(**properties)
        self.vals = list(self.item["vals"])
        self.dom_nodes["q"].textContent = self.item["r"]["q"]
        self.dom_nodes["look"].textContent = "Look at: " + self.item["r"]["look"]
        self.dom_nodes["row"].setAttribute("aria-label", self.item["r"]["q"])
        self.draw()

    def draw(self):
        n = state.loose(self.dom_nodes)
        for i, node in enumerate((n["b0"], n["b1"], n["b2"], n["b3"])):
            v = self.vals[i]
            node.innerHTML = '<span class="mgp-nr-who"></span><b></b>'
            node.firstChild.textContent = self.item["names"][i]
            node.lastChild.textContent = {"y": "Yes", "n": "No"}.get(v, "?")
            node.className = "mgp-nr-b " + ({"y": "yes", "n": "no"}.get(v, "ask")) + (" us" if i == 0 else "")
            node.setAttribute("aria-label", "%s: %s. Press to change." % (self.item["names"][i], {"y": "yes", "n": "no"}.get(v, "not filled in")))

    def cell_click(self, event):
        i = int(event.currentTarget.getAttribute("data-i"))
        self.vals[i] = {"": "y", "y": "n", "n": ""}[self.vals[i]]
        self.draw()
        self.item["host"].changed(self.item["r"]["id"], i, self.vals[i])
