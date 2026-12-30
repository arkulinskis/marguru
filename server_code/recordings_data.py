"""The recordings of this course. Written by APP_MAKER/new-dawn/voice_rollout.py: don't edit, run it again.

TRACKS = (id, file on Cloudflare, number of its group, title, language, seconds, 1 = free sample, page of the app it stands on)."""
COURSE = "marguru"
GROUPS = [
    "The playbook",
    "Field guide"
]


def also(user):
    """Who may listen besides buyers and admins: nobody else in this app."""
    return False


TRACKS = [
    ("stage-strategy", "stage-strategy-c49158da", 0, "Strategy", "en", 158, 1, "guide"),
    ("stage-maps", "stage-maps-fdb178f0", 0, "Google Maps", "en", 172, 0, "guide"),
    ("stage-site", "stage-site-2ab029e9", 0, "Website", "en", 153, 0, "guide"),
    ("stage-seo", "stage-seo-0422beac", 0, "SEO", "en", 165, 0, "guide"),
    ("stage-gads", "stage-gads-2b9e5abb", 0, "Google Ads", "en", 198, 0, "guide"),
    ("stage-social", "stage-social-58ecc074", 0, "Social ads", "en", 110, 0, "guide"),
    ("stage-content", "stage-content-bc6355ae", 0, "Content and email", "en", 156, 0, "guide"),
    ("stage-measure", "stage-measure-e554c319", 0, "Measure", "en", 164, 0, "guide"),
    ("words", "words-72e97ddd", 1, "Marketing jargon, explained", "en", 331, 0, "guide"),
    ("flags", "flags-e9a66d05", 1, "Hiring an agency: red flags and good signs", "en", 52, 0, "guide"),
]
