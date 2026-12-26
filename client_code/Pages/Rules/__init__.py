from anvil import *
from ._anvil_designer import RulesTemplate
from ... import book, mg, state


class Rules(RulesTemplate):
    """#rules: only the rules for this place and this business (MG.RULES, each with its primary source)."""

    def __init__(self, args=(), **properties):
        super().__init__(**properties)
        b = book.open(args)
        self.missing.visible = b is None
        self.main_part.visible = b is not None
        if b is None:
            return
        self.b = state.loose(b)
        book.head(self, b)
        self.place_panel.add_event_handler("x-pick", self._place)
        self.draw()

    def draw(self):
        r = mg.tool("rules", profile=self.b.profile)
        self.place_panel.items = [{"group": "place", "value": o[0], "label": o[1], "checked": o[0] == r["place"]} for o in mg.DATA["PLACES"]]
        if not r["place"]:
            self.place_note.text = "Pick one to see the rules for that place. Below are the ones that count everywhere."
        elif r["guessed"]:
            self.place_note.text = "We read this from \"%s\". Change it if it's wrong." % (self.b.profile.get("where") or "")
        elif r["place"] == "other":
            self.place_note.text = "We only have rules for Canada and the United States. Below are the platform rules that count everywhere; check your own country's laws."
        else:
            self.place_note.text = "If you also sell elsewhere, look at that place too."
        self.rules_panel.items = r["rules"]
        self.checked_label.text = "Every source was opened on %s. Rules that don't fit your business are left out." % r["checked"]

    def _place(self, group, value, **event_args):
        if self.b.set_profile(place=value):
            key = state.focus_key()
            self.draw()
            state.refocus(self.place_panel, key)
