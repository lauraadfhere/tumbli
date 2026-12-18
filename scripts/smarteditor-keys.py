import json, io

KEYS = {
    'en': {
        'exportPdf': 'Print / PDF',
        'exportDoc': 'Word document',
        'exportTxt': 'Plain text',
        'toolBullet': 'Insert bullet',
        'toolDash': 'Insert dash',
        'toolMetric': 'Insert metric placeholder',
        'toolVerbs': 'Action verbs',
        'aiSuggest': 'AI suggests',
    },
    'es': {
        'exportPdf': 'Imprimir / PDF',
        'exportDoc': 'Documento Word',
        'exportTxt': 'Texto plano',
        'toolBullet': 'Insertar viñeta',
        'toolDash': 'Insertar guion',
        'toolMetric': 'Insertar marcador de métrica',
        'toolVerbs': 'Verbos de acción',
        'aiSuggest': 'Sugerencias IA',
    },
    'fr': {
        'exportPdf': 'Imprimer / PDF',
        'exportDoc': 'Document Word',
        'exportTxt': 'Texte brut',
        'toolBullet': 'Insérer une puce',
        'toolDash': 'Insérer un tiret',
        'toolMetric': 'Insérer une métrique',
        'toolVerbs': 'Verbes d’action',
        'aiSuggest': 'Suggestions IA',
    },
    'de': {
        'exportPdf': 'Drucken / PDF',
        'exportDoc': 'Word-Dokument',
        'exportTxt': 'Reiner Text',
        'toolBullet': 'Aufzählung einfügen',
        'toolDash': 'Gedankenstrich einfügen',
        'toolMetric': 'Kennzahl einfügen',
        'toolVerbs': 'Aktionsverben',
        'aiSuggest': 'KI-Vorschläge',
    },
    'ar': {
        'exportPdf': 'طباعة / PDF',
        'exportDoc': 'مستند Word',
        'exportTxt': 'نص عادي',
        'toolBullet': 'إدراج تعداد نقطي',
        'toolDash': 'إدراج شرطة',
        'toolMetric': 'إدراج مؤشر كمي',
        'toolVerbs': 'أفعال إنجاز',
        'aiSuggest': 'اقتراحات الذكاء الاصطناعي',
    },
}

for loc, keys in KEYS.items():
    p = f'messages/{loc}.json'
    d = json.load(io.open(p, encoding='utf-8'))
    d.setdefault('Editor', {}).update(keys)
    json.dump(d, io.open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print(loc, 'ok')
