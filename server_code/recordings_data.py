"""The recordings of this course. Written by APP_MAKER/new-dawn/voice_rollout.py: don't edit, run it again.

TRACKS = (id, file on Cloudflare, number of its group, title, language, seconds, 1 = free sample, page of the app it stands on)."""
COURSE = "marguru"
GROUPS = [
    "The playbook",
    "Field guide",
    "First principles",
    "The principle behind each lesson"
]


def also(user):
    """Who may listen besides buyers and admins: nobody else in this app."""
    return False


TRACKS = [
    ("stage-strategy", "stage-strategy-c49158da", 0, "Strategy", "en", 158, 1, "guide"),
    ("stage-maps", "stage-maps-c3124eef", 0, "Google Maps", "en", 176, 0, "guide"),
    ("stage-site", "stage-site-2ab029e9", 0, "Website", "en", 153, 0, "guide"),
    ("stage-seo", "stage-seo-0422beac", 0, "SEO", "en", 165, 0, "guide"),
    ("stage-gads", "stage-gads-2b9e5abb", 0, "Google Ads", "en", 198, 0, "guide"),
    ("stage-social", "stage-social-58ecc074", 0, "Social ads", "en", 110, 0, "guide"),
    ("stage-content", "stage-content-bc6355ae", 0, "Content and email", "en", 156, 0, "guide"),
    ("stage-measure", "stage-measure-e554c319", 0, "Measure", "en", 164, 0, "guide"),
    ("words", "words-72e97ddd", 1, "Marketing jargon, explained", "en", 331, 0, "guide"),
    ("flags", "flags-e9a66d05", 1, "Hiring an agency: red flags and good signs", "en", 52, 0, "guide"),
    ("pr-en-00", "pr-en-00-ad265796", 2, "The first principles of marketing a small business", "en", 122, 0, "principles"),
    ("pr-en-01-one-customer-own-words", "pr-en-01-one-customer-own-words-05436bd8", 2, "One customer, their words", "en", 80, 0, "principles"),
    ("pr-en-02-mend-nearest-the-sale", "pr-en-02-mend-nearest-the-sale-cd85e5e5", 2, "Mend nearest the sale", "en", 73, 0, "principles"),
    ("pr-en-03-know-the-top-price", "pr-en-03-know-the-top-price-20532d58", 2, "Know your top price", "en", 78, 0, "principles"),
    ("pr-en-04-count-customers", "pr-en-04-count-customers-82fc6b7d", 2, "Count customers, not applause", "en", 74, 0, "principles"),
    ("pr-en-05-few-tests-that-answer", "pr-en-05-few-tests-that-answer-266a13e9", 2, "Few tests, real answers", "en", 75, 0, "principles"),
    ("pr-en-06-promise-what-they-find", "pr-en-06-promise-what-they-find-68bc324a", 2, "Promise what they'll find", "en", 75, 0, "principles"),
    ("pr-en-07-keep-it-yours", "pr-en-07-keep-it-yours-db549468", 2, "Keep it in your name", "en", 76, 0, "principles"),
    ("pr-en-99-sort", "pr-en-99-sort-551c4c85", 2, "Principle, rule or value?", "en", 205, 0, "principles"),
    ("prh-guide", "prh-guide-b176fffa", 3, "Strategy", "en", 24, 0, "pr:guide"),
]
