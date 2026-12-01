"""Check the historical extract's publication boundary and current data relationships."""
import json
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
def read(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))

extract = read("originals/experience/r16-v06-e14/albaview-sources.json")
assert extract["representation"] == "PUBLIC_HISTORICAL_LINK_EXTRACT"
assert extract["source_version"] == "r16_v06_e14"
assert len(extract["cards"]) == extract["source_cards"] == 87
assert len({c["source_card_id"] for c in extract["cards"]}) == 87
for card in extract["cards"]:
    assert set(card) == {"source_card_id", "title", "external_reference_urls"}
    for value in card["external_reference_urls"]:
        url = urlsplit(value)
        assert url.scheme in ("https", "http") and url.hostname
        assert not any(url.hostname == host or url.hostname.endswith("." + host)
                       for host in ("google.com", "heptabase.com", "claude.ai"))
        assert not url.username and not url.password
text = json.dumps(extract, ensure_ascii=False)
for forbidden in ("drive.google.com", "docs.google.com", "nota_interna", "_before_r15v03", "1hlzOgPY9bQjb9NDrGdxBg81aSQTZ-LlB"):
    assert forbidden not in text, forbidden

cards = read("catalog/source-cards.json")
by_id = {c["source_card_id"]: c["card"] for c in cards}
coverage = read("catalog/coverage.json")["counts"]
classes = Counter(c.get("clase") or "unclassified" for c in by_id.values())
assert set(classes) <= {"sabemos", "inferimos", "no-sabemos", "unclassified"}
assert len(cards) == len(by_id) == coverage["source_cards"]
assert classes["unclassified"] == coverage["source_cards_without_class"]
assert {k: v for k, v in classes.items() if k != "unclassified"} == coverage["source_cards_by_class"]
assert by_id["uec"]["title"] == "El reloj de la expansión"
assert by_id["uec"]["clase"] == "inferimos"
glossary = read("catalog/glossary.json")
assert len(glossary) == coverage["glossary_terms"]
assert len({g["term"] for g in glossary}) == len(glossary)
for term in glossary:
    assert term["term"] and term["definition"]
    assert set(term.get("source_card_ids", [])) <= by_id.keys()
print(json.dumps({"result": "PASS", "historical_cards": 87,
                  "current_cards": len(cards), "glossary_terms": len(glossary),
                  "recorded_classes": dict(classes)}))
