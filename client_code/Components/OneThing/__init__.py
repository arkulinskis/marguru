from anvil import *

from ._anvil_designer import OneThingTemplate
from ... import mg, router, state


class OneThing(OneThingTemplate):
    """This week's one thing: a single 30-minute task out of the 12-week plan (MG.oneThing, mg-plus.js), with the 3D
    workbench: eight stages, sheets = prompts, the lifted one is this week's. Used on #plan and on the Desk.
    show(book, on_stage, on_card, on_change): the page's own answers to a stage, "See the whole prompt" and a tick."""

    def __init__(self, **properties):
        super().__init__(**properties)
        self.b = state.loose(None)
        self.more = False
        self.on_stage = state.loose(None)
        self.on_card = state.loose(None)
        self.on_change = state.loose(None)

    def show(self, b, on_stage=None, on_card=None, on_change=None):
        self.b, self.on_stage, self.on_card, self.on_change = b, on_stage, on_card, on_change
        self.draw()

    @handle("", "show")
    def form_show(self, **event_args):
        if self.b is not None:
            self._bench()

    def draw(self):
        o = self.o = self.b.one()
        n = self.dom_nodes
        todo = o["state"] == "todo" or (o["state"] == "done" and self.more and o["id"])
        n["task"].style.display = "" if todo else "none"
        n["rest"].style.display = "none" if todo else ""
        if todo:
            n["head"].textContent = "This week's one thing" if not self.more else "One more, then stop"
            n["title"].textContent = o["title"]
            n["why"].textContent = o["why"]
            for node, text in ((n["d0"], o["steps"][0]), (n["d1"], o["steps"][1]), (n["d2"], o["steps"][2])):
                node.textContent = text
            n["finish"].textContent = o["finish"]
            n["card_link"].setAttribute("href", router.href("plan", self.b.key))
        elif o["state"] == "done":
            n["head"].textContent = "That's it for this week"
            n["rest_t"].textContent = "You did: %s. The next one waits until Monday%s" % (o["did"], (", and it's " + o["title"] + ".") if o["title"] else ".")
        elif o["state"] == "all":
            n["head"].textContent = "Every prompt is done"
            n["rest_t"].textContent = "Come back when the monthly report is due, or start again in 90 days with new numbers."
        else:
            n["head"].textContent = "Nothing left for this week"
            n["rest_t"].textContent = "You set everything aside. The tasks come back on Monday."
        self.more_button.visible = o["state"] == "done" and bool(o["id"])
        nodes = state.loose(n)
        for i, s in enumerate(o["stages"]):
            node = nodes["s%d" % i]
            node.textContent = "%s %d/%d" % (s["title"], s["done"], s["total"])
            node.setAttribute("aria-label", "%s, %d of %d done" % (s["title"], s["done"], s["total"]))
            node.classList.toggle("up", bool(todo) and s["id"] == o["stage"])
            node.classList.toggle("full", s["total"] > 0 and s["done"] == s["total"])
            node.disabled = s["total"] == 0
        self.lift = o["stage"] if todo else ""
        self._bench()

    def _bench(self):
        mg.bench(self.dom_nodes["bench"], {"stages": self.o["stages"], "lift": self.lift}, self._stage)

    def _stage(self, stage_id):
        if self.on_stage is not None:
            self.on_stage(str(stage_id))

    def stage_click(self, event):
        self._stage(self.o["stages"][int(event.currentTarget.getAttribute("data-i"))]["id"])

    def card_click(self, event):
        if self.on_card is not None:
            event.preventDefault()
            self.on_card(self.o["id"])

    @handle("copy_button", "click")
    def copy_button_click(self, **event_args):
        ok = mg.copy(self.o["text"])
        state.toast("Copied. Paste it into ChatGPT, Claude or any AI chat." if ok else "Couldn't copy here. Open the whole prompt and copy it by hand.", "ok" if ok else "error")
        if ok and self.b.kind != "example":
            state.call_quiet("track_copy", self.o["id"])

    def _changed(self):
        self.draw()
        if self.on_change is not None:
            self.on_change()

    @handle("done_button", "click")
    def done_button_click(self, **event_args):
        if self.b.persist(self.o["id"], "done", True):
            mg.confetti(self.dom_nodes["head"])
            self.more = False
            self._changed()

    @handle("skip_button", "click")
    def skip_button_click(self, **event_args):
        week = self.b.sheet("week")
        skip = dict(week.get("skip") or {})
        skip[self.o["id"]] = self.o["monday"]
        week["skip"] = {k: v for k, v in skip.items() if v == self.o["monday"]}
        if week.get("first") == self.o["id"]:
            week.pop("first")
        if self.b.save("week", week):
            state.toast("Set aside until Monday.")
            self._changed()
            self.dom_nodes["title"].focus()

    @handle("more_button", "click")
    def more_button_click(self, **event_args):
        self.more = True
        self.draw()
