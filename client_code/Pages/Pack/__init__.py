from anvil import *
import anvil.server

from ._anvil_designer import PackTemplate
from ... import book, lifetime, mg, router, state


class Pack(PackTemplate):
    """#pack/<restaurant|beauty|trades>/<plan>: a ready playbook, filled in with this business (server: Packs.py, text only
    when it may be used; MG.fillPack adds the details and the French half). Ticks: worksheet "pack"."""

    def __init__(self, args=(), **properties):
        super().__init__(**properties)
        self.packs = anvil.server.call("list_packs")["packs"]
        b = book.open(args, 1)
        kind = args[0] if args else ""
        if not any(p["id"] == kind for p in self.packs) and b is not None:
            kind = next((p["id"] for p in self.packs if p["for"] == b.profile.get("type")), self.packs[0]["id"])
        self.missing.visible = b is None
        self.main_part.visible = b is not None
        if b is None:
            return
        self.b = state.loose(b)
        self.kind = kind
        book.head(self, b)
        self.done = list(b.sheet("pack").get("done") or [])
        self.draw()

    def draw(self):
        r = anvil.server.call("get_pack", self.kind)
        pack, n = r["pack"], self.dom_nodes
        n["title"].textContent = pack["name"]
        n["line"].textContent = pack["line"]
        n["note"].textContent = pack["note"]
        ex = self.b.kind == "example"
        if self.b.profile.get("type") != pack["for"]:
            n["fit"].textContent = "Filled in with %s, which isn't this kind of business. The prompts still work; check what fits." % self.b.name
        else:
            n["fit"].textContent = ("Filled in with %s%s" % (self.b.name, ", our example" if ex else "")).rstrip(".") + "."
        if self.b.profile.get("lang") == "pair":
            n["fit"].textContent += " Each prompt asks for French first, then English."
        self.packs_panel.items = [{"href": router.href("pack", p["id"], self.b.key), "icon": p["icon"], "name": p["name"], "line": "", "state": "open" if p["id"] == self.kind else ""} for p in self.packs]
        self.lock_note.visible = not r["open"]
        free = len([p for p in pack["prompts"] if not p["locked"]])
        n["lock_t"].textContent = "%d of these %d are free. The rest of all three playbooks opens with one payment of $%d, no subscription." % (free, len(pack["prompts"]), int(lifetime.status().get("price") or 0))
        filled = mg.tool("pack", list=pack["prompts"], profile=self.b.profile)
        self.prompts_panel.items = [{"p": p, "done": p["id"] in self.done, "host": self} for p in filled]

    def tick(self, pid, on):
        self.done = [d for d in self.done if d != pid] + ([pid] if on else [])
        self.b.save("pack", {"done": self.done})

    def unlock(self):
        if lifetime.gate("The rest of this playbook", was_free=True):
            self.draw()

    def unlock_click(self, event):
        self.unlock()
