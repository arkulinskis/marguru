from anvil import *
from anvil.js import window

from ._anvil_designer import CheckTemplate
from ... import book, mg, state


class Check(CheckTemplate):
    """#check, #check/<plan>/<prompt id>: paste a draft, see patterns (MG.checkDraft, all in the browser). From a prompt card the kind of
    text is preset and "Keep this version" stores the text in that prompt's notes, the only time it leaves the page."""

    def __init__(self, args=(), **properties):
        super().__init__(**properties)
        b = book.open(args)
        self.missing.visible = b is None
        self.main_part.visible = b is not None
        if b is None:
            return
        self.b = state.loose(b)
        book.head(self, b)
        self.pid = args[1] if len(args) > 1 else ""
        self.prompt = next((p for p in mg.build(b.profile)["prompts"] if p["id"] == self.pid), None)
        self.kind_dd.items = [(k[1], k[0]) for k in mg.tool("kinds")]
        self.kind_dd.selected_value = mg.tool("kindOf", pid=self.pid) if self.pid else "post"
        self.text_box.height = "300"
        self.keep_button.visible = False
        if self.prompt is not None and b.kind != "example":
            self.dom_nodes["stays"].textContent = "The text stays on this device. It's only stored if you press Keep this version."
        self.draw()

    @handle("kind_dd", "change")
    @handle("text_box", "change")
    def text_box_change(self, **event_args):
        self.draw()

    def draw(self):
        text = self.text_box.text or ""
        r = self.r = mg.tool("check", text=text, kind=self.kind_dd.selected_value, profile=self.b.profile)
        empty = bool(r["empty"])
        self.wait_part.visible = empty
        self.result_part.visible = not empty
        self.clear_button.visible = not empty
        self.count_label.text = "" if empty else "%d words, %d characters" % (r["words"], r["chars"])
        if empty:
            return
        n = self.dom_nodes
        parts = []
        if r["fix"]:
            parts.append("%d to fix" % r["fix"])
        if r["look"]:
            parts.append("%d to look at" % r["look"])
        n["verdict"].textContent = ", ".join(parts) if parts else "Nothing from our list. Now check the facts."
        self.find_panel.items = r["findings"]
        self.fix_button.visible = bool(r["findings"])
        self.keep_button.visible = self.prompt is not None and self.b.kind != "example"
        n["ok_list"].textContent = ""
        for t in r["ok"]:
            li = window.document.createElement("li")
            li.textContent = t
            n["ok_list"].appendChild(li)
        window.MG.paintDraft(n["paint"], text, r["findings"])

    @handle("sample_button", "click")
    def sample_button_click(self, **event_args):
        self.kind_dd.selected_value = "post"
        self.text_box.text = ("Nestled in the heart of the neighbourhood, we elevate your mornings with the best bread in town! "
                              "Leave us a review and get 10% off your next coffee. 25 years of experience. See you soon! [your hours]")
        self.draw()

    @handle("clear_button", "click")
    def clear_button_click(self, **event_args):
        self.text_box.text = ""
        self.draw()
        state.focus(self.text_box)

    @handle("fix_button", "click")
    def fix_button_click(self, **event_args):
        ok = mg.copy(mg.tool("fixRequest", result=self.r))
        state.toast("Copied. Paste it into the same chat, right after the answer." if ok else "Couldn't copy here. Please try again.", "ok" if ok else "error")

    @handle("keep_button", "click")
    def keep_button_click(self, **event_args):
        """Into the prompt's own notes, under what's already there; nothing is cut off without saying so."""
        old = self.b.progress["notes"].get(self.pid, "")
        new = (old + "\n\n" if old else "") + "Version I use:\n" + (self.text_box.text or "").strip()
        if len(new) > 2000:
            state.toast("Notes hold 2,000 characters and this would be %d. Shorten the text or the note first." % len(new), "error")
            return
        if self.b.persist(self.pid, "note", new):
            state.toast("Kept in the notes of \"%s\"." % (self.prompt or {}).get("title", ""), "ok")
            self.keep_button.enabled = False
