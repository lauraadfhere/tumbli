import json, io

KEYS = {
    'en': {
        'faqSub': 'Everything you need to know about plans, billing and posting jobs.',
        'faq4q': 'How do job posting points work?',
        'faq4a': 'Companies start with 2,000 points and each job post costs 50. Job seekers receive 200 points to get started. Your balance is always visible on the dashboard.',
        'faq5q': 'Can I get a refund?',
        'faq5a': 'Yes — if a plan is not right for you, contact us within 14 days and we will refund the current billing period. See our refund policy for details.',
        'faq6q': 'Will my CV pass ATS screening?',
        'faq6a': 'Our templates are single-column and ATS-safe, and the built-in ATS Check scores your CV against a job description before you apply.',
        'faqContact': 'Still have questions?',
        'faqContactCta': 'Talk to us',
    },
    'es': {
        'faqSub': 'Todo lo que necesitas saber sobre planes, facturación y publicación de empleos.',
        'faq4q': '¿Cómo funcionan los puntos para publicar empleos?',
        'faq4a': 'Las empresas comienzan con 2.000 puntos y cada publicación cuesta 50. Los candidatos reciben 200 puntos para empezar. Tu saldo siempre está visible en el panel.',
        'faq5q': '¿Puedo pedir un reembolso?',
        'faq5a': 'Sí — si un plan no te convence, contáctanos dentro de los 14 días y te devolveremos el período de facturación actual. Consulta nuestra política de reembolso.',
        'faq6q': '¿Mi CV pasará los filtros ATS?',
        'faq6a': 'Nuestras plantillas son de una columna y aptas para ATS, y el ATS Check integrado puntúa tu CV contra la descripción del puesto antes de postular.',
        'faqContact': '¿Aún tienes preguntas?',
        'faqContactCta': 'Habla con nosotros',
    },
    'fr': {
        'faqSub': 'Tout ce qu’il faut savoir sur les plans, la facturation et la publication d’offres.',
        'faq4q': 'Comment fonctionnent les points de publication ?',
        'faq4a': 'Les entreprises démarrent avec 2 000 points et chaque offre coûte 50. Les candidats reçoivent 200 points pour commencer. Votre solde est toujours visible sur le tableau de bord.',
        'faq5q': 'Puis-je être remboursé ?',
        'faq5a': 'Oui — si un plan ne vous convient pas, contactez-nous sous 14 jours et nous remboursons la période de facturation en cours. Voir notre politique de remboursement.',
        'faq6q': 'Mon CV passera-t-il les filtres ATS ?',
        'faq6a': 'Nos modèles sont mono-colonne et compatibles ATS, et le ATS Check intégré évalue votre CV par rapport à l’offre avant de postuler.',
        'faqContact': 'Encore des questions ?',
        'faqContactCta': 'Contactez-nous',
    },
    'de': {
        'faqSub': 'Alles Wichtige zu Tarifen, Abrechnung und dem Veröffentlichen von Stellen.',
        'faq4q': 'Wie funktionieren die Punkte für Stellenanzeigen?',
        'faq4a': 'Unternehmen starten mit 2.000 Punkten, jede Anzeige kostet 50. Bewerber erhalten 200 Punkte zum Start. Dein Kontostand ist jederzeit im Dashboard sichtbar.',
        'faq5q': 'Kann ich eine Rückerstattung erhalten?',
        'faq5a': 'Ja — wenn ein Tarif nicht passt, kontaktiere uns innerhalb von 14 Tagen und wir erstatten den laufenden Abrechnungszeitraum. Details in unserer Rückerstattungsrichtlinie.',
        'faq6q': 'Besteht mein Lebenslauf die ATS-Prüfung?',
        'faq6a': 'Unsere Vorlagen sind einspaltig und ATS-sicher, und der integrierte ATS-Check bewertet deinen Lebenslauf gegen die Stellenbeschreibung, bevor du dich bewirbst.',
        'faqContact': 'Noch Fragen?',
        'faqContactCta': 'Sprich mit uns',
    },
    'ar': {
        'faqSub': 'كل ما تحتاج معرفته عن الخطط والفوترة ونشر الوظائف.',
        'faq4q': 'كيف تعمل نقاط نشر الوظائف؟',
        'faq4a': 'تبدأ الشركات بـ 2000 نقطة وتكلف كل وظيفة 50 نقطة. يحصل الباحثون عن عمل على 200 نقطة للبدء. رصيدك ظاهر دائمًا في لوحة التحكم.',
        'faq5q': 'هل يمكنني استرداد أموالي؟',
        'faq5a': 'نعم — إذا لم تكن الخطة مناسبة، تواصل معنا خلال 14 يومًا وسنسترد فترة الفوترة الحالية. راجع سياسة الاسترداد للتفاصيل.',
        'faq6q': 'هل سيجتاز سيرتي الذاتية فحص أنظمة ATS؟',
        'faq6a': 'قوالبنا أحادية العمود ومتوافقة مع ATS، وأداة ATS Check المدمجة تقيّم سيرتك مقابل وصف الوظيفة قبل التقديم.',
        'faqContact': 'ما زالت لديك أسئلة؟',
        'faqContactCta': 'تحدث معنا',
    },
}

for loc, keys in KEYS.items():
    path = f'messages/{loc}.json'
    d = json.load(io.open(path, encoding='utf-8'))
    d.setdefault('Pricing', {}).update(keys)
    json.dump(d, io.open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print(loc, 'ok', len(keys))
