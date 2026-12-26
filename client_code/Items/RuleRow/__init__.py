from anvil import *

from ._anvil_designer import RuleRowTemplate


class RuleRow(RuleRowTemplate):
    """Rules reminder: one rule. item = {topic, where, title, say, act, src, url} from MG.rulesFor."""

    def __init__(self, **properties):
        super().__init__(**properties)
        n, i = self.dom_nodes, self.item
        for node, key in ((n["topic"], "topic"), (n["place"], "where"), (n["title"], "title"), (n["say"], "say"), (n["act"], "act"), (n["src"], "src")):
            node.textContent = i[key]
        n["src"].setAttribute("href", i["url"])
