import json, io

KEYS = {
'en': {
 'chatTitle': 'Chat to CV',
 'chatSub': 'Answer 2 questions — get a ready CV',
 'chatQ1': "Hi! I'll build your CV. First — what's your full name and the job you want? (e.g. Ahmed Benali - Full-Stack Developer)",
 'chatQ2': "Nice to meet you, {name}! Now describe yourself — paste an existing resume or write freely about your experience, education and skills.",
 'chatPh1': 'Your name and desired job…',
 'chatPh2': 'Paste your details or describe your background…',
 'chatBuilding': 'Building your CV…',
 'chatCvTitle': "{name}'s CV",
 'orPick': 'or pick a ready-made template',
},
'es': {
 'chatTitle': 'Chat a CV',
 'chatSub': 'Responde 2 preguntas — obtén un CV listo',
 'chatQ1': '¡Hola! Crearé tu CV. Primero — ¿cuál es tu nombre completo y el empleo que buscas? (ej. Ahmed Benali - Desarrollador Full-Stack)',
 'chatQ2': '¡Encantado, {name}! Ahora descríbete — pega un currículum existente o escribe libremente sobre tu experiencia, educación y habilidades.',
 'chatPh1': 'Tu nombre y empleo deseado…',
 'chatPh2': 'Pega tus datos o describe tu trayectoria…',
 'chatBuilding': 'Creando tu CV…',
 'chatCvTitle': 'CV de {name}',
 'orPick': 'o elige una plantilla lista',
},
'fr': {
 'chatTitle': 'Chat vers CV',
 'chatSub': 'Répondez à 2 questions — obtenez un CV prêt',
 'chatQ1': "Bonjour ! Je vais créer votre CV. D'abord — quel est votre nom complet et le poste recherché ? (ex. Ahmed Benali - Développeur Full-Stack)",
 'chatQ2': "Enchanté, {name} ! Maintenant décrivez-vous — collez un CV existant ou écrivez librement votre expérience, formation et compétences.",
 'chatPh1': 'Votre nom et poste souhaité…',
 'chatPh2': 'Collez vos infos ou décrivez votre parcours…',
 'chatBuilding': 'Création de votre CV…',
 'chatCvTitle': 'CV de {name}',
 'orPick': 'ou choisissez un modèle prêt',
},
'de': {
 'chatTitle': 'Chat zum CV',
 'chatSub': '2 Fragen beantworten — fertiger Lebenslauf',
 'chatQ1': 'Hallo! Ich erstelle deinen Lebenslauf. Zuerst — wie ist dein vollständiger Name und welcher Job? (z.B. Ahmed Benali - Full-Stack-Entwickler)',
 'chatQ2': 'Schön, {name}! Beschreibe dich jetzt — füge einen vorhandenen Lebenslauf ein oder schreibe frei über Erfahrung, Ausbildung und Skills.',
 'chatPh1': 'Dein Name und Wunschjob…',
 'chatPh2': 'Details einfügen oder Werdegang beschreiben…',
 'chatBuilding': 'Lebenslauf wird erstellt…',
 'chatCvTitle': 'CV von {name}',
 'orPick': 'oder wähle eine fertige Vorlage',
},
'ar': {
 'chatTitle': 'محادثة إلى سيرة ذاتية',
 'chatSub': 'أجب عن سؤالين — واحصل على سيرة جاهزة',
 'chatQ1': 'مرحباً! سأنشئ سيرتك الذاتية. أولاً — ما اسمك الكامل والوظيفة التي تريدها؟ (مثال: أحمد بن علي - مطور ويب)',
 'chatQ2': 'تشرفت بك يا {name}! الآن صف نفسك — الصق سيرة موجودة أو اكتب بحرية عن خبرتك وتعليمك ومهاراتك.',
 'chatPh1': 'اسمك والوظيفة المطلوبة…',
 'chatPh2': 'الصق بياناتك أو صف خلفيتك…',
 'chatBuilding': 'جارٍ إنشاء سيرتك الذاتية…',
 'chatCvTitle': 'سيرة {name}',
 'orPick': 'أو اختر قالباً جاهزاً',
},
}

for loc, keys in KEYS.items():
    p = f'messages/{loc}.json'
    d = json.load(open(p, encoding='utf-8'))
    d['CvNew'].update(keys)
    json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print(loc, 'ok')
