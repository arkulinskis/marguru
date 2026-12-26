"""Worksheets (2026-12-26): the small notes the tools keep next to a plan. One row per plan and kind:
    worksheets: plan -> plans, owner -> users, kind str, data {} , updated dt
Kinds and what they may hold (clean_sheet drops everything else):
    week        {first: prompt id picked by the audit, skip: {prompt id: "YYYY-MM-DD" Monday it was set aside}}
    shots       {done: [shot id]}
    listing     {val: {field: text}, done: {field: true}}
    neighbours  {names: [3], us: {row: "y"|"n"}, them: [{row: "y"|"n", promise, rating, count} x3]}
    money       {margin: 0-100, times: purchases a year}
    pack        {done: ["packprompt"]}
Only the plan's owner (or an admin) can read or change them (Plans._own). Guests keep theirs in the browser
(client_code/book.py). Deleted together with the plan.
"""
import re

import anvil.server
from anvil.tables import app_tables
import anvil.tables as tables

from . import common as C
from .Plans import PROMPT_ID, _own

KINDS = ("week", "shots", "listing", "neighbours", "money", "pack")
ROWS = ("price", "book", "reply", "late", "fresh", "recent")
DAY = re.compile(r"^\d{4}-\d{2}-\d{2}$")
NOT_READY = "Saving this is still being switched on. Please try again in a little while."
NOT_YOURS = "That plan doesn't exist, or it isn't yours."


def _table():
    """The worksheets table, or None until the new schema is accepted in the Anvil editor."""
    try:
        t = app_tables.worksheets
        t.search()
        return t
    except Exception as e:  # a missing table raises different types on hosted Anvil and the App Server
        print("worksheets table unavailable: %r" % (e,))
        return None


def _ids(v, limit=80):
    return [s for s in (v if isinstance(v, list) else [])[:limit] if isinstance(s, str) and PROMPT_ID.match(s)]


def _dict(v):
    return v if isinstance(v, dict) else {}


def _answers(v):
    return {k: _dict(v).get(k) for k in ROWS if _dict(v).get(k) in ("y", "n")}


def _number(v, low, high):
    try:
        n = float(v)
    except (TypeError, ValueError):
        return None
    return round(n, 2) if low <= n <= high else None


def clean_sheet(kind, data):
    """What the browser sent -> only the known shape."""
    d = _dict(data)
    if kind == "week":
        out = {"skip": {k: v for k, v in list(_dict(d.get("skip")).items())[:80] if PROMPT_ID.match(str(k)) and isinstance(v, str) and DAY.match(v)}}
        if isinstance(d.get("first"), str) and PROMPT_ID.match(d["first"]):
            out["first"] = d["first"]
        return out
    if kind in ("shots", "pack"):
        return {"done": _ids(d.get("done"))}
    if kind == "listing":
        return {"val": {k: C.text(v, 1500, multiline=True) for k, v in list(_dict(d.get("val")).items())[:30] if PROMPT_ID.match(str(k)) and C.text(v, 5)},
                "done": {k: True for k, v in list(_dict(d.get("done")).items())[:30] if PROMPT_ID.match(str(k)) and v}}
    if kind == "neighbours":
        names = d.get("names") if isinstance(d.get("names"), list) else []
        them = d.get("them") if isinstance(d.get("them"), list) else []
        out_them = []
        for i in range(3):
            t = _dict(them[i]) if i < len(them) else {}
            row = _answers(t)
            for k, n in (("promise", 160), ("rating", 4), ("count", 7)):
                if C.text(t.get(k), n):
                    row[k] = C.text(t.get(k), n)
            out_them.append(row)
        return {"names": [C.text(names[i] if i < len(names) else "", 60) for i in range(3)], "us": _answers(d.get("us")), "them": out_them}
    out = {}
    for k, low, high in (("margin", 1, 100), ("times", 0.1, 400)):
        n = _number(d.get(k), low, high)
        if n is not None:
            out[k] = n
    return out


@anvil.server.callable(require_user=True)
def list_sheets(plan_id):
    """{ok, sheets: {kind: data}, ready} for one of your plans. ready False = the table isn't switched on yet."""
    _, plan = _own(plan_id)
    if plan is None:
        return C.fail(NOT_YOURS)
    t = _table()
    if t is None:
        return C.ok(sheets={}, ready=False)
    return C.ok(sheets={r["kind"]: r["data"] or {} for r in t.search(plan=plan)}, ready=True)


@tables.in_transaction
def _store(t, plan, owner, kind, data):
    """One row per plan and kind, also when two tabs save at once."""
    r = t.get(plan=plan, kind=kind)
    if r is None:
        t.add_row(plan=plan, owner=owner, kind=kind, data=data, updated=C.now())
    else:
        r.update(data=data, updated=C.now())


@anvil.server.callable(require_user=True)
def save_sheet(plan_id, kind, data):
    me, plan = _own(plan_id)
    if plan is None:
        return C.fail(NOT_YOURS)
    if kind not in KINDS:
        return C.fail("Unknown worksheet.")
    t = _table()
    if t is None:
        return C.fail(NOT_READY)
    clean = clean_sheet(kind, data)
    _store(t, plan, plan["owner"] or me, kind, clean)
    return C.ok(data=clean)


def for_owner(owner):
    """{plan row id: {kind: data}} for the Desk, in one search."""
    t = _table()
    out: dict = {}
    if t is not None:
        for r in t.search(owner=owner):
            if r["plan"] is not None:
                out.setdefault(r["plan"].get_id(), {})[r["kind"]] = r["data"] or {}
    return out


def delete_for_plan(plan):
    """Plans.delete_plan: a plan's worksheets go with it."""
    t = _table()
    if t is not None:
        for r in t.search(plan=plan):
            r.delete()
