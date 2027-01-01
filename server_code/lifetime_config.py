"""What lifetime access means in THIS app (Lifetime.py is the same in every app; this file is the app's own).

    APP_NAME   shown on the offer and on the Stripe receipt
    FREE       what everyone gets (shown on the offer, so people see what they keep)
    PAID       what the one-time price unlocks (shown on the offer); keep each line short
    PRICE      the one-time price in US dollars
    CAPS       fair-use limits for lifetime buyers per month, e.g. {"scans": 20} (check with Lifetime.within_cap)
    FREE_CAPS  the same limits for free users, e.g. {"scans": 3}
Only server_code/Packs.py is behind it (New Dawn, 2026-12-26).
"""
APP_NAME = "Marguru"
FREE = [
    "Your whole playbook, all 8 stages, on every plan",
    "Audit, draft check, shot list, rules, Google profile and monthly numbers",
    "The free prompts in each ready playbook",
]
PAID = [
    "20 recordings: the course read aloud, 42 minutes",
    "Restaurant playbook: all 12 prompts",
    "Salon and trades playbooks: all 6 prompts each",
    "Each one filled in with your business, in English or as French and English pairs",
]
PRICE = 19
CAPS = {}
FREE_CAPS = {}
