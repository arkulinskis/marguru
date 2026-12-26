from anvil import *
from ._anvil_designer import ListingTemplate
from ... import book, mg, state


class Listing(ListingTemplate):
    """#listing: the Google Business Profile walkthrough (MG.LISTING, limits from Google's help pages). Values and ticks: worksheet "listing"."""

    def __init__(self, args=(), **properties):
        super().__init__(**properties)
        b = book.open(args)
        self.missing.visible = b is None
        self.main_part.visible = b is not None
        if b is None:
            return
        self.b = state.loose(b)
        book.head(self, b)
        saved = b.sheet("listing")
        self.val, self.done = dict(saved.get("val") or {}), dict(saved.get("done") or {})
        r = mg.tool("listing", profile=b.profile, saved=saved)
        self.total = r["total"]
        self.ids = [f["id"] for f in r["fields"]]
        self.online_note.visible = bool(r["online"])
        first = next((f["id"] for f in r["fields"] if not f["done"]), "")
        self.fields_panel.items = [{"f": f, "host": self, "open": f["id"] == first} for f in r["fields"]]
        self.checked_label.text = "Limits and rules read on Google's own pages on %s. Google reviews edits before they show." % r["checked"]
        self._bar()

    def _bar(self):
        n = len([i for i in self.ids if self.done.get(i)])
        self.done_label.text = "%d of %d fields checked" % (n, self.total)
        self.dom_nodes["bar"].style.transform = "scaleX(%.3f)" % (float(n) / max(1, self.total))

    def keep(self, field, value, done):
        if value is not None:
            if value:
                self.val[field] = value
            else:
                self.val.pop(field, None)
        if done is not None:
            if done:
                self.done[field] = True
            else:
                self.done.pop(field, None)
        self.b.save("listing", {"val": self.val, "done": self.done})
        self._bar()
