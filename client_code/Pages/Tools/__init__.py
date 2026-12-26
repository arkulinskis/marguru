from anvil import *
import anvil.server

from ._anvil_designer import ToolsTemplate
from ... import book, lifetime, mg, router, state


class Tools(ToolsTemplate):
    """#tools, #tools/<plan>: every tool, with how far this plan is in each."""

    def __init__(self, args=(), **properties):
        super().__init__(**properties)
        b = book.open(args)
        self.missing.visible = b is None
        self.main_part.visible = b is not None
        if b is None:
            return
        self.b = state.loose(b)
        book.head(self, b)
        state.set_attr(self.back_link, "href", router.href("plan", b.key))  # the way back from here is the playbook
        self.dom_nodes["back_t"].textContent = "Example playbook" if b.kind == "example" else "Your playbook"
        shots, listing = b.sheet("shots").get("done") or [], mg.tool("listing", profile=b.profile, saved=b.sheet("listing"))
        rules, gap = mg.tool("rules", profile=b.profile), mg.tool("gap", data=b.sheet("neighbours"))
        local = (b.profile.get("reach") or "visit") != "online"

        def row(page, icon, name, line, state=""):
            return {"href": router.href(page, b.key), "icon": icon, "name": name, "line": line, "state": state}
        find = [{"href": "#audit", "icon": "target", "name": "Five-minute audit", "line": "Six questions, and what to fix first.", "state": ""},
                row("neighbours", "users", "Neighbour comparison", "You and three neighbours, from what anyone can see.", "" if gap["state"] == "empty" else "started"),
                row("numbers", "chart", "Did it work?", "Your monthly numbers, and what to stop paying for."),
                {"href": "#math", "icon": "calc", "name": "Ad math", "line": "Is an ad budget worth it? Do the sum first.", "state": ""}]
        make = [row("check", "check", "Check a draft", "Paste what the AI wrote. Finds empty claims, a missing price and your never-words."),
                row("shots", "camera", "Photo shot list", "Ten phone photos for your kind of business.", "%d of 10" % len(shots) if shots else "")]
        if local:
            make.append(row("listing", "pin", "Google profile walkthrough", "Field by field, with text to paste.", "%d of %d" % (listing["done"], listing["total"]) if listing["done"] else ""))
        make.append(row("rules", "shield", "Rules reminder", "Reviews, contests, emails, French: only what applies to you.", "%d rules" % len(rules["rules"])))
        self.find_panel.items = find
        self.make_panel.items = make
        packs = anvil.server.call_s("list_packs")["packs"]
        packs.sort(key=lambda p: p["for"] != b.profile.get("type"))
        locked = lifetime.gate_on() and not lifetime.unlocked(was_free=True)
        self.packs_panel.items = [{"href": router.href("pack", p["id"], b.key), "icon": p["icon"], "name": p["name"], "line": p["line"],
                                   "state": ("%d of %d free" % (p["free"], p["count"])) if locked else "%d prompts" % p["count"]} for p in packs]
        self.dom_nodes["pack_note"].textContent = ("The rest opens with one payment of $%d. Your core playbook and every tool stay free." % int(lifetime.status().get("price") or 0)) if locked else ""
