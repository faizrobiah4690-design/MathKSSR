export const SITE_URL = 'https://kiracerdas.pages.dev';
export type SeoLang = 'bm' | 'en';
export interface FaqItem { q: string; a: string }
export const FAQ_ITEMS: Record<SeoLang, FaqItem[]> = {
  bm: [
    { q: 'Apa itu KiraCerdas?', a: 'KiraCerdas ialah aplikasi web percuma untuk Matematik KSSR Tahun 1 hingga 6. Ia membantu pelajar, terutama yang masih lemah asas, belajar melalui nota visual, diagnostik, makmal interaktif, permainan penguasaan, arkade mini dan latihan UASA dalam Bahasa Melayu atau English.' },
    { q: 'Di mana pelajar lemah patut bermula?', a: 'Mulakan dengan profil dan tahun anak, kemudian buat diagnostik. Selepas itu belajar bab dan makmal yang dicadangkan, berlatih melalui Kembara dan Permainan Penguasaan, semak Penguasaan PBD, dan buat latihan UASA serta KBAT pada peringkat akhir.' },
    { q: 'Adakah KiraCerdas benar-benar percuma dan tanpa akaun?', a: 'Ya. Semua nota, makmal interaktif, kuiz, simulasi UASA, 13 arkade mini, dan 42 permainan penguasaan boleh digunakan terus tanpa pendaftaran, tanpa kata laluan, dan tanpa bayaran tersembunyi.' },
    { q: 'Di manakah kemajuan latihan anak saya disimpan?', a: 'Semua data disimpan secara setempat dalam pelayar peranti ini sahaja (localStorage). Tiada data peribadi anak dihantar ke pelayan luar dan tiada penjejakan iklan pihak ketiga.' },
    { q: 'Adakah KiraCerdas disahkan secara rasmi oleh KPM?', a: 'Tidak. KiraCerdas ialah alat bantu belajar bebas yang disusun berpandukan DSKP KSSR Semakan (Matematik Tahun 1–6) dan format latihan umum UASA sebagai rujukan pendidikan semata-mata.' },
    { q: 'Bolehkah aplikasi ini menjamin anak pasti mendapat A dalam UASA?', a: 'Tidak ada aplikasi yang boleh menjamin gred tertentu. KiraCerdas memfokuskan binaan asas yang kukuh, tabiat menyemak langkah kerja, dan latihan konsisten 10–15 minit sehari mengikut rentak anak.' },
  ],
  en: [
    { q: 'What is KiraCerdas?', a: 'KiraCerdas is a free web app for Malaysian KSSR Mathematics Years 1 to 6. It helps learners, especially those still building foundations, learn through visual notes, diagnostics, interactive labs, mastery games, mini arcade games and UASA practice in Bahasa Melayu or English.' },
    { q: 'Where should a weak learner start?', a: 'Start with the child profile and year, then take the diagnostic. Next, study the recommended chapters and labs, practise through Kembara and Mastery Games, check PBD mastery, and use UASA and KBAT practice last.' },
    { q: 'Is KiraCerdas really free with no account required?', a: 'Yes. Every visual note, interactive lab, quiz, UASA practice set, 13 mini arcade games, and 42 mastery games work immediately with zero sign-up, zero passwords, and zero paywalls.' },
    { q: 'Where is my child’s learning progress stored?', a: 'All progress is stored strictly inside this browser on your device (localStorage). Nothing is uploaded to an external server and there is no third-party tracking.' },
    { q: 'Is KiraCerdas officially endorsed by MOE Malaysia (KPM)?', a: 'No. KiraCerdas is an independent learning companion structured around the DSKP KSSR Semakan (Years 1–6 Mathematics) syllabus and general UASA practice formats for educational reference.' },
    { q: 'Does KiraCerdas guarantee an A grade in UASA?', a: 'No honest tool can guarantee an exam grade. KiraCerdas focuses on deep foundational understanding, calm error recovery, and consistent 10–15 minute daily practice at your child’s pace.' },
  ],
};
export interface RouteSeo { path: string; title: Record<SeoLang,string>; description: Record<SeoLang,string> }
const r=(path:string,bmt:string,bmd:string,ent:string,end:string):RouteSeo=>({path,title:{bm:bmt,en:ent},description:{bm:bmd,en:end}});
export const ROUTE_SEO: RouteSeo[] = [
 r('/','KiraCerdas KSSR: Matematik Tahun 1–6 Percuma','55 Game Matematik (42 penguasaan + 13 arkade), 48 bab KSSR Tahun 1–6, 145 Nota Infografik, 8 Makmal dan 6 Set UASA. Percuma tanpa akaun.','KiraCerdas KSSR: Free Years 1–6 Mathematics','Learn Malaysian KSSR Mathematics Years 1–6 free with no account: 48 chapters, diagnostics, 8 interactive labs, 42 mastery games, 13 mini arcade games and UASA practice.'),
 r('/curriculum','48 Bab Matematik KSSR Tahun 1–6 | KiraCerdas','Terokai 48 bab Matematik KSSR Tahun 1–6 dengan nota visual, contoh kerja, kad imbas dan kuiz tahap penguasaan.','48 KSSR Mathematics Chapters Years 1–6 | KiraCerdas','Browse 48 Malaysian KSSR Mathematics chapters for Years 1–6 with visual notes, worked examples, flashcards and mastery quizzes.'),
 r('/quest','Kembara & Permainan Matematik KSSR | KiraCerdas','Bina keyakinan melalui Kembara 7 dunia dan 28 tahap, 42 permainan penguasaan dan 13 arkade mini Matematik KSSR.','Kembara & KSSR Mathematics Games | KiraCerdas','Build confidence through the 7-world, 28-stage Kembara adventure, 42 mastery games and 13 KSSR mathematics mini arcade games.'),
 r('/labs','8 Makmal Matematik Interaktif KSSR | KiraCerdas','Belajar nilai tempat, pecahan, wang, jam, ukuran, geometri, koordinat dan data melalui 8 makmal manipulatif interaktif.','8 Interactive KSSR Mathematics Labs | KiraCerdas','Learn place value, fractions, money, time, measurement, geometry, coordinates and data through 8 interactive manipulative labs.'),
 r('/uasa','Latihan UASA & KBAT Matematik Tahun 4–6 | KiraCerdas','Berlatih soalan UASA dan KBAT Matematik Tahun 4–6 dengan petunjuk, langkah kerja dan maklum balas selepas cubaan.','UASA & KBAT Mathematics Practice Years 4–6 | KiraCerdas','Practise UASA and KBAT mathematics for Years 4–6 with hints, worked steps and feedback after each attempt.'),
 r('/mastery','Penguasaan PBD Matematik KSSR | KiraCerdas','Semak penguasaan kemahiran Matematik KSSR, pola kesilapan dan langkah seterusnya untuk pelajar dan ibu bapa.','KSSR Mathematics PBD Mastery | KiraCerdas','Review KSSR mathematics skill mastery, error patterns and the next learning step for learners and parents.'),
 r('/tuition','Tuisyen Matematik KSSR Berperingkat | KiraCerdas','Latihan tuisyen Matematik KSSR berperingkat yang mengukuhkan asas sebelum konsep lebih tinggi.','Guided KSSR Mathematics Tuition | KiraCerdas','Guided KSSR mathematics tuition practice that strengthens foundations before higher concepts.'),
 r('/guide','Panduan Mula KiraCerdas untuk Ibu Bapa','Panduan ibu bapa untuk memulakan KiraCerdas: profil, diagnostik, bab, makmal, permainan, PBD dan UASA mengikut urutan.','KiraCerdas Parent Start Guide','A parent guide to starting KiraCerdas: profile, diagnostic, chapters, labs, games, PBD and UASA in the right order.'),
 r('/vault','Rumus & Glosari Matematik KSSR | KiraCerdas','Rujukan 29 rumus dan 64 istilah glosari Matematik KSSR Tahun 1–6 dalam Bahasa Melayu dan English.','KSSR Mathematics Formulas & Glossary | KiraCerdas','A reference of 29 formulas and 64 glossary terms for KSSR Mathematics Years 1–6 in Bahasa Melayu and English.'),
 r('/about','Tentang KiraCerdas, Privasi & FAQ','Tentang KiraCerdas, kejujuran pedagogi, privasi data setempat dan soalan lazim ibu bapa.','About KiraCerdas, Privacy & FAQ','About KiraCerdas, pedagogical honesty, local-data privacy and frequently asked parent questions.'),
];
export function seoForRoute(routePath:string):RouteSeo{
 const clean='/'+routePath.replace(/^\/+|\/+$/g,'');
 if(clean==='/'||clean==='') return ROUTE_SEO[0]!;
 if(clean.startsWith('/chapter/')){const id=clean.split('/')[2]??'';const m=id.match(/^y([1-6])-c([1-8])$/);const y=m?.[1]??'';const c=m?.[2]??'';return r(clean,`Matematik Tahun ${y} Bab ${c} KSSR | KiraCerdas`,`Nota visual, contoh kerja, kad imbas dan kuiz Matematik KSSR Tahun ${y} Bab ${c} untuk pelajar sekolah rendah.`,`Year ${y} Mathematics Chapter ${c} KSSR | KiraCerdas`,`Visual notes, worked examples, flashcards and quizzes for KSSR Mathematics Year ${y} Chapter ${c}.`);}
 if(clean.startsWith('/labs/')) return ROUTE_SEO.find(x=>x.path==='/labs')!;
 return ROUTE_SEO.find(x=>clean===x.path||clean.startsWith(x.path+'/'))??ROUTE_SEO[0]!;
}
