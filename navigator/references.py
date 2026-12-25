"""Public citation index. No application of law to tenant facts."""

import json
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class Reference:
    title: str
    issuer: str
    citation: str
    url: str
    area: str
    issues: tuple[str, ...]


def statute(title: str, section: str, heading: str, topics: str, anchor: str = "") -> Reference:
    pinpoint = "".join(f"({part})" for part in anchor.split("-") if part)
    return Reference(
        heading,
        "U.S. House of Representatives · Office of the Law Revision Counsel",
        f"{title} U.S.C. § {section}{pinpoint}",
        f"https://uscode.house.gov/us/usc/t{title}/s{section}/" + ("#" + anchor if anchor else ""),
        "US",
        tuple(topics.split()),
    )


fair = "I35 I36 I38 I39 I40 I41 I42 I43"
INDEX = (
    statute("42", "3604", "Refusal to rent", "I35", "a"),
    statute("42", "3604", "Rental terms and services", "I36", "b"),
    statute("42", "3604", "Housing advertisements", "I35", "c"),
    statute("42", "3604", "Changes to a home for disability access", "I40", "f-3-A"),
    statute(
        "42", "3604", "Disability accommodations in policies and services", "I39 I41 I42", "f-3-B"
    ),
    statute("42", "3617", "Interference with fair housing rights", "I31 I43"),
    statute("42", "3610", "Fair housing complaints", "I38", "a"),
    statute("42", "3613", "Civil actions in fair housing disputes", "I38", "a"),
    statute("42", "3602", "Fair housing definitions", fair),
    statute("42", "3603", "Scope and exceptions for certain dwellings", fair, "b"),
    statute("42", "3607", "Fair housing exemptions", fair),
    statute("42", "1437f", "Federal rental assistance", "I02 I37 I46"),
    statute("42", "1437d", "Public housing leases", "I08 I09 I10 I46 I48", "l"),
    statute("50", "3955", "Servicemembers and lease termination", "I11", "b"),
    statute("15", "1681m", "Adverse decisions involving consumer reports", "I35", "a"),
    statute("42", "4852d", "Lead disclosure and rental housing", "I08 I24 I28", "a"),
    statute("34", "12491", "Housing protections concerning abuse and stalking", "I11 I31 I48 I50"),
    Reference(
        "Landlord and tenant materials",
        "New Jersey Department of Community Affairs",
        "Truth in Renting",
        "https://www.nj.gov/dca/home/landlord-tenant.shtml",
        "34",
        (),
    ),
    Reference(
        "Information for residential tenants (PDF)",
        "New Jersey Judiciary",
        "CN 10288",
        "https://www.njcourts.gov/sites/default/files/forms/10288_info_tenants.pdf?cb=14596a12",
        "34",
        tuple("I48 I49 I52 I53 I54 I55 I56".split()),
    ),
    Reference(
        "Division of Rent Control",
        "City of Newark",
        "Rent control information",
        "https://www.newarknj.gov/255/Division-of-Rent-Control",
        "3451000",
        ("I01", "I44"),
    ),
    Reference(
        "Office of Tenant Legal Services",
        "City of Newark",
        "Tenant services",
        "https://www.newarknj.gov/617/Office-of-Tenant-Legal-Services",
        "3451000",
        (),
    ),
)

# State directory paths transcribed from https://www.hud.gov/states
HUD = tuple(
    Reference(
        f"{name} housing resources",
        "U.S. Department of Housing and Urban Development",
        "State information",
        link,
        code,
        (),
    )
    for code, (name, link) in json.loads(Path(__file__).with_name("hud.json").read_text()).items()
)
