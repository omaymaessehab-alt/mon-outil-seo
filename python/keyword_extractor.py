"""Extraction des mots-clés et bigrammes significatifs."""
import re
from collections import Counter

STOP_FR = {
    "le","la","les","un","une","des","de","du","et","en","à","au","aux",
    "ce","se","sa","son","ses","mon","ma","mes","ton","ta","tes","notre",
    "votre","leur","leurs","il","elle","ils","elles","nous","vous","je","tu",
    "que","qui","quoi","dont","où","mais","ou","donc","or","ni","car",
    "pour","par","sur","sous","dans","avec","sans","entre","vers","chez",
    "plus","moins","très","bien","aussi","même","tout","tous","toute","toutes",
    "être","avoir","faire","dit","est","sont","ont","pas","ne","se","ya",
    "this","that","the","and","or","is","are","was","were","be","been",
    "has","have","had","do","does","did","will","would","could","should",
    "may","might","must","can","a","an","to","of","in","on","at","by",
    "for","with","about","as","into","from","up","if","its","it","their",
}


def extract_keywords(text: str, title: str = "", max_kw: int = 20) -> list[dict]:
    combined = f"{title} {title} {text}"

    words = re.findall(r"\b[a-zA-ZÀ-ÿ-ɏ]{4,}\b", combined.lower())
    words_clean = [w for w in words if w not in STOP_FR]
    freq = Counter(words_clean)

    word_list = re.findall(r"\b[a-zA-ZÀ-ÿ-ɏ]{3,}\b", combined.lower())
    bigrams = [
        f"{word_list[i]} {word_list[i+1]}"
        for i in range(len(word_list) - 1)
        if word_list[i] not in STOP_FR and word_list[i+1] not in STOP_FR
    ]
    bigram_freq = Counter(bigrams)

    max_f = max(freq.values()) if freq else 1
    keywords = []

    for bg, f in bigram_freq.most_common(8):
        if f >= 2:
            keywords.append({"mot": bg, "frequence": f, "pertinence": round(min(1.0, f / max_f * 1.5), 2)})

    for w, f in freq.most_common(max_kw * 2):
        if len(keywords) >= max_kw:
            break
        if not any(w in kw["mot"] for kw in keywords):
            pert = f / max_f
            if pert > 0.08:
                keywords.append({"mot": w, "frequence": f, "pertinence": round(pert, 2)})

    keywords.sort(key=lambda x: -x["pertinence"])
    return keywords[:max_kw]
