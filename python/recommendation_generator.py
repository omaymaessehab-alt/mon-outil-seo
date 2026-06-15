"""Génération de recommandations GEO (IA ou règles métier)."""
import os
import json
import logging

logger = logging.getLogger(__name__)

BANK = {
    "citations": [
        {
            "titre": "Intégrer des données factuelles et statistiques",
            "description": (
                "Enrichissez chaque article avec au moins 3 à 5 statistiques récentes, chiffres clés ou études de marché. "
                "Les LLMs priorisent fortement les sources qui citent des données vérifiables et quantifiées. "
                "Ajoutez une section 'Sources' avec des liens vers des publications reconnues."
            ),
            "priorite": "elevee", "impact": "eleve", "axe": "citations",
        },
        {
            "titre": "Créer des sections FAQ structurées",
            "description": (
                "Ajoutez une section FAQ en bas de vos contenus clés en répondant directement aux questions fréquentes de votre audience. "
                "Utilisez le balisage FAQPage Schema.org pour faciliter l'extraction par les LLMs. "
                "Chaque réponse doit être concise (2-3 phrases) et factuelle."
            ),
            "priorite": "elevee", "impact": "eleve", "axe": "citations",
        },
    ],
    "autorite": [
        {
            "titre": "Renforcer les pages auteur et À propos",
            "description": (
                "Créez des biographies d'auteur détaillées incluant photo, certifications, expériences et liens LinkedIn. "
                "Complétez votre page 'À propos' avec l'histoire de l'entreprise, les chiffres clés et les partenaires reconnus. "
                "Les LLMs évaluent ces signaux pour estimer la crédibilité de la source."
            ),
            "priorite": "elevee", "impact": "eleve", "axe": "autorite",
        },
        {
            "titre": "Développer une stratégie de link building qualitatif",
            "description": (
                "Obtenez des backlinks provenant de médias sectoriels et de publications académiques reconnus par les LLMs. "
                "Publiez des articles invités sur des plateformes à haute autorité. "
                "Créez des études originales ou des infographies qui incitent naturellement à la citation."
            ),
            "priorite": "moyenne", "impact": "eleve", "axe": "autorite",
        },
    ],
    "fraicheur": [
        {
            "titre": "Ajouter les métadonnées de date (JSON-LD)",
            "description": (
                "Implémentez datePublished et dateModified dans votre JSON-LD ainsi que les balises "
                "article:published_time et article:modified_time dans vos meta. "
                "Cela permet aux LLMs d'évaluer précisément la fraîcheur et de prioriser votre contenu dans leurs réponses."
            ),
            "priorite": "elevee", "impact": "moyen", "axe": "fraicheur",
        },
        {
            "titre": "Mettre en place un calendrier de mise à jour des contenus",
            "description": (
                "Établissez un cycle de révision trimestriel pour vos 10 contenus les plus importants. "
                "Actualisez les statistiques, ajoutez les nouvelles études de l'année et signalez la date de mise à jour. "
                "Les LLMs pénalisent fortement les contenus non mis à jour depuis plus de 18 mois."
            ),
            "priorite": "moyenne", "impact": "eleve", "axe": "fraicheur",
        },
    ],
    "schema": [
        {
            "titre": "Implémenter le balisage JSON-LD Schema.org",
            "description": (
                "Ajoutez du JSON-LD approprié pour chaque type de page : Article pour vos contenus éditoriaux, "
                "FAQPage pour les FAQ, Organization sur la page d'accueil, Product pour vos offres. "
                "Le format JSON-LD est recommandé par Google et directement interprétable par les LLMs."
            ),
            "priorite": "elevee", "impact": "eleve", "axe": "schema",
        },
        {
            "titre": "Optimiser les balises Open Graph et Twitter Cards",
            "description": (
                "Assurez-vous que toutes vos pages ont og:title, og:description, og:image et twitter:card correctement remplis. "
                "Ces métadonnées aident les moteurs génératifs à comprendre le contexte et la valeur de vos pages. "
                "Testez vos implémentations via le Rich Results Test de Google."
            ),
            "priorite": "moyenne", "impact": "moyen", "axe": "schema",
        },
    ],
    "eeat": [
        {
            "titre": "Démontrer l'expertise avec des preuves concrètes",
            "description": (
                "Intégrez des certifications, prix, études de cas et témoignages clients vérifiables dans vos pages. "
                "Mentionnez les années d'expérience, les clients notables et les chiffres de résultats obtenus. "
                "Les LLMs accordent un poids très élevé aux signaux E-E-A-T pour valider la citabilité d'une source."
            ),
            "priorite": "elevee", "impact": "eleve", "axe": "eeat",
        },
        {
            "titre": "Améliorer les signaux de confiance du site",
            "description": (
                "Ajoutez une page Mentions légales et Politique de confidentialité complètes. "
                "Affichez les informations de contact (adresse, téléphone, email) sur toutes les pages. "
                "Ces signaux de confiance sont des indicateurs E-E-A-T évalués par les modèles génératifs."
            ),
            "priorite": "moyenne", "impact": "moyen", "axe": "eeat",
        },
    ],
}


def generate_recommendations(scores: dict, signaux: dict, url: str) -> list[dict]:
    api_key = os.environ.get("ANTHROPIC_API_KEY", "")
    if api_key and api_key not in ("your_anthropic_api_key_here", "your_key_here"):
        try:
            return _ai_recommendations(scores, signaux, url, api_key)
        except Exception as e:
            logger.warning("Anthropic API indisponible: %s — fallback règles métier", e)

    return _rule_based(scores)


def _ai_recommendations(scores: dict, signaux: dict, url: str, api_key: str) -> list[dict]:
    import anthropic

    client = anthropic.Anthropic(api_key=api_key)

    axes_txt = "\n".join(
        f"- {k.capitalize()}: {v}/100"
        for k, v in scores["axes"].items()
    )
    llm_txt = "\n".join(
        f"- {k.upper()}: {v['valeur']}/100"
        for k, v in scores["llms"].items()
    )

    prompt = f"""Tu es un expert en GEO (Generative Engine Optimization).
Analyse les scores suivants pour {url} et génère exactement 5 recommandations concrètes.

SCORES PAR AXE:
{axes_txt}

SCORES PAR LLM:
{llm_txt}

Réponds UNIQUEMENT en JSON valide:
{{
  "recommandations": [
    {{
      "titre": "...",
      "description": "... (2-3 phrases concrètes et actionnables)",
      "priorite": "elevee|moyenne|faible",
      "impact": "eleve|moyen|faible",
      "axe": "citations|autorite|fraicheur|schema|eeat"
    }}
  ]
}}

Priorise les axes avec les scores les plus faibles. Sois très précis et actionnable."""

    msg = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=1500,
        messages=[{"role": "user", "content": prompt}],
    )

    content = msg.content[0].text
    start, end = content.find("{"), content.rfind("}") + 1
    if start >= 0 and end > start:
        return json.loads(content[start:end]).get("recommandations", [])

    return _rule_based(scores)


def _rule_based(scores: dict) -> list[dict]:
    sorted_axes = sorted(scores["axes"].items(), key=lambda x: x[1])
    selected = []
    for axe, _ in sorted_axes:
        for rec in BANK.get(axe, []):
            if rec not in selected and len(selected) < 5:
                selected.append(rec)
                break
    for axe, _ in sorted_axes:
        for rec in BANK.get(axe, []):
            if rec not in selected and len(selected) < 5:
                selected.append(rec)
    return selected[:5]
