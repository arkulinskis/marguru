from anvil import *
import anvil.server

from ._anvil_designer import HomeTemplate
from ... import book, mg, router, state


class Home(HomeTemplate):
    """#home ("Desk"): the signed-in start page. Your plans with progress and the next prompt, a Guru tip, the latest
    wins. A plan made before signing in (mg store 'guestPlan') is moved into the account here, once, with its monthly
    numbers (mg store 'scores.local')."""

    def __init__(self, args=(), **properties):
        super().__init__(**properties)
        state.heading(self.hello, 1)
        me = state.me() or {}
        self.hello.text = "Hello, " + ((me.get("name") or "there").split(" ")[0])
        self._import_guest()
        d = anvil.server.call("get_desk")
        plans = d["plans"]
        self.plans_part.visible = bool(plans)
        self.empty_part.visible = not plans
        self.new_link.visible = bool(plans)
        self.plans_panel.items = plans
        self.plans = state.loose(plans)
        now = state.loose(book.latest(plans))
        self.one_part.visible = now is not None
        self.pick_part.visible = len(plans) > 1
        self.plan_dd.items = [(p["name"], p["id"]) for p in plans]
        if now is not None:
            self.plan_dd.selected_value = now["id"]
            self._one(now)
        tip = mg.tip_of_day()
        self.tip_text.text = tip[0]
        self.tip_source.text = "Source: " + tip[1]
        self.wins_panel.items = d["wins"]
        self.no_wins.visible = not d["wins"]

    def _one(self, plan):
        b = self.b = book.from_plan(plan)
        self.one_thing.show(b, on_stage=self._stage, on_change=self._changed)

    def _stage(self, stage_id):
        """An object on the bench opens that stage of the playbook."""
        mg.store_set("stage." + self.b.id, stage_id)
        mg.store_set("view." + self.b.id, "stage")
        router.go("plan", self.b.id)

    def _changed(self):
        for p in self.plans:
            if p["id"] == self.b.id:
                p["progress"] = self.b.progress
                p["sheets"] = self.b.sheets
        self.plans_panel.items = self.plans

    @handle("plan_dd", "change")
    def plan_dd_change(self, **event_args):
        for p in self.plans:
            if p["id"] == self.plan_dd.selected_value:
                mg.store_set(book.LAST_KEY, p["id"])
                self._one(p)

    def _import_guest(self):
        g = mg.store_get("guestPlan") or {}
        if not g.get("profile"):
            return
        r = state.call("save_plan", g["profile"], None, g.get("progress"))
        if r:
            mg.store_set("guestPlan", None)
            self._import_scores(r["plan"]["id"])
            self._import_sheets(r["plan"]["id"])
            mg.store_set(book.LAST_KEY, r["plan"]["id"])
            state.toast('Saved "%s" to your account.' % r["plan"]["name"], "ok")

    def _import_sheets(self, plan_id):
        """Shot list, Google profile, neighbours ... filled in before signing up."""
        sheets = mg.store_get(book.SHEETS_KEY) or {}
        kept = [state.call("save_sheet", plan_id, k, v) for k, v in sheets.items()] if isinstance(sheets, dict) else []
        if all(r is not None for r in kept):
            mg.store_set(book.SHEETS_KEY, None)

    def _import_scores(self, plan_id):
        """Monthly numbers kept in this browser (#numbers/local) follow the guest plan into the account."""
        scores = mg.store_get("scores.local") or {}
        if not isinstance(scores, dict) or not scores:
            return
        for month in sorted(scores.keys())[-36:]:
            s = scores[month] or {}
            state.call_quiet("save_score", plan_id, month, s.get("numbers") or {}, s.get("note") or "")
        mg.store_set("scores.local", None)
