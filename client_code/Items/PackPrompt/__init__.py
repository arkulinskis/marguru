from anvil import *

from ._anvil_designer import PackPromptTemplate
from ... import mg, router, state


class PackPrompt(PackPromptTemplate):
    """A ready playbook: one prompt. item = {p: from get_pack, filled by MG.fillPack, done, host}. A locked one has no text at all."""

    def __init__(self, **properties):
        super().__init__(**properties)
        n, p = self.dom_nodes, self.item["p"]
        n["num"].textContent = str(p["n"])
        n["title"].textContent = p["title"]
        n["meta"].textContent = p["group"] + ", " + p["time"]
        n["why"].textContent = p["why"]
        n["get"].textContent = p["get"]
        n["next"].textContent = p["next"]
        n["open_box"].style.display = "none" if p["locked"] else ""
        n["lock_box"].style.display = "" if p["locked"] else "none"
        if p["locked"]:
            return
        n["text"].textContent = p["text"]
        n["gpt"].setAttribute("href", mg.open_url("chatgpt", p["text"]))
        n["claude"].setAttribute("href", mg.open_url("claude", p["text"]))
        n["check"].setAttribute("href", router.href("check", self.item["host"].b.key, p["id"]))
        n["done"].checked = bool(self.item["done"])
        n["card"].classList.toggle("done", bool(self.item["done"]))

    def copy_click(self, event):
        ok = mg.copy(self.item["p"]["text"])
        state.toast("Copied. Paste it into ChatGPT, Claude or any AI chat." if ok else "Couldn't copy here. Open the prompt and select the text.", "ok" if ok else "error")

    def open_click(self, event):
        mg.copy_soon(self.item["p"]["text"])
        state.toast("Opening. The prompt is also copied, in case it doesn't appear.")

    def done_change(self, event):
        on = bool(self.dom_nodes["done"].checked)
        self.dom_nodes["card"].classList.toggle("done", on)
        self.item["host"].tick(self.item["p"]["id"], on)

    def lock_click(self, event):
        self.item["host"].unlock()
