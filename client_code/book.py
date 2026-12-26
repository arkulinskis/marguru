"""One place that knows which plan a tool page works on, and where its worksheets are kept (2026-12-26).

    b = book.open(args)        args[0] = plan id, "local", "example" or nothing (the plan you used last). None = not found
    b = book.from_plan(p)      a plan that came with get_desk
    b.kind                     "server" (saved plan), "local" (this browser), "example" (kept for this visit only)
    b.key                      the part of an address that means this plan: router.href("shots", b.key)
    b.profile / b.progress     as on #plan
    b.sheet("shots")           a worksheet as a dict ({} when empty): week, shots, listing, neighbours, money, pack
    b.save("shots", data)      keeps it: Worksheets.save_sheet, localStorage "sheets.local", or nowhere for the example.
                               Returns True when it's kept (or an example); a problem shows a toast and returns False
    book.put_first(prompt_id)  the audit's answer becomes this week's one thing
"""
import datetime

import anvil.server

from . import mg, router, state

SHEETS_KEY = "sheets.local"     # localStorage marguru.sheets.local: {kind: data}
AUDIT_KEY = "audit"             # localStorage marguru.audit: {answers, first}, until a plan takes it over
LAST_KEY = "lastPlan"
EXAMPLE_PROGRESS = {"done": {"brief": "1", "customer": "1"}, "star": ["gbp"], "notes": {}}
EXAMPLE_SHEETS = {
    "listing": {"val": {"name": "Crumb & Co. Best Bakery Verdun"}, "done": {"hours": True, "phone": True}},
    "neighbours": {"names": ["Chain café", "Supermarket bakery", "Bakery on the corner"], "us": {"price": "y", "reply": "n", "late": "n", "recent": "y"},
                   "them": [{"price": "n", "reply": "n", "late": "y", "recent": "y", "promise": "Coffee in a minute"},
                            {"price": "y", "reply": "n", "late": "y", "recent": "n"}, {"price": "n", "reply": "n", "late": "n", "recent": "y"}]},
    "money": {"margin": 60},
}
_mem: dict = {}  # the example's worksheets, for this visit


def clean_progress(pr):
    pr = pr if isinstance(pr, dict) else {}
    return {"done": dict(pr.get("done") or {}), "star": list(pr.get("star") or []), "notes": dict(pr.get("notes") or {})}


class Book:
    def __init__(self, kind, plan_id, profile, progress, start, sheets):
        self.kind = kind
        self.id = plan_id
        self.key = plan_id if kind == "server" else kind
        self.profile = profile
        self.progress = clean_progress(progress)
        self.start = start or ""
        self.sheets = sheets if isinstance(sheets, dict) else {}
        self.name = profile.get("name") or "Your business"

    def sheet(self, kind):
        d = self.sheets.get(kind)
        return dict(d) if isinstance(d, dict) else {}

    def save(self, kind, data):
        old = self.sheets.get(kind)
        self.sheets[kind] = data
        if self.kind == "server":
            r = state.call("save_sheet", self.id, kind, data)
            if r is None:
                self.sheets[kind] = old or {}
                return False
        elif self.kind == "local":
            mg.store_set(SHEETS_KEY, self.sheets)
        return True

    def persist(self, pid, field, value):
        """A tick, star or note on a prompt: the same rules everywhere a prompt can be ticked."""
        pr = self.progress
        if field == "done":
            if value:
                pr["done"][pid] = mg.now_iso()
            else:
                pr["done"].pop(pid, None)
        elif field == "star":
            pr["star"] = [s for s in pr["star"] if s != pid] + ([pid] if value else [])
        elif field == "note":
            if value:
                pr["notes"][pid] = value
            else:
                pr["notes"].pop(pid, None)
        if self.kind == "local":
            g = mg.store_get("guestPlan") or {}
            g["progress"] = pr
            mg.store_set("guestPlan", g)
        elif self.kind == "server":
            return state.call("set_step", self.id, pid, field, value) is not None
        return True

    def set_profile(self, **changes):
        """Change a few answers (place, lang) without opening the form."""
        p = dict(self.profile)
        p.update(changes)
        if self.kind == "server":
            r = state.call("save_plan", p, self.id)
            if r is None:
                return False
            p = r["plan"]["profile"]
        elif self.kind == "local":
            g = mg.store_get("guestPlan") or {}
            g["profile"] = p
            mg.store_set("guestPlan", g)
        self.profile = p
        return True

    def one(self):
        return mg.tool("one", profile=self.profile, progress=self.progress, start=self.start, week=self.sheet("week"))


def example():
    start = (datetime.datetime.utcnow() - datetime.timedelta(days=7)).isoformat()[:19] + "Z"  # so "This week" is week 2
    if "sheets" not in _mem:
        _mem["sheets"] = {k: v for k, v in EXAMPLE_SHEETS.items()}
    return Book("example", None, mg.example(), EXAMPLE_PROGRESS, start, _mem["sheets"])


def has_local():
    return bool((mg.store_get("guestPlan") or {}).get("profile"))


def local():
    g = mg.store_get("guestPlan") or {}
    return Book("local", None, g.get("profile") or mg.blank(), g.get("progress"), g.get("created") or g.get("updated"), mg.store_get(SHEETS_KEY))


def from_plan(p, sheets=None):
    return Book("server", p["id"], p["profile"], p.get("progress"), p.get("created"), p.get("sheets") if sheets is None else sheets)


def server(plan_id):
    r = anvil.server.call("get_plan", plan_id)
    if not isinstance(r, dict) or not r.get("ok"):
        return None
    s = anvil.server.call("list_sheets", plan_id)
    mg.store_set(LAST_KEY, plan_id)
    return from_plan(r["plan"], (s or {}).get("sheets") or {})


def latest(plans):
    """The plan used last on this device, else the newest."""
    last = mg.store_get(LAST_KEY)
    for p in plans:
        if p["id"] == last:
            return p
    return plans[0] if plans else None


def open(args=(), i=0):
    args = list(args)
    arg = args[i] if len(args) > i else ""
    if arg == "example":
        return example()
    if arg == "local":
        return local() if has_local() else example()
    if arg:
        return server(arg)
    if state.me():
        p = latest(anvil.server.call("list_plans")["plans"])
        return server(p["id"]) if p else example()
    return local() if has_local() else example()


def put_first(prompt_id):
    """True when it's in a plan now; False when there's no plan yet (then #build picks it up)."""
    b = open()
    if b is None or b.kind == "example":
        return False
    if not any(p["id"] == prompt_id for p in mg.build(b.profile)["prompts"]):
        state.toast("Your plan doesn't have that step yet. Check \"What you have\" in your details.", "error")
        router.go("build", b.key)
        return True
    week = b.sheet("week")
    week["first"] = prompt_id
    week["skip"] = {k: v for k, v in (week.get("skip") or {}).items() if k != prompt_id}
    if b.save("week", week):
        state.toast("It's this week's one thing now.", "ok")
        router.go("plan", b.key)
    return True


def head(form, b):
    """The top of every tool page: whose plan it is, the way back, and the example / browser-only notes."""
    form.plan_label.text = ("Example: %s, a made-up bakery" % b.name) if b.kind == "example" else b.name
    state.set_attr(form.back_link, "href", router.href("tools", b.key))
    form.example_note.visible = b.kind == "example"
    form.local_note.visible = b.kind == "local"
