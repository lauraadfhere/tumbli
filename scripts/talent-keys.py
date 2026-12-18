import json

EN = {
 'postTitle':'Open to offers','postSub':'Publish your desired role — companies can discover you and send offers.',
 'role':'Desired role','rolePh':'e.g. Senior Frontend Engineer','field':'Field','skills':'Skills','skillsPh':'React, Node.js, Figma',
 'salMin':'Min salary','salMax':'Max salary','salCur':'Currency','location':'Location','locationPh':'Algiers, Remote','remoteOk':'Open to remote',
 'availability':'Availability','expYears':'Years of experience','cvLink':'Attach a CV','cvNone':'No CV attached','pitch':'Short pitch','pitchPh':'Tell companies what makes you a great hire',
 'saving':'Saving','savePost':'Save listing','publishPost':'Publish listing','statusOpen':'Open','statusPaused':'Paused',
 'offersIn':'Offers received','noOffers':'No offers yet — publish your listing to start receiving them.','aCompany':'A company',
 'of_pending':'Pending','of_accepted':'Accepted','of_declined':'Declined','accept':'Accept','decline':'Decline',
 'poolTitle':'Talent pool','poolSub':'Candidates open to offers — send them yours.','poolEmpty':'No candidates are open to offers yet.',
 'aSeeker':'Candidate','yearsExp':'{n} yrs exp','sendOffer':'Send an offer',
 'offerTitle':'Offer to {role}','offerJob':'Link to a job (optional)','offerJobNone':'No linked job','offerSalary':'Offered salary','offerSalaryPh':'e.g. EUR 55,000 / year',
 'offerMsg':'Message','offerMsgPh':'Introduce the role and why they are a fit','sending':'Sending','confirmOffer':'Send offer','cancel':'Cancel',
 'fldEng':'Engineering','fldDesign':'Design','fldData':'Data & AI','fldProd':'Product','fldMkt':'Marketing','fldSales':'Sales','fldFin':'Finance','fldHealth':'Healthcare','fldOps':'People & Ops','fldSup':'Support',
 'av_immediately':'Immediately','av_twoWeeks':'In 2 weeks','av_oneMonth':'In 1 month','av_negotiable':'Negotiable',
}
ES = {
 'postTitle':'Abierto a ofertas','postSub':'Publica tu rol deseado — las empresas pueden descubrirte y enviarte ofertas.',
 'role':'Rol deseado','rolePh':'Ej. Ingeniero Frontend Senior','field':'Sector','skills':'Habilidades','skillsPh':'React, Node.js, Figma',
 'salMin':'Salario mín.','salMax':'Salario máx.','salCur':'Moneda','location':'Ubicación','locationPh':'Argel, Remoto','remoteOk':'Acepto remoto',
 'availability':'Disponibilidad','expYears':'Años de experiencia','cvLink':'Adjuntar un CV','cvNone':'Sin CV adjunto','pitch':'Presentación breve','pitchPh':'Cuenta a las empresas por qué contratarte',
 'saving':'Guardando','savePost':'Guardar anuncio','publishPost':'Publicar anuncio','statusOpen':'Abierto','statusPaused':'Pausado',
 'offersIn':'Ofertas recibidas','noOffers':'Sin ofertas aún — publica tu anuncio para recibirlas.','aCompany':'Una empresa',
 'of_pending':'Pendiente','of_accepted':'Aceptada','of_declined':'Rechazada','accept':'Aceptar','decline':'Rechazar',
 'poolTitle':'Banco de talento','poolSub':'Candidatos abiertos a ofertas — envíales la tuya.','poolEmpty':'Aún no hay candidatos disponibles.',
 'aSeeker':'Candidato','yearsExp':'{n} años exp','sendOffer':'Enviar oferta',
 'offerTitle':'Oferta para {role}','offerJob':'Vincular a un empleo (opcional)','offerJobNone':'Sin empleo vinculado','offerSalary':'Salario ofrecido','offerSalaryPh':'Ej. EUR 55.000 / año',
 'offerMsg':'Mensaje','offerMsgPh':'Presenta el rol y por qué encaja','sending':'Enviando','confirmOffer':'Enviar oferta','cancel':'Cancelar',
 'fldEng':'Ingeniería','fldDesign':'Diseño','fldData':'Datos e IA','fldProd':'Producto','fldMkt':'Marketing','fldSales':'Ventas','fldFin':'Finanzas','fldHealth':'Sanidad','fldOps':'Personas y Ops','fldSup':'Soporte',
 'av_immediately':'Inmediata','av_twoWeeks':'En 2 semanas','av_oneMonth':'En 1 mes','av_negotiable':'Negociable',
}
FR = {
 'postTitle':'Ouvert aux offres','postSub':'Publiez le poste recherché — les entreprises peuvent vous trouver et vous faire une offre.',
 'role':'Poste souhaité','rolePh':'Ex. Ingénieur Frontend Senior','field':'Secteur','skills':'Compétences','skillsPh':'React, Node.js, Figma',
 'salMin':'Salaire min','salMax':'Salaire max','salCur':'Devise','location':'Lieu','locationPh':'Alger, Remote','remoteOk':'Ouvert au remote',
 'availability':'Disponibilité','expYears':"Années d'expérience",'cvLink':'Joindre un CV','cvNone':'Aucun CV joint','pitch':'Pitch court','pitchPh':'Dites aux entreprises pourquoi vous embaucher',
 'saving':'Enregistrement','savePost':'Enregistrer','publishPost':'Publier','statusOpen':'Ouvert','statusPaused':'En pause',
 'offersIn':'Offres reçues','noOffers':"Pas encore d'offres — publiez votre annonce pour en recevoir.",'aCompany':'Une entreprise',
 'of_pending':'En attente','of_accepted':'Acceptée','of_declined':'Refusée','accept':'Accepter','decline':'Refuser',
 'poolTitle':'Vivier de talents','poolSub':'Candidats ouverts aux offres — envoyez la vôtre.','poolEmpty':'Aucun candidat disponible pour le moment.',
 'aSeeker':'Candidat','yearsExp':"{n} ans d'exp",'sendOffer':'Envoyer une offre',
 'offerTitle':'Offre pour {role}','offerJob':'Lier à un poste (optionnel)','offerJobNone':'Aucun poste lié','offerSalary':'Salaire proposé','offerSalaryPh':'Ex. EUR 55 000 / an',
 'offerMsg':'Message','offerMsgPh':'Présentez le poste et pourquoi il convient','sending':'Envoi','confirmOffer':"Envoyer l'offre",'cancel':'Annuler',
 'fldEng':'Ingénierie','fldDesign':'Design','fldData':'Data & IA','fldProd':'Produit','fldMkt':'Marketing','fldSales':'Ventes','fldFin':'Finance','fldHealth':'Santé','fldOps':'RH & Ops','fldSup':'Support',
 'av_immediately':'Immédiate','av_twoWeeks':'Dans 2 semaines','av_oneMonth':'Dans 1 mois','av_negotiable':'Négociable',
}
DE = {
 'postTitle':'Offen für Angebote','postSub':'Veröffentliche deine Wunschrolle — Firmen können dich finden und dir Angebote schicken.',
 'role':'Wunschrolle','rolePh':'z. B. Senior Frontend Engineer','field':'Bereich','skills':'Skills','skillsPh':'React, Node.js, Figma',
 'salMin':'Min. Gehalt','salMax':'Max. Gehalt','salCur':'Währung','location':'Ort','locationPh':'Algier, Remote','remoteOk':'Remote möglich',
 'availability':'Verfügbarkeit','expYears':'Jahre Erfahrung','cvLink':'CV anhängen','cvNone':'Kein CV angehängt','pitch':'Kurzes Pitch','pitchPh':'Erzähl Firmen, warum sie dich einstellen sollten',
 'saving':'Speichern','savePost':'Eintrag speichern','publishPost':'Eintrag veröffentlichen','statusOpen':'Offen','statusPaused':'Pausiert',
 'offersIn':'Erhaltene Angebote','noOffers':'Noch keine Angebote — veröffentliche deinen Eintrag.','aCompany':'Ein Unternehmen',
 'of_pending':'Ausstehend','of_accepted':'Angenommen','of_declined':'Abgelehnt','accept':'Annehmen','decline':'Ablehnen',
 'poolTitle':'Talent-Pool','poolSub':'Kandidaten offen für Angebote — schick ihnen deins.','poolEmpty':'Noch keine Kandidaten verfügbar.',
 'aSeeker':'Kandidat','yearsExp':'{n} J. Erfahrung','sendOffer':'Angebot senden',
 'offerTitle':'Angebot für {role}','offerJob':'Mit Job verknüpfen (optional)','offerJobNone':'Kein verknüpfter Job','offerSalary':'Angebotenes Gehalt','offerSalaryPh':'z. B. EUR 55.000 / Jahr',
 'offerMsg':'Nachricht','offerMsgPh':'Stelle die Rolle vor und warum sie passt','sending':'Senden','confirmOffer':'Angebot senden','cancel':'Abbrechen',
 'fldEng':'Engineering','fldDesign':'Design','fldData':'Data & KI','fldProd':'Produkt','fldMkt':'Marketing','fldSales':'Vertrieb','fldFin':'Finanzen','fldHealth':'Gesundheit','fldOps':'People & Ops','fldSup':'Support',
 'av_immediately':'Sofort','av_twoWeeks':'In 2 Wochen','av_oneMonth':'In 1 Monat','av_negotiable':'Verhandelbar',
}
AR = {
 'postTitle':'متاح للعروض','postSub':'انشر دورك المطلوب — يمكن للشركات اكتشافك وإرسال العروض.',
 'role':'الدور المطلوب','rolePh':'مثال: مهندس واجهات أول','field':'المجال','skills':'المهارات','skillsPh':'React, Node.js, Figma',
 'salMin':'أدنى راتب','salMax':'أقصى راتب','salCur':'العملة','location':'الموقع','locationPh':'الجزائر، عن بُعد','remoteOk':'أقبل العمل عن بُعد',
 'availability':'التوفر','expYears':'سنوات الخبرة','cvLink':'إرفاق سيرة ذاتية','cvNone':'بدون سيرة ذاتية','pitch':'نبذة قصيرة','pitchPh':'أخبر الشركات لماذا توظفك',
 'saving':'جارٍ الحفظ','savePost':'حفظ الإعلان','publishPost':'نشر الإعلان','statusOpen':'مفتوح','statusPaused':'متوقف',
 'offersIn':'العروض المستلمة','noOffers':'لا عروض بعد — انشر إعلانك لبدء الاستلام.','aCompany':'شركة',
 'of_pending':'معلق','of_accepted':'مقبول','of_declined':'مرفوض','accept':'قبول','decline':'رفض',
 'poolTitle':'مجموعة المواهب','poolSub':'مرشحون متاحون للعروض — أرسل لهم عرضك.','poolEmpty':'لا مرشحون متاحون حاليًا.',
 'aSeeker':'مرشح','yearsExp':'{n} سنوات خبرة','sendOffer':'إرسال عرض',
 'offerTitle':'عرض لـ {role}','offerJob':'ربط بوظيفة (اختياري)','offerJobNone':'بدون وظيفة مرتبطة','offerSalary':'الراتب المعروض','offerSalaryPh':'مثال: EUR 55,000 / سنة',
 'offerMsg':'رسالة','offerMsgPh':'قدّم الدور ولماذا يناسبه','sending':'جارٍ الإرسال','confirmOffer':'إرسال العرض','cancel':'إلغاء',
 'fldEng':'الهندسة','fldDesign':'التصميم','fldData':'البيانات والذكاء الاصطناعي','fldProd':'المنتج','fldMkt':'التسويق','fldSales':'المبيعات','fldFin':'المالية','fldHealth':'الرعاية الصحية','fldOps':'الموظفون والعمليات','fldSup':'الدعم',
 'av_immediately':'فورًا','av_twoWeeks':'خلال أسبوعين','av_oneMonth':'خلال شهر','av_negotiable':'قابل للتفاوض',
}
TAB = {'en':'Offers','es':'Ofertas','fr':'Offres','de':'Angebote','ar':'العروض'}

for loc, keys in {'en':EN,'es':ES,'fr':FR,'de':DE,'ar':AR}.items():
    p = f'messages/{loc}.json'
    d = json.load(open(p, encoding='utf-8'))
    d['Talent'] = keys
    d['Dashboard']['tabTalent'] = TAB[loc]
    json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('ok')
