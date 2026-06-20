"""Scraping de pages web pour l'analyse GEO."""
import re
import json
import logging
import requests
from bs4 import BeautifulSoup
from urllib.parse import urljoin, urlparse

logger = logging.getLogger(__name__)

HEADERS_BOT = {
    "User-Agent": (
        "Mozilla/5.0 (compatible; GEOAnalyzer/1.0; +https://geo-analyzer.io/bot) "
        "AppleWebKit/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "fr-FR,fr;q=0.9,en;q=0.8",
}

HEADERS_BROWSER = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7",
    "Accept-Encoding": "gzip, deflate, br",
    "Connection": "keep-alive",
    "Upgrade-Insecure-Requests": "1",
    "Sec-Fetch-Dest": "document",
    "Sec-Fetch-Mode": "navigate",
    "Sec-Fetch-Site": "none",
    "Sec-Fetch-User": "?1",
    "Cache-Control": "max-age=0",
}


def _fetch(url: str, timeout: int) -> requests.Response:
    """Tente le scraping avec headers bot, puis browser si 403."""
    for headers in (HEADERS_BOT, HEADERS_BROWSER):
        try:
            resp = requests.get(url, headers=headers, timeout=timeout, allow_redirects=True)
            if resp.status_code == 403 and headers is HEADERS_BOT:
                continue  # réessaie avec les headers browser
            resp.raise_for_status()
            return resp
        except requests.exceptions.SSLError:
            resp = requests.get(url, headers=headers, timeout=timeout, verify=False, allow_redirects=True)
            if resp.status_code == 403 and headers is HEADERS_BOT:
                continue
            resp.raise_for_status()
            return resp
        except requests.exceptions.HTTPError as e:
            if e.response is not None and e.response.status_code == 403 and headers is HEADERS_BOT:
                continue
            code = e.response.status_code if e.response is not None else "?"
            if code == 403:
                raise RuntimeError(
                    f"Le site bloque les accès automatisés (403 Forbidden). "
                    f"Essayez avec une URL de page spécifique plutôt que la page d'accueil."
                ) from e
            raise RuntimeError(f"Erreur HTTP {code} lors du scraping de {url}") from e
    raise RuntimeError(f"Accès refusé (403 Forbidden) sur {url}")


def scrape_url(url: str, timeout: int = 15) -> dict:
    resp = _fetch(url, timeout)

    soup = BeautifulSoup(resp.text, "lxml")

    title = (soup.find("title") or soup.new_tag("t")).get_text(strip=True)

    meta_desc_tag = soup.find("meta", attrs={"name": re.compile(r"description", re.I)})
    meta_description = meta_desc_tag.get("content", "") if meta_desc_tag else ""

    for tag in soup(["script", "style", "nav", "footer", "header", "aside", "noscript"]):
        tag.decompose()

    raw_text = soup.get_text(separator=" ", strip=True)
    text_content = re.sub(r"\s+", " ", raw_text).strip()

    headings = {
        "h1": [h.get_text(strip=True) for h in soup.find_all("h1")],
        "h2": [h.get_text(strip=True) for h in soup.find_all("h2")],
        "h3": [h.get_text(strip=True) for h in soup.find_all("h3")],
    }

    parsed_base = urlparse(url)
    links_external, links_internal = [], []
    for a in soup.find_all("a", href=True):
        full = urljoin(url, a["href"])
        p = urlparse(full)
        if p.netloc and p.netloc != parsed_base.netloc:
            links_external.append(full)
        elif p.netloc == parsed_base.netloc:
            links_internal.append(full)

    json_ld_data = []
    for script in soup.find_all("script", type="application/ld+json"):
        try:
            json_ld_data.append(json.loads(script.string or "{}"))
        except Exception:
            pass

    schema_types = []
    for item in json_ld_data:
        if isinstance(item, dict):
            t = item.get("@type", "")
            schema_types.append(str(t) if t else "")

    og_tags = {
        m.get("property", ""): m.get("content", "")
        for m in soup.find_all("meta", property=re.compile(r"^og:", re.I))
    }
    twitter_tags = {
        m.get("name", ""): m.get("content", "")
        for m in soup.find_all("meta", attrs={"name": re.compile(r"^twitter:", re.I)})
    }

    author_info = {}
    meta_author = soup.find("meta", attrs={"name": re.compile(r"author", re.I)})
    if meta_author:
        author_info["name"] = meta_author.get("content", "")
    for item in json_ld_data:
        if isinstance(item, dict) and "author" in item:
            author_info["schema"] = item["author"]
            if isinstance(item["author"], dict):
                author_info["name"] = item["author"].get("name", author_info.get("name", ""))
            break

    article_dates = {}
    for m in soup.find_all("meta", property=re.compile(r"article:(published|modified)_time", re.I)):
        article_dates[m.get("property", "")] = m.get("content", "")
    for item in json_ld_data:
        if isinstance(item, dict):
            for key in ("datePublished", "dateModified"):
                if key in item:
                    article_dates[key] = item[key]

    blockquotes = [bq.get_text(strip=True) for bq in soup.find_all("blockquote")]

    numbers_stats = re.findall(
        r"\b\d+[\.,]?\d*\s*%|\b\d{1,3}(?:\s\d{3})*\b|\b\d+(?: millions?| milliards?| k€| €| \$)",
        text_content, re.I
    )

    return {
        "url": url,
        "title": title,
        "meta_description": meta_description,
        "text_content": text_content[:12000],
        "headings": headings,
        "links_external": links_external[:60],
        "links_internal": links_internal[:60],
        "json_ld_data": json_ld_data,
        "schema_types": [t for t in schema_types if t],
        "og_tags": og_tags,
        "twitter_tags": twitter_tags,
        "author_info": author_info,
        "article_dates": article_dates,
        "blockquotes": blockquotes,
        "numbers_stats": numbers_stats,
        "https": url.startswith("https://"),
        "contact_signals": bool(
            soup.find("a", href=re.compile(r"mailto:", re.I)) or
            soup.find(string=re.compile(r"contact|téléphone|phone", re.I))
        ),
        "privacy_signals": bool(
            soup.find("a", href=re.compile(r"privacy|confidentialit|politique", re.I)) or
            soup.find(string=re.compile(r"mentions légales|politique de confidentialité", re.I))
        ),
        "about_signals": bool(
            soup.find("a", href=re.compile(r"/about|/a-propos|/qui-sommes", re.I)) or
            soup.find(string=re.compile(r"à propos|qui sommes.nous|about us", re.I))
        ),
        "faq_signals": bool(
            soup.find(re.compile(r"faq", re.I)) or
            soup.find(string=re.compile(r"foire aux questions|questions fréquentes|FAQ", re.I)) or
            any("FAQPage" in t for t in schema_types)
        ),
        "citations_refs": bool(
            re.search(r"\[\d+\]|\(\d{4}\)|références|bibliographie|sources", text_content, re.I)
        ),
        "word_count": len(text_content.split()),
    }
