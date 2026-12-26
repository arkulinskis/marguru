from anvil import *
from ._anvil_designer import NeighboursTemplate
from ... import book, mg, state


class Neighbours(NeighboursTemplate):
    """#neighbours: six public facts about you and three neighbours, filled in by the owner, and the one gap they show (MG.gap). Worksheet "neighbours"."""

    def __init__(self, args=(), **properties):
        super().__init__(**properties)
        b = book.open(args)
        self.missing.visible = b is None
        self.main_part.visible = b is not None
        if b is None:
            return
        self.b = state.loose(b)
        book.head(self, b)
        d = b.sheet("neighbours")
        self.us = dict(d.get("us") or {})
        them = list(d.get("them") or [])
        self.them = [dict(them[i]) if i < len(them) else {} for i in range(3)]
        names = list(d.get("names") or [])
        self.name_boxes = [self.name_1, self.name_2, self.name_3]
        self.promise_boxes = [self.promise_1, self.promise_2, self.promise_3]
        for i in range(3):
            self.name_boxes[i].text = names[i] if i < len(names) else ""
            self.promise_boxes[i].text = self.them[i].get("promise") or ""
            state.set_control_attr(self.name_boxes[i], "maxlength", 60)
            state.set_control_attr(self.promise_boxes[i], "maxlength", 160)
            state.set_control_attr(self.promise_boxes[i], "aria-label", "Neighbour %d: their main promise" % (i + 1))
            self.name_boxes[i].add_event_handler("lost_focus", self._names)
            self.promise_boxes[i].add_event_handler("lost_focus", self._names)
        self.first_button.visible = False
        self._rows()
        self._gap()

    def _short(self, i):
        return (self.name_boxes[i].text or "").strip() or "Neighbour %d" % (i + 1)

    def _rows(self):
        names = ["You"] + [self._short(i) for i in range(3)]
        self.rows_panel.items = [{"r": r, "names": names, "host": self, "vals": [self.us.get(r["id"], "")] + [t.get(r["id"], "") for t in self.them]}
                                 for r in mg.tool("nbRows")]

    def data(self):
        return {"names": [(x.text or "").strip() for x in self.name_boxes], "us": self.us, "them": self.them}

    def _names(self, **event_args):
        for i in range(3):
            text = (self.promise_boxes[i].text or "").strip()
            if text:
                self.them[i]["promise"] = text
            else:
                self.them[i].pop("promise", None)
        if self.data() != self.b.sheet("neighbours"):
            self.b.save("neighbours", self.data())
            self._rows()

    def changed(self, row, i, value):
        target = self.us if i == 0 else self.them[i - 1]
        if value:
            target[row] = value
        else:
            target.pop(row, None)
        self.b.save("neighbours", self.data())
        self._gap()

    def _gap(self):
        g = self.g = mg.tool("gap", data=self.data())
        n = self.dom_nodes
        if g["state"] == "empty":
            n["g_title"].textContent = "One gap shows up here"
            n["g_text"].textContent = "Answer a question for yourself and at least two neighbours."
            n["g_act"].textContent = ""
        elif g["state"] == "level":
            n["g_title"].textContent = "No gap yet"
            n["g_text"].textContent = "On what you've filled in, you're level. That's normal. Look at what each one promises instead: which promise is missing?"
            n["g_act"].textContent = ""
        else:
            n["g_title"].textContent = g["title"]
            n["g_text"].textContent = g["text"]
            n["g_act"].textContent = g["act"]
        self.first_button.visible = bool(g.get("prompt")) and self.b.kind != "example"
        self.copy_button.visible = g["filled"] > 0

    @handle("first_button", "click")
    def first_button_click(self, **event_args):
        prompts = [p["id"] for p in mg.build(self.b.profile)["prompts"]]
        pid = self.g["prompt"]
        if pid == "homepage" and pid not in prompts:
            pid = "onepage"
        book.put_first(pid)

    @handle("copy_button", "click")
    def copy_button_click(self, **event_args):
        ok = mg.copy(mg.tool("gapNotes", profile=self.b.profile, data=self.data()))
        state.toast("Copied, with your notes added to the competitor prompt." if ok else "Couldn't copy here. Please try again.", "ok" if ok else "error")
