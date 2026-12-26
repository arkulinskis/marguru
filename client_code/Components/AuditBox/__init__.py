from anvil import *

from ._anvil_designer import AuditBoxTemplate
from ... import book, mg, router, state

# the eight stages on a bench nobody has worked at yet: the number of sheets is what the example bakery gets
CAPTIONS = {"": "Eight jobs an agency does. Your answers decide which one you pick up first."}


class AuditBox(AuditBoxTemplate):
    """The five-minute audit: six questions, one at a time, and one finding by stated rules (MG.audit, mg-plus.js). The
    workbench next to it lifts the job the answers point to. Used on the landing page and on #audit. Nothing is sent;
    "Make this my first thing" puts it first in the plan you have, or keeps it for #build."""

    def __init__(self, **properties):
        super().__init__(**properties)
        self.qs = mg.tool("auditQ")
        saved = mg.store_get(book.AUDIT_KEY) or {}
        self.answers: dict = dict(saved.get("answers") or {})
        self.i = len([q for q in self.qs if self.answers.get(q["id"])])
        ex = mg.example()
        self.sizes = [{"id": s["id"], "done": 0, "total": len(s["prompts"])} for s in mg.build(ex)["stages"]]
        self.options_panel.add_event_handler("x-pick", self._pick)
        self.draw()

    @handle("", "show")
    def form_show(self, **event_args):
        self._bench()

    def _pick(self, value, **event_args):
        if self.i >= len(self.qs):
            return  # a second tap on the last answer, after the result is up
        self.answers[self.qs[self.i]["id"]] = value
        if value == "online" and self.qs[self.i]["id"] == "reach":
            self.answers["profile"] = "skip"  # an online shop has no local profile: don't ask
        self.i += 1
        while self.i < len(self.qs) and self.qs[self.i]["id"] == "profile" and self.answers.get("reach") == "online":
            self.i += 1
        self._keep()
        self.draw(focus=True)

    def _keep(self):
        mg.store_set(book.AUDIT_KEY, {"answers": self.answers})

    def back_click(self, event):
        self.i = max(0, self.i - 1)
        if self.qs[self.i]["id"] == "profile" and self.answers.get("reach") == "online":
            self.i -= 1
        for q in self.qs[self.i:]:
            self.answers.pop(q["id"], None)
        self._keep()
        self.draw(focus=True)

    def again_click(self, event):
        self.i, self.answers = 0, {}
        self._keep()
        self.draw(focus=True)

    def draw(self, focus=False):
        n = state.loose(self.dom_nodes)
        r = self.r = mg.tool("audit", answers=self.answers)
        asking = self.i < len(self.qs)
        n["ask"].style.display = "" if asking else "none"
        n["result"].style.display = "none" if asking else ""
        hit = r.get("find") or r.get("fine") or {}
        if asking:
            q = self.qs[self.i]
            n["count"].textContent = "Question %d of %d" % (self.i + 1, len(self.qs))
            n["q"].textContent = q["q"]
            self.options_panel.items = [{"id": o[0], "label": o[1]} for o in q["opts"] if not (o[0] == "skip" and self.answers.get("reach") != "online")]
            n["back"].style.display = "" if self.i else "none"
        else:
            n["r_title"].textContent = hit.get("title", "")
            n["r_why"].textContent = hit.get("why", "")
            n["r_rule"].textContent = hit.get("rule", "") + (" %s less urgent." % state.plural(r["others"], "other answer is", "other answers are") if r["others"] else "")
            n["r_do"].style.display = "" if r.get("find") else "none"
            if r.get("find"):
                n["r_step"].textContent = r["find"]["steps"][0]
            n["r_ok"].textContent = ""
            for t in r["ok"]:
                li = n["r_ok"].ownerDocument.createElement("li")
                li.textContent = t
                n["r_ok"].appendChild(li)
            n["r_ok_box"].style.display = "" if r["ok"] else "none"
        self.lift = hit.get("stage", "") if self.i else ""
        title = mg.stage_title(self.lift) if self.lift else ""
        n["cap"].textContent = ("Pointing to: %s%s" % (title, "" if not asking else ", so far")) if title else CAPTIONS[""]
        self._bench()
        if focus:
            n["q" if asking else "r_title"].focus({"preventScroll": True})

    def _bench(self):
        mg.bench(self.dom_nodes["bench"], {"stages": self.sizes, "lift": self.lift}, self._about)

    def _about(self, stage_id):
        """A click on an object: what this job is (the field guide has the same eight, as text)."""
        for s in mg.DATA["STAGES"]:
            if s["id"] == str(stage_id):
                self.dom_nodes["cap"].textContent = "%s: %s" % (s["title"], s["agency"].split(". ")[0].rstrip(".") + ".")

    @handle("first_button", "click")
    def first_button_click(self, **event_args):
        pid = self.r["find"]["prompt"]
        if not book.put_first(pid):
            mg.store_set(book.AUDIT_KEY, {"answers": self.answers, "first": pid})
            router.go("build", "audit")
