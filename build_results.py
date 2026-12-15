#!/usr/bin/env python3
"""Build data/results.json: the recorded zero-result class for each hiring desk.

Source: the outreach tracker sheet (PEOPLE and OPEN COMPANIES tabs), read through the
user's connected Google Sheets account. Only counts, classes and dates are published;
no company, person, address or URL leaves this script.

Classes, from the status text the pipeline itself writes:
  found         the check produced a usable row (verified address, contact filed)
  none          the check ran and found nothing there (not-found, none-found, no address printed)
  check_failed  the check could not run (unverified: fetch blocked, sign-in pending)
  waiting       recorded as waiting on evidence (pending, review-flagged, role-only sweep)

A desk with no row filed today is reported as not recorded. That is deliberate: no row
can mean the desk did not run, so the script does not guess between "did not run" and
"ran and found nothing".

Usage: python3 build_results.py <sheet_data.json> <out.json> [--now ISO]
"""
import json
import sys
from datetime import datetime, timedelta, timezone

IST = timezone(timedelta(hours=5, minutes=30))

# Tracker desk names that differ from the desk role on the dashboard. Only names that
# plainly mean the same desk; anything else stays unmapped and is listed for a human.
ALIASES = {
    "github desk": "github-job-boards-desk",
    "team a - linkedin finder": "linkedin-hiring-a",
    "people desk 1": "people-desk-1-decision-makers",
    "people desk 4": "people-desk-4-indians-inside",
    "email desk 1": "email-desk-1-addresses",
}

# Reviewed historical/source labels only. Arbitrary cells can contain personal data.
PUBLIC_UNATTRIBUTED = {
    "portal member c": "Portal member C",
    "x finder": "X finder",
    "india-referral desk": "India-referral desk",
    "people desk 3": "People desk 3",
    "email-fetcher": "email-fetcher",
    "remote boards desk": "Remote boards desk",
}

# Dashboard desk role (as in data/agents.json) -> desk key
DESK_KEYS = {
    "Daily startup job leads and Apollo contacts": "daily-startup-job-leads-and-apollo-conta",
    "pipeline analyst": "pipeline-analyst",
    "outreach tracker": "outreach-tracker",
    "Daily jobs repo publisher": "daily-jobs-repo-publisher",
    "GitHub job boards desk": "github-job-boards-desk",
    "Article job boards daily search": "article-job-boards-daily-search",
    "Portal member A": "portal-member-a",
    "Portal member B": "portal-member-b",
    "Portal member E - VC boards": "portal-member-e-vc-boards",
    "Portal member F - VC boards 2": "portal-member-f-vc-boards-2",
    "Portal member G - India VC boards": "portal-member-g-india-vc-boards",
    "Portal member H - JS-only boards": "portal-member-h-js-only-boards",
    "Portal member I - India portals": "portal-member-i-india-portals",
    "linkedin hiring - A": "linkedin-hiring-a",
    "twitter hiring - A": "twitter-hiring-a",
    "People desk 1 - decision makers": "people-desk-1-decision-makers",
    "People desk 4 - Indians inside": "people-desk-4-indians-inside",
    "Email desk 1 - addresses": "email-desk-1-addresses",
}

NONE_PEOPLE = ("not-found", "none-found", "role inbox only", "out of scope", "no address",
               "no person", "not identified")
FAILED_PEOPLE = ("unverified", "fetch blocked", "sign-in pending")
FOUND_OPEN = ("done", "contact filed", "contacts", "contact")
NONE_OPEN = ("none-found", "none found", "no contact found", "no person found",
             "no address printed", "not identified")
FAILED_OPEN = ("blocked", "unverified", "error")
WAITING_OPEN = ("pending", "role-only sweep", "review-flagged")


def classify_people(status):
    """Verdict recorded on a people row. Blank means no verdict yet, so it waits."""
    s = (status or "").strip().lower()
    if not s:
        return "waiting"
    if s.startswith("verified") or s.startswith("done -") or s.startswith("done:"):
        return "found"
    for k in FAILED_PEOPLE:
        if s.startswith(k):
            return "check_failed"
    for k in NONE_PEOPLE:
        if s.startswith(k):
            return "none"
    return "other"


def classify_open(status):
    """Verdict recorded on a board row. Blank means no verdict yet, so it waits."""
    s = (status or "").strip().lower()
    if not s:
        return "waiting"
    head = s.split(":")[0].strip()
    if head in FOUND_OPEN or head.startswith("done"):
        return "found"
    for k in WAITING_OPEN:
        if k in s:
            return "waiting"
    for k in FAILED_OPEN:
        if head.startswith(k):
            return "check_failed"
    for k in NONE_OPEN:
        if head.startswith(k):
            return "none"
    return "other"


def parse_at(text):
    s = (text or "").strip()
    if not s:
        return None
    s = s.replace(" IST", "").replace("T", " ")
    for fmt in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%d %H:%M", "%Y-%m-%d"):
        try:
            return datetime.strptime(s, fmt).replace(tzinfo=IST)
        except ValueError:
            continue
    return None


def norm(name):
    return " ".join((name or "").replace("(Instinct)", "").replace("(instinct)", "").split()).strip().lower()


def desk_for(tracker_name, desk_keys):
    n = norm(tracker_name)
    direct = {norm(role): key for role, key in desk_keys.items()}
    if n in direct:
        return direct[n], "name"
    target = ALIASES.get(n)
    if target and target in desk_keys.values():
        return target, "alias"
    return None, None


def main():
    src = json.load(open(sys.argv[1]))
    out_path = sys.argv[2]
    now = datetime.now(IST)
    if "--now" in sys.argv:
        now = datetime.fromisoformat(sys.argv[sys.argv.index("--now") + 1]).astimezone(IST)
    today0 = now.replace(hour=0, minute=0, second=0, microsecond=0)
    week0 = today0 - timedelta(days=6)

    desk_keys = src.get("desk_keys", DESK_KEYS)
    roles_by_key = {key: role for role, key in desk_keys.items()}
    rows = []          # (tracker_name, at, klass, tab)
    for tab, fb, fa, st, fn in (
        ("PEOPLE", src["people"]["found_by"], src["people"]["found_at"], src["people"]["status"], classify_people),
        ("OPEN COMPANIES", src["open"]["found_by"], src["open"]["found_at"], src["open"]["status"], classify_open),
    ):
        n = max(len(fb), len(fa), len(st))
        for i in range(n):
            name = (fb[i][0] if i < len(fb) and fb[i] else None)
            at = parse_at(fa[i][0] if i < len(fa) and fa[i] else None)
            status = st[i][0] if i < len(st) and st[i] else None
            if not name:
                continue
            rows.append((name, at, fn(status), tab))

    desks = {}
    unmatched = {}
    for name, at, klass, tab in rows:
        key, how = desk_for(name, desk_keys)
        if not key:
            label = PUBLIC_UNATTRIBUTED.get(norm(name), "Other unattributed tracker labels")
            u = unmatched.setdefault(label, {"rows": 0, "last_filed": None, "tabs": set()})
            u["rows"] += 1
            u["tabs"].add(tab)
            if at and (u["last_filed"] is None or at > u["last_filed"]):
                u["last_filed"] = at
            continue
        d = desks.setdefault(key, {"tracker_name": roles_by_key[key], "matched_by": how,
                                   "today": {"found": 0, "none": 0, "check_failed": 0, "waiting": 0, "other": 0},
                                   "week": {"found": 0, "none": 0, "check_failed": 0, "waiting": 0, "other": 0},
                                   "last_filed": None, "tabs": set()})
        d["tabs"].add(tab)
        if at and (d["last_filed"] is None or at > d["last_filed"]):
            d["last_filed"] = at
        if at and week0 <= at < today0 + timedelta(days=1):
            d["week"][klass] += 1
            if at >= today0:
                d["today"][klass] += 1

    out_desks = {}
    for key, d in desks.items():
        t = d["today"]
        total = sum(t.values())
        if total == 0:
            kind = "not_recorded"
            detail = "no row filed today"
        else:
            nonzero = [k for k, v in t.items() if v]
            kind = nonzero[0] if len(nonzero) == 1 else "mixed"
            parts = []
            for k, label in (("found", "found"), ("none", "checked, nothing there"),
                             ("check_failed", "check failed"), ("waiting", "no verdict yet"),
                             ("other", "status not classified")):
                if t[k]:
                    parts.append("%d %s" % (t[k], label))
            detail = "%d rows today: %s" % (total, ", ".join(parts))
        w = d["week"]
        out_desks[key] = {
            "tracker_name": d["tracker_name"],
            "matched_by": d["matched_by"],
            "kind": kind,
            "detail": detail,
            "today": t,
            "week": w,
            "last_filed": d["last_filed"].isoformat() if d["last_filed"] else None,
            "tabs": sorted(d["tabs"]),
        }

    for key in desk_keys.values():
        out_desks.setdefault(key, {"tracker_name": None, "kind": "not_recorded",
                                   "detail": "no row filed under a matching tracker name",
                                   "today": {"found": 0, "none": 0, "check_failed": 0, "waiting": 0, "other": 0},
                                   "week": {"found": 0, "none": 0, "check_failed": 0, "waiting": 0, "other": 0},
                                   "last_filed": None, "tabs": []})

    out = {
        "generated_at": now.isoformat(),
        "source": "PEOPLE and OPEN COMPANIES tabs of the outreach tracker sheet",
        "window": "today since 00:00 IST, plus the last 7 days",
        "rows_read": len(rows),
        "desks": out_desks,
        "unmatched_tracker_names": sorted(
            ({"name": k, "rows": v["rows"],
              "last_filed": v["last_filed"].isoformat() if v["last_filed"] else None,
              "tabs": sorted(v["tabs"])} for k, v in unmatched.items()),
            key=lambda x: -x["rows"]),
    }
    json.dump(out, open(out_path, "w"), indent=1, sort_keys=True)
    print("wrote", out_path, "desks", len(out_desks), "rows", len(rows))


if __name__ == "__main__":
    main()
