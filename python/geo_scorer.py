"""Calcul des scores GEO sur les 5 axes et par LLM."""
import re
import random
from datetime import datetime, timezone
from dateutil import parser as date_parser


def calculate_geo_scores(page: dict) -> tuple[dict, dict, dict]:
    axes = {}
    details = {}
    signaux = {}

    for key, fn in [
        ("citations", _score_citations),
        ("autorite",  _score_autorite),
        ("fraicheur", _score_fraicheur),
        ("schema",    _score_schema),
        ("eeat",      _score_eeat),
    ]:
        score, detail, sig = fn(page)
        axes[key] = score
        details[key] = detail
        signaux[key] = sig

    global_score = round(sum(axes.values()) / len(axes))
    llms = _llm_scores(axes)

    return {"axes": axes, "llms": llms, "global": global_score}, details, signaux


def _score_citations(p: dict) -> tuple[int, str, dict]:
    sig = {}
    score = 0

    ext = len(p.get("links_external", []))
    score += min(30, ext * 5)
    sig["liens_externes"] = ext

    nums = len(p.get("numbers_stats", []))
    score += min(25, nums * 4)
    sig["statistiques"] = nums

    bqs = len(p.get("blockquotes", []))
    score += min(20, bqs * 7)
    sig["citations_directes"] = bqs

    if p.get("citations_refs"):
        score += 15
        sig["references_bibliographiques"] = True

    if p.get("faq_signals"):
        score += 10
        sig["section_faq"] = True

    wc = p.get("word_count", 0)
    if wc > 1500:
        score += 10
    elif wc > 800:
        score += 5
    sig["nombre_mots"] = wc

    score = min(100, score)
    return score, f"Citations {score}/100 — liens ext: {ext}, stats: {nums}, blockquotes: {bqs}", sig


def _score_autorite(p: dict) -> tuple[int, str, dict]:
    sig = {}
    score = 0

    if p.get("about_signals"):
        score += 20
        sig["page_a_propos"] = True

    author = p.get("author_info", {})
    if author.get("name"):
        score += 20
        sig["auteur_identifie"] = author["name"]
    if author.get("schema"):
        score += 10
        sig["schema_auteur"] = True

    og = p.get("og_tags", {})
    if og.get("og:site_name"):
        score += 10
        sig["nom_site"] = og["og:site_name"]

    int_links = len(p.get("links_internal", []))
    score += min(20, int_links * 2)
    sig["liens_internes"] = int_links

    if p.get("https"):
        score += 15
        sig["https"] = True

    text = p.get("text_content", "").lower()
    expertise_terms = ["expert", "spécialiste", "certifié", "diplômé", "expérience", "professionnel", "accrédité"]
    count = sum(1 for t in expertise_terms if t in text)
    score += min(15, count * 3)
    sig["termes_expertise"] = count

    score = min(100, score)
    return score, f"Autorité {score}/100 — HTTPS: {p.get('https')}, auteur: {bool(author.get('name'))}", sig


def _score_fraicheur(p: dict) -> tuple[int, str, dict]:
    sig = {}
    score = 0
    now = datetime.now(timezone.utc)

    dates = p.get("article_dates", {})
    pub_str = dates.get("datePublished") or dates.get("article:published_time")
    mod_str = dates.get("dateModified")  or dates.get("article:modified_time")

    if pub_str:
        try:
            pub = date_parser.parse(pub_str)
            if pub.tzinfo is None:
                pub = pub.replace(tzinfo=timezone.utc)
            days = (now - pub).days
            sig["date_publication"] = pub_str
            sig["age_jours"] = days
            score += 25
            if days <= 90:
                score += 40
            elif days <= 180:
                score += 30
            elif days <= 365:
                score += 20
            elif days <= 730:
                score += 10
            else:
                score += 3
        except Exception:
            score += 10

    if mod_str and mod_str != pub_str:
        score += 20
        sig["date_modification"] = mod_str

    if not pub_str and not mod_str:
        years = re.findall(r"\b(202[3-9]|2026)\b", p.get("text_content", ""))
        if years:
            score += 15
            sig["annees_recentes"] = list(set(years))
        else:
            score = max(score, 20)
            sig["date_non_trouvee"] = True

    score = min(100, score)
    return score, f"Fraîcheur {score}/100 — date pub: {bool(pub_str)}, modif: {bool(mod_str)}", sig


def _score_schema(p: dict) -> tuple[int, str, dict]:
    sig = {}
    score = 0

    types = p.get("schema_types", [])
    if types:
        score += 40
        sig["types_schema"] = types
        if len(types) > 2:
            score += 10

    if p.get("json_ld_data"):
        score += 15
        sig["json_ld"] = True

    og_count = len([v for v in p.get("og_tags", {}).values() if v])
    score += min(20, og_count * 4)
    sig["open_graph_tags"] = og_count

    if p.get("twitter_tags"):
        score += 10
        sig["twitter_cards"] = True

    valuable = {"Article", "FAQPage", "HowTo", "NewsArticle", "BlogPosting",
                "Product", "Organization", "LocalBusiness", "Review", "Event"}
    hits = [t for t in types if t in valuable]
    if hits:
        score += 15
        sig["schemas_valeur"] = hits

    score = min(100, score)
    return score, f"Données structurées {score}/100 — types: {len(types)}, JSON-LD: {bool(p.get('json_ld_data'))}", sig


def _score_eeat(p: dict) -> tuple[int, str, dict]:
    sig = {}
    score = 0

    author = p.get("author_info", {})
    if author.get("name"):
        score += 20
        sig["auteur_nomme"] = True

    if p.get("about_signals"):
        score += 15
        sig["page_a_propos"] = True

    if p.get("contact_signals"):
        score += 15
        sig["contact"] = True

    if p.get("privacy_signals"):
        score += 10
        sig["mentions_legales"] = True

    if p.get("https"):
        score += 10
        sig["https"] = True

    if p.get("citations_refs"):
        score += 15
        sig["sources_citees"] = True

    text = p.get("text_content", "").lower()
    trust = ["certifié", "accrédité", "reconnu", "primé", "agréé", "garantie", "témoignage", "avis clients"]
    count = sum(1 for t in trust if t in text)
    score += min(15, count * 3)
    sig["signaux_confiance"] = count

    score = min(100, score)
    return score, f"E-E-A-T {score}/100 — auteur: {bool(author.get('name'))}, contact: {p.get('contact_signals')}", sig


def _llm_scores(axes: dict) -> dict:
    weights = {
        "chatgpt":   {"citations": 0.30, "autorite": 0.25, "fraicheur": 0.15, "schema": 0.15, "eeat": 0.15},
        "gemini":    {"citations": 0.20, "autorite": 0.20, "fraicheur": 0.20, "schema": 0.25, "eeat": 0.15},
        "perplexity":{"citations": 0.35, "autorite": 0.20, "fraicheur": 0.25, "schema": 0.10, "eeat": 0.10},
    }
    result = {}
    for llm, w in weights.items():
        random.seed(hash(llm) % 100)
        base = sum(axes[k] * v for k, v in w.items())
        noise = random.uniform(-2, 2)
        result[llm] = {
            "valeur": min(100, max(0, round(base + noise))),
            "details": {"focus": list(sorted(w, key=lambda k: -w[k]))[:2]},
        }
    return result
