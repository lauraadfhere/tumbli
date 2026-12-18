import json, io

dash = {
 'en': {'pts': 'pts', 'postJobCost': '−{n} pts'},
 'es': {'pts': 'pts', 'postJobCost': '−{n} pts'},
 'fr': {'pts': 'pts', 'postJobCost': '−{n} pts'},
 'de': {'pts': 'Pkt.', 'postJobCost': '−{n} Pkt.'},
 'ar': {'pts': 'نقطة', 'postJobCost': '−{n} نقطة'},
}

landing = {
 'en': {'trustLabel': 'Excellent', 'trustScore': '4.8 out of 5', 'trustReviews': '28,452 reviews on Trustpilot'},
 'es': {'trustLabel': 'Excelente', 'trustScore': '4,8 de 5', 'trustReviews': '28.452 opiniones en Trustpilot'},
 'fr': {'trustLabel': 'Excellent', 'trustScore': '4,8 sur 5', 'trustReviews': '28 452 avis sur Trustpilot'},
 'de': {'trustLabel': 'Hervorragend', 'trustScore': '4,8 von 5', 'trustReviews': '28.452 Bewertungen auf Trustpilot'},
 'ar': {'trustLabel': 'ممتاز', 'trustScore': '4.8 من 5', 'trustReviews': '28,452 تقييمًا على Trustpilot'},
}

footer = {
 'en': {'tagline': 'ITOOL — the CV builder and job-matching platform for job seekers and employers.'},
 'es': {'tagline': 'ITOOL — la plataforma de creación de CV y empleo para candidatos y empresas.'},
 'fr': {'tagline': 'ITOOL — la plateforme de CV et de matching emploi pour candidats et employeurs.'},
 'de': {'tagline': 'ITOOL — die Plattform für Lebensläufe und Job-Matching für Bewerber und Arbeitgeber.'},
 'ar': {'tagline': 'ITOOL — منصة إنشاء السير الذاتية ومطابقة الوظائف للباحثين عن عمل وأصحاب العمل.'},
}

for loc in ['en', 'es', 'fr', 'de', 'ar']:
    p = f'messages/{loc}.json'
    d = json.load(io.open(p, encoding='utf-8'))
    d['Dashboard'].update(dash[loc])
    d['Landing'].update(landing[loc])
    d['Footer'].update(footer[loc])
    json.dump(d, io.open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print(loc, 'ok')
