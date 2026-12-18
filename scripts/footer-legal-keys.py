import json, io

footer = {
 'en': {
   'legalEntity': 'ITOOL Ltd is a software company providing CV-building and job-matching services to registered job seekers and employers.',
   'trademark': 'ITOOL and the ITOOL logo are trademarks of ITOOL Ltd. Unauthorized use of this platform or its content is prohibited.',
 },
 'es': {
   'legalEntity': 'ITOOL Ltd es una empresa de software que ofrece servicios de creación de CV y emparejamiento de empleo a candidatos y empresas registradas.',
   'trademark': 'ITOOL y el logotipo de ITOOL son marcas registradas de ITOOL Ltd. El uso no autorizado de esta plataforma o su contenido está prohibido.',
 },
 'fr': {
   'legalEntity': 'ITOOL Ltd est une société de logiciels fournissant des services de création de CV et de matching emploi aux candidats et employeurs inscrits.',
   'trademark': 'ITOOL et le logo ITOOL sont des marques déposées d’ITOOL Ltd. Toute utilisation non autorisée de cette plateforme ou de son contenu est interdite.',
 },
 'de': {
   'legalEntity': 'ITOOL Ltd ist ein Softwareunternehmen, das registrierten Bewerbern und Arbeitgebern Lebenslauf- und Job-Matching-Dienste anbietet.',
   'trademark': 'ITOOL und das ITOOL-Logo sind Marken der ITOOL Ltd. Die unbefugte Nutzung dieser Plattform oder ihrer Inhalte ist untersagt.',
 },
 'ar': {
   'legalEntity': 'ITOOL Ltd شركة برمجيات تقدم خدمات إنشاء السير الذاتية ومطابقة الوظائف للباحثين عن عمل وأصحاب العمل المسجلين.',
   'trademark': 'ITOOL وشعار ITOOL علامتان تجاريتان لشركة ITOOL Ltd. يُحظر أي استخدام غير مصرح به لهذه المنصة أو محتواها.',
 },
}

for loc in ['en', 'es', 'fr', 'de', 'ar']:
    p = f'messages/{loc}.json'
    d = json.load(io.open(p, encoding='utf-8'))
    d['Footer'].update(footer[loc])
    json.dump(d, io.open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print(loc, 'ok')
