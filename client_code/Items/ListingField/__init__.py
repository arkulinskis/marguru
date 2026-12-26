from anvil import *

from ._anvil_designer import ListingFieldTemplate
from ... import mg, router, state


class ListingField(ListingFieldTemplate):
    """Google profile walkthrough: one field. item = {f: a field from MG.listing, host, open}."""

    def __init__(self, **properties):
        super().__init__(**properties)
        n, f = state.loose(self.dom_nodes), self.item["f"]
        n["box"].open = bool(self.item.get("open"))
        n["num"].textContent = str(f["n"])
        n["title"].textContent = f["title"]
        n["fr"].textContent = f["fr"]
        n["rule"].textContent = f["rule"]
        n["src"].setAttribute("href", f["src"])
        n["hint"].textContent = f["hint"]
        n["hint"].style.display = "" if f["hint"] else "none"
        n["paste"].textContent = f["paste"]
        n["paste_box"].style.display = "" if f["paste"] else "none"
        n["paste_fr"].textContent = f["pasteFr"]
        n["paste_fr_box"].style.display = "" if f["pasteFr"] else "none"
        n["in_label"].textContent = f["input"]
        n["in_box"].style.display = "" if f["input"] else "none"
        n["value"].value = f["value"]
        n["value"].maxLength = 1500
        n["tick"].textContent = f["tick"]
        n["done"].checked = bool(f["done"])
        host = self.item["host"]
        link = None
        if f["tool"]:
            link = (router.href(f["tool"], host.b.key), "Open the photo shot list")
        elif f["prompt"]:
            link = (router.href("plan", host.b.key), "The full prompt is in your playbook, stage 2")
        n["more"].style.display = "" if link else "none"
        if link:
            a = n["more"].ownerDocument.createElement("a")
            a.setAttribute("href", link[0])
            a.textContent = link[1]
            n["more"].appendChild(a)
        self._notes(f["notes"])
        self._state()

    def _notes(self, notes):
        n = state.loose(self.dom_nodes)
        n["notes"].textContent = ""
        for t in notes:
            li = n["notes"].ownerDocument.createElement("li")
            li.textContent = t
            n["notes"].appendChild(li)
        self.found = len(notes)

    def _state(self):
        n = state.loose(self.dom_nodes)
        done = bool(n["done"].checked)
        n["state"].textContent = "Done" if done else ("%d to fix" % self.found) if self.found else ""
        n["box"].classList.toggle("done", done)

    def value_input(self, event):
        self._notes(mg.tool("listingCheck", id=self.item["f"]["id"], text=str(self.dom_nodes["value"].value), profile=self.item["host"].b.profile))
        self._state()

    def value_change(self, event):
        self.item["host"].keep(self.item["f"]["id"], str(self.dom_nodes["value"].value).strip(), None)

    def done_change(self, event):
        self._state()
        self.item["host"].keep(self.item["f"]["id"], None, bool(self.dom_nodes["done"].checked))

    def _copy(self, text):
        ok = mg.copy(text)
        state.toast("Copied. Fill in anything in [brackets] before you save it on Google." if ok else "Couldn't copy here. Select the text instead.", "ok" if ok else "error")

    def copy_click(self, event):
        self._copy(self.item["f"]["paste"])

    def copy_fr_click(self, event):
        self._copy(self.item["f"]["pasteFr"])
