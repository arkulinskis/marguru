from anvil import *

from ._anvil_designer import ToolRowTemplate


class ToolRow(ToolRowTemplate):
    """Toolbox: one tool. item = {href, icon, name, line, state}."""

    def __init__(self, **properties):
        super().__init__(**properties)
        n, i = self.dom_nodes, self.item
        n["link"].setAttribute("href", i["href"])
        n["icon"].classList.add("ic-" + i["icon"])
        n["name"].textContent = i["name"]
        n["line"].textContent = i["line"]
        n["state"].textContent = i.get("state") or ""
