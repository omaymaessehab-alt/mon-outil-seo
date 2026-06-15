#!/usr/bin/env python3
"""Point d'entrée du moteur d'analyse GEO."""
import sys
import json
import logging

logging.basicConfig(level=logging.WARNING, stream=sys.stderr)


def main():
    if len(sys.argv) < 2:
        print(json.dumps({"error": "URL manquante"}))
        sys.exit(1)

    url = sys.argv[1]

    from scraper import scrape_url
    from geo_scorer import calculate_geo_scores
    from keyword_extractor import extract_keywords
    from recommendation_generator import generate_recommendations

    try:
        page_data = scrape_url(url)
    except Exception as e:
        print(json.dumps({"error": f"Erreur de scraping: {str(e)}"}))
        sys.exit(1)

    scores, details, signaux = calculate_geo_scores(page_data)
    mots_cles = extract_keywords(page_data["text_content"], page_data["title"])
    recommandations = generate_recommendations(scores, signaux, url)

    result = {
        "url": url,
        "meta": {
            "title": page_data.get("title", ""),
            "description": page_data.get("meta_description", ""),
        },
        "scores": scores,
        "details": details,
        "signaux": signaux,
        "recommandations": recommandations,
        "mots_cles": mots_cles,
    }

    print(json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    main()
