from anvil import *
from anvil.js import window

from ._anvil_designer import ShotsTemplate
from ... import book, mg, state


class Shots(ShotsTemplate):
    """#shots: ten phone photos for this type of business (MG.SHOTS), with a sketch of the framing. Ticks: worksheet "shots"."""

    def __init__(self, args=(), **properties):
        super().__init__(**properties)
        b = book.open(args)
        self.missing.visible = b is None
        self.main_part.visible = b is not None
        if b is None:
            return
        self.b = state.loose(b)
        book.head(self, b)
        self.done = list(b.sheet("shots").get("done") or [])
        self.list = mg.tool("shots", profile=b.profile)
        self.shots_panel.items = [{"s": s, "done": s["id"] in self.done, "host": self} for s in self.list["shots"]]
        self._count()

    def _count(self):
        ids = [s["id"] for s in self.list["shots"]]
        n = len([d for d in self.done if d in ids])
        self.done_label.text = "All ten taken. Put three of them on your Google profile today." if n == len(ids) else "%d of %d taken" % (n, len(ids))

    def tick(self, shot_id, on):
        self.done = [d for d in self.done if d != shot_id] + ([shot_id] if on else [])
        self.b.save("shots", {"done": self.done})
        self._count()

    @handle("print_button", "click")
    def print_button_click(self, **event_args):
        window.print()
