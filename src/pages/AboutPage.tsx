import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Download,
  ExternalLink,
  GraduationCap,
  HelpCircle,
  HeartHandshake,
  Lock,
  Mail,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ARCADE_GAMES } from '../data/arcadeCatalog';

type FeedbackCategory = 'error' | 'dlp' | 'idea' | 'bug';

const FEEDBACK_CATEGORIES: { id: FeedbackCategory; bm: string; en: string }[] = [
  { id: 'error', bm: 'Ralat Soalan', en: 'Question Error' },
  { id: 'dlp', bm: 'Istilah BM/EN (DLP)', en: 'BM/EN Term (DLP)' },
  { id: 'idea', bm: 'Cadangan Aktiviti', en: 'Activity Suggestion' },
  { id: 'bug', bm: 'Masalah Paparan/Pepijat', en: 'Display / Bug Issue' },
];

const FEEDBACK_EMAIL = 'maklumbalas@kiracerdas.my';
const MAX_MAILTO_URI_LENGTH = 1790;

function encodeMailtoValue(value: string): string {
  // RFC 6068 requires CRLF (%0D%0A) line breaks inside mailto URIs
  const normalized = value.replace(/\r\n|\r|\n/g, '\r\n');
  return encodeURIComponent(normalized);
}

function truncateToEncodedLength(text: string, maxEncodedLen: number): string {
  const encoded = encodeMailtoValue(text);
  if (encoded.length <= maxEncodedLen) return text;
  const suffix = '...';
  const suffixLen = encodeMailtoValue(suffix).length;
  const target = Math.max(0, maxEncodedLen - suffixLen);
  const chars = Array.from(text);
  let lo = 0;
  let hi = chars.length;
  let best = '';
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const candidate = chars.slice(0, mid).join('');
    if (encodeMailtoValue(candidate).length <= target) {
      best = candidate;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return best.trimEnd() + suffix;
}

function buildFeedbackBody(
  msg: string,
  categoryLabel: string,
  trimmedRef: string,
  isBm: boolean
): string {
  const meta = [
    `${isBm ? 'Kategori' : 'Category'}: ${categoryLabel}`,
    `${isBm ? 'Halaman / Bab / Kod Permainan' : 'Page / Chapter / Game Code'}: ${trimmedRef || '-'}`,
    `${isBm ? 'Bahasa' : 'Language'}: ${isBm ? 'BM' : 'EN'}`,
  ];
  return msg ? `${msg}\r\n\r\n${meta.join('\r\n')}` : meta.join('\r\n');
}

function buildCappedFeedbackHref(
  basePrefix: string,
  rawMsg: string,
  categoryLabel: string,
  trimmedRef: string,
  isBm: boolean,
  maxUriLen: number
): string {
  const fullBody = buildFeedbackBody(rawMsg, categoryLabel, trimmedRef, isBm);
  const fullHref = `${basePrefix}${encodeMailtoValue(fullBody)}`;
  if (fullHref.length <= maxUriLen) return fullHref;

  const metaOnly = buildFeedbackBody('', categoryLabel, trimmedRef, isBm);
  const overhead =
    basePrefix.length +
    encodeMailtoValue(`\r\n\r\n${metaOnly}`).length;
  const msgBudget = Math.max(0, maxUriLen - overhead);
  const cappedMsg = truncateToEncodedLength(rawMsg, msgBudget);
  const cappedBody = buildFeedbackBody(cappedMsg, categoryLabel, trimmedRef, isBm);
  return `${basePrefix}${encodeMailtoValue(cappedBody)}`;
}

export function AboutPage() {
  const { lang } = useApp();
  const isBm = lang === 'bm';
  const [category, setCategory] = useState<FeedbackCategory>('error');
  const [refCode, setRefCode] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [receipt, setReceipt] = useState('');

  const selectedCategoryObj =
    FEEDBACK_CATEGORIES.find((c) => c.id === category) ?? FEEDBACK_CATEGORIES[0];
  const categoryLabel = isBm ? selectedCategoryObj.bm : selectedCategoryObj.en;
  const trimmedRef = refCode.trim();
  const trimmedMsg = message.trim();

  const feedbackSubject = `[KiraCerdas] ${categoryLabel}${trimmedRef ? ` - ${trimmedRef}` : ''}`;
  const feedbackBody = buildFeedbackBody(trimmedMsg, categoryLabel, trimmedRef, isBm);

  const mailtoPrefix = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(feedbackSubject)}&body=`;
  const mailtoHref = buildCappedFeedbackHref(
    mailtoPrefix,
    trimmedMsg,
    categoryLabel,
    trimmedRef,
    isBm,
    MAX_MAILTO_URI_LENGTH
  );

  const gmailPrefix = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(FEEDBACK_EMAIL)}&su=${encodeURIComponent(feedbackSubject)}&body=`;
  const gmailWebHref = buildCappedFeedbackHref(
    gmailPrefix,
    trimmedMsg,
    categoryLabel,
    trimmedRef,
    isBm,
    MAX_MAILTO_URI_LENGTH
  );

  const writeClipboardSilent = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
      const helper = document.createElement('textarea');
      helper.value = text;
      helper.setAttribute('readonly', 'true');
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(helper);
      return Boolean(ok);
    } catch {
      return false;
    }
  };

  const handleCopyFeedback = async () => {
    if (!trimmedMsg) {
      setValidationError(
        isBm
          ? 'Sila tulis mesej maklum balas dahulu sebelum menyalin.'
          : 'Please write a feedback message before copying.'
      );
      return;
    }
    setValidationError('');
    const formatted = `${feedbackSubject}\n\n${feedbackBody}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(formatted);
      } else {
        const helper = document.createElement('textarea');
        helper.value = formatted;
        helper.setAttribute('readonly', 'true');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      setCopied(true);
      setReceipt(
        isBm
          ? 'Teks maklum balas telah disalin ke papan keratan. Anda boleh tampal dalam e-mel atau mesej pilihan anda. Tiada data dihantar secara automatik ke pelayan.'
          : 'Feedback text copied to your clipboard. You can paste it into your preferred email or message. Nothing is sent automatically to any server.'
      );
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      setValidationError(
        isBm
          ? 'Tidak dapat menyalin secara automatik. Sila gunakan butang Hantar E-mel Maklum Balas.'
          : 'Unable to copy automatically. Please use the Send Feedback Email button.'
      );
    }
  };

  const handleEmailClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!trimmedMsg) {
      e.preventDefault();
      setValidationError(
        isBm
          ? 'Sila tulis mesej maklum balas dahulu sebelum menghantar e-mel.'
          : 'Please write a feedback message before sending an email.'
      );
      return;
    }
    setValidationError('');
    const formatted = `${feedbackSubject}\r\n\r\n${feedbackBody}`;
    void writeClipboardSilent(formatted);
    setReceipt(
      isBm
        ? `Membuka aplikasi e-mel anda dengan draf maklum balas (termasuk teks mesej anda) ke ${FEEDBACK_EMAIL}. Salinan sandaran juga telah cuba disalin ke papan keratan. KiraCerdas tidak menghantar atau menyimpan mesej anda pada mana-mana pelayan.`
        : `Opening your email app with a draft (including your message body) to ${FEEDBACK_EMAIL}. A backup copy was also attempted to your clipboard. KiraCerdas never sends or stores your message on any server.`
    );
  };

  const handleGmailClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!trimmedMsg) {
      e.preventDefault();
      setValidationError(
        isBm
          ? 'Sila tulis mesej maklum balas dahulu sebelum membuka Gmail Web.'
          : 'Please write a feedback message before opening Gmail Web.'
      );
      return;
    }
    setValidationError('');
    setReceipt(
      isBm
        ? `Membuka draf dalam Gmail Web dengan teks mesej anda sedia dihantar ke ${FEEDBACK_EMAIL}. KiraCerdas tidak menyimpan mesej anda pada mana-mana pelayan.`
        : `Opening a draft in Gmail Web with your message body ready to send to ${FEEDBACK_EMAIL}. KiraCerdas never stores your message on any server.`
    );
  };

  const audience = isBm
    ? [
        {
          icon: GraduationCap,
          title: 'Murid Tahun 1–6 (Termasuk yang Perlukan Asas)',
          desc: 'Bina kefahaman visual melalui blok nilai tempat, garis nombor, gambar rajah pecahan, dan langkah kerja berperingkat tanpa rasa malu atau tekanan masa.',
        },
        {
          icon: HeartHandshake,
          title: 'Ibu Bapa di Rumah',
          desc: 'Lihat Peta Penguasaan Hijau/Kuning/Merah, kenali pola kesilapan sebenar anak, dan dapatkan satu cadangan aktiviti 5 minit yang praktikal setiap minggu.',
        },
        {
          icon: Users,
          title: 'Guru & Fasilitator',
          desc: 'Gunakan mod Papan Pintar, mod Buka Semua Tahap, serta 42 permainan penguasaan visual untuk pengukuhan atau pemulihan dalam bilik darjah.',
        },
      ]
    : [
        {
          icon: GraduationCap,
          title: 'Years 1–6 Students (Including Struggling Learners)',
          desc: 'Build visual understanding with base-ten blocks, number lines, fraction bars, and calm step-by-step hints without shame or forced speed pressure.',
        },
        {
          icon: HeartHandshake,
          title: 'Parents at Home',
          desc: 'Check the Green/Yellow/Red Skill Map, spot recurring error patterns, and follow one simple 5-minute parent coaching action each week.',
        },
        {
          icon: Users,
          title: 'Teachers & Tutors',
          desc: 'Use Smartboard mode, Unlock-All teacher mode, and 42 visual mastery games for classroom warm-ups, enrichment, or targeted intervention.',
        },
      ];

  const faqs = isBm
    ? [
        {
          q: 'Adakah KiraCerdas benar-benar percuma dan tanpa akaun?',
          a: `Ya. Semua nota, makmal interaktif, kuiz, simulasi UASA, ${ARCADE_GAMES.length} arkade mini, dan 42 permainan penguasaan boleh digunakan terus tanpa pendaftaran, tanpa kata laluan, dan tanpa bayaran tersembunyi.`,
        },
        {
          q: 'Di manakah kemajuan latihan anak saya disimpan?',
          a: 'Semua data disimpan secara setempat dalam pelayar peranti ini sahaja (localStorage). Tiada data peribadi anak dihantar ke pelayan luar dan tiada penjejakan iklan pihak ketiga.',
        },
        {
          q: 'Bagaimana jika saya tukar telefon, tablet, atau kosongkan pelayar?',
          a: 'Buka halaman Penguasaan PBD, kemudian tekan "Muat Turun Sandaran (.json)". Simpan fail tersebut dan gunakan "Pulihkan Sandaran (.json)" pada peranti baharu untuk menyambung semula kemajuan.',
        },
        {
          q: 'Adakah KiraCerdas disahkan secara rasmi oleh KPM?',
          a: 'Tidak. KiraCerdas ialah alat bantu belajar bebas yang disusun berpandukan DSKP KSSR Semakan (Matematik Tahun 1–6) dan format latihan umum UASA sebagai rujukan pendidikan semata-mata.',
        },
        {
          q: 'Bolehkah aplikasi ini menjamin anak pasti mendapat A dalam UASA?',
          a: 'Tidak ada aplikasi yang boleh menjamin gred tertentu. KiraCerdas memfokuskan binaan asas yang kukuh, tabiat menyemak langkah kerja, dan latihan konsisten 10–15 minit sehari mengikut rentak anak.',
        },
      ]
    : [
        {
          q: 'Is KiraCerdas really free with no account required?',
          a: `Yes. Every visual note, interactive lab, quiz, UASA practice set, ${ARCADE_GAMES.length} mini arcade games, and 42 mastery games work immediately with zero sign-up, zero passwords, and zero paywalls.`,
        },
        {
          q: 'Where is my child’s learning progress stored?',
          a: 'All progress is stored strictly inside this browser on your device (localStorage). Nothing is uploaded to an external server and there is no third-party tracking.',
        },
        {
          q: 'What if we switch devices or clear browser data?',
          a: 'Go to the Mastery PBD page and tap "Download Backup (.json)". Save that file safely, then use "Restore Backup (.json)" on the new browser or device to bring everything back.',
        },
        {
          q: 'Is KiraCerdas officially endorsed by MOE Malaysia (KPM)?',
          a: 'No. KiraCerdas is an independent learning companion structured around the DSKP KSSR Semakan (Years 1–6 Mathematics) syllabus and general UASA practice formats for educational reference.',
        },
        {
          q: 'Does KiraCerdas guarantee an A grade in UASA?',
          a: 'No honest tool can guarantee an exam grade. KiraCerdas focuses on deep foundational understanding, calm error recovery, and consistent 10–15 minute daily practice at your child’s pace.',
        },
      ];

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
      <div className="space-y-3">
        <a
          href="#/"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[var(--brand-strong)] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          {isBm ? 'Kembali ke Laman Utama' : 'Back to Home'}
        </a>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-extrabold text-[var(--brand-strong)]">
            <ShieldCheck className="h-4 w-4" />
            <span>
              {isBm
                ? 'Tentang, Kejujuran Pedagogi, Privasi & FAQ'
                : 'About, Pedagogical Honesty, Privacy & FAQ'}
            </span>
          </div>
          <h1 className="font-display text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
            {isBm
              ? 'Tentang KiraCerdas KSSR'
              : 'About KiraCerdas KSSR'}
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {isBm
              ? 'KiraCerdas dibina supaya murid sekolah rendah di Malaysia boleh mengukuhkan asas Matematik KSSR Tahun 1–6 dalam dwibahasa (BM & EN) dengan pendekatan visual, tenang, dan jujur.'
              : 'KiraCerdas helps Malaysian primary students strengthen Years 1–6 KSSR Mathematics foundations in Bahasa Melayu and English through calm, visual, and honest learning tools.'}
          </p>
        </div>
      </div>

      {/* Audience */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          {isBm ? 'Untuk Siapa KiraCerdas?' : 'Who Is KiraCerdas For?'}
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {audience.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-2.5"
              >
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-strong)]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base font-extrabold text-[var(--text-primary)]">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {item.desc}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Pedagogical Honesty & Local Privacy */}
      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-2xl border border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] p-6 space-y-3">
          <div className="inline-flex items-center gap-2 text-sm font-extrabold text-[var(--accent-amber)]">
            <BookOpen className="h-4 w-4" />
            <span>
              {isBm ? 'Dasar Kejujuran Pedagogi & Claim' : 'Pedagogical Honesty & Claims Policy'}
            </span>
          </div>
          <ul className="space-y-2 text-sm leading-relaxed text-[var(--text-primary)] list-disc pl-5">
            <li>
              {isBm
                ? 'Tiada janji "pasti dapat A" atau keputusan segera dalam beberapa hari.'
                : 'No "guaranteed A" or overnight miracle claims.'}
            </li>
            <li>
              {isBm
                ? 'Ketepatan diutamakan sebelum kelajuan. Mod laju (60s) sentiasa pilihan tambahan selepas konsep kukuh.'
                : 'Accuracy comes before speed. Timed blitz drills are strictly optional after understanding.'}
            </li>
            <li>
              {isBm
                ? 'Rujukan kepada KSSR, DSKP, UASA, KBAT, DLP dan PBD adalah untuk penyelarasan pembelajaran kendiri dan bukan pengesahan rasmi daripada Kementerian Pendidikan Malaysia (KPM).'
                : 'References to KSSR, DSKP, UASA, KBAT, DLP and PBD reflect syllabus alignment for independent study, not official endorsement by the Ministry of Education Malaysia (MOE).'}
            </li>
          </ul>
        </article>

        <article className="rounded-2xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] p-6 space-y-3">
          <div className="inline-flex items-center gap-2 text-sm font-extrabold text-[var(--brand-strong)]">
            <Lock className="h-4 w-4" />
            <span>
              {isBm ? 'Privasi Setempat 100%' : '100% Local-First Privacy'}
            </span>
          </div>
          <ul className="space-y-2 text-sm leading-relaxed text-[var(--text-primary)] list-disc pl-5">
            <li>
              {isBm
                ? 'Percuma sepenuhnya tanpa pendaftaran akaun, e-mel, atau nombor telefon.'
                : 'Completely free with no account sign-up, email, or phone number required.'}
            </li>
            <li>
              {isBm
                ? 'Tiada penjejakan analitik pelayan atau iklan yang menyasarkan kanak-kanak.'
                : 'Zero server-side analytics tracking and zero ads targeting children.'}
            </li>
            <li>
              {isBm
                ? 'Semua skor, lencana, dan laporan mingguan dijana terus dalam pelayar peranti anda.'
                : 'All scores, skill statuses, and weekly reports are computed locally in your browser.'}
            </li>
          </ul>
          <div className="flex flex-wrap gap-2">
            <a
              href="#/mastery"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-xs font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>
                {isBm ? 'Urus Sandaran Data (JSON)' : 'Manage Data Backup (JSON)'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
            <a
              href="#/guide"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--brand-primary)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs font-bold text-[var(--brand-strong)] hover:bg-[var(--brand-soft)] transition-colors no-underline"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isBm
                  ? 'Panduan Mula Ibu Bapa & Murid'
                  : 'Parent & Student Start Guide'}
              </span>
            </a>
          </div>
        </article>
      </section>

      {/* FAQ */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-[var(--text-primary)]">
          <HelpCircle className="h-5 w-5 text-[var(--brand-primary)]" />
          <span>{isBm ? 'Soalan Lazim (FAQ)' : 'Frequently Asked Questions (FAQ)'}</span>
        </h2>
        <div className="space-y-3">
          {faqs.map((item) => (
            <details
              key={item.q}
              className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
            >
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 font-display text-base font-bold text-[var(--text-primary)]">
                <span>{item.q}</span>
                <span className="shrink-0 text-lg font-extrabold text-[var(--brand-strong)] group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Contact / Feedback */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-sm font-extrabold text-[var(--brand-strong)]">
            <Mail className="h-4 w-4" />
            <span>{isBm ? 'Maklum Balas & Cadangan Penambahbaikan' : 'Feedback & Suggestions'}</span>
          </div>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {isBm
              ? 'Jumpa ralat soalan, istilah DLP yang kurang tepat, atau idea aktiviti untuk anak? Isi borang di bawah untuk menjana draf e-mel atau salin teks maklum balas terus, tanpa akaun dan 100% privasi setempat.'
              : 'Spotted a question typo, DLP term nuance, or a helpful classroom idea? Fill out the form below to prepare an email draft or copy the feedback text, with no account needed and 100% local-first privacy.'}
          </p>
        </div>

        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="feedback-category"
                className="block text-xs font-extrabold text-[var(--text-primary)]"
              >
                {isBm ? 'Kategori Maklum Balas' : 'Feedback Category'}
              </label>
              <select
                id="feedback-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
                className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] focus:border-[var(--brand-primary)]"
              >
                {FEEDBACK_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {isBm ? cat.bm : cat.en}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="feedback-ref"
                className="block text-xs font-extrabold text-[var(--text-primary)]"
              >
                {isBm
                  ? 'Halaman / Bab / Kod Permainan (Pilihan)'
                  : 'Page / Chapter / Game Code (Optional)'}
              </label>
              <input
                id="feedback-ref"
                type="text"
                maxLength={80}
                value={refCode}
                onChange={(e) => setRefCode(e.target.value)}
                placeholder={isBm ? 'cth: y3-c2 atau tambah-kumpul-semula' : 'e.g. y3-c2 or tambah-kumpul-semula'}
                className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--brand-primary)]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="feedback-message"
                className="block text-xs font-extrabold text-[var(--text-primary)]"
              >
                {isBm ? 'Mesej Maklum Balas *' : 'Feedback Message *'}
              </label>
              <span className="text-[11px] font-semibold text-[var(--text-secondary)] tabular-nums">
                {message.length}/1000
              </span>
            </div>
            <textarea
              id="feedback-message"
              required
              rows={4}
              maxLength={1000}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (validationError) setValidationError('');
              }}
              placeholder={
                isBm
                  ? 'Terangkan isu atau cadangan anda dengan ringkas...'
                  : 'Briefly describe the issue or suggestion...'
              }
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--brand-primary)]"
            />
          </div>

          {trimmedMsg && (
            <div className="min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-2">
              <div className="text-xs font-extrabold text-[var(--brand-strong)]">
                {isBm ? 'Pratonton Draf E-mel' : 'Email Draft Preview'}
              </div>
              <dl className="space-y-1 text-xs text-[var(--text-secondary)]">
                <div className="flex flex-wrap gap-1">
                  <dt className="font-bold text-[var(--text-primary)]">{isBm ? 'Kepada:' : 'To:'}</dt>
                  <dd className="break-all">{FEEDBACK_EMAIL}</dd>
                </div>
                <div className="flex flex-wrap gap-1">
                  <dt className="font-bold text-[var(--text-primary)]">{isBm ? 'Subjek:' : 'Subject:'}</dt>
                  <dd className="break-words">{feedbackSubject}</dd>
                </div>
              </dl>
              <pre className="whitespace-pre-wrap break-words rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 font-sans text-xs leading-relaxed text-[var(--text-primary)]">
                {feedbackBody}
              </pre>
            </div>
          )}

          {validationError && (
            <p
              role="alert"
              className="rounded-xl border border-[var(--danger)] bg-[var(--danger-soft)] px-3 py-2 text-xs font-bold text-[var(--danger)]"
            >
              {validationError}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={mailtoHref}
              onClick={handleEmailClick}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-extrabold text-[var(--bg-surface)] hover:bg-[var(--brand-strong)] transition-colors"
            >
              <Mail className="h-4 w-4 shrink-0" />
              <span>{isBm ? 'Hantar E-mel (Aplikasi Peranti)' : 'Send Email (Device App)'}</span>
            </a>

            <a
              href={gmailWebHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleGmailClick}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--brand-primary)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-bold text-[var(--brand-strong)] hover:bg-[var(--brand-soft)] transition-colors"
            >
              <ExternalLink className="h-4 w-4 shrink-0" />
              <span>{isBm ? 'Buka dalam Gmail Web' : 'Open in Gmail Web'}</span>
            </a>

            <button
              type="button"
              onClick={handleCopyFeedback}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-4 py-2.5 text-sm font-bold text-[var(--brand-strong)] hover:bg-[var(--brand-primary)] hover:text-[var(--bg-surface)] transition-colors"
            >
              {copied ? <Check className="h-4 w-4 shrink-0" /> : <Copy className="h-4 w-4 shrink-0" />}
              <span>
                {copied
                  ? isBm
                    ? 'Disalin!'
                    : 'Copied!'
                  : isBm
                    ? 'Salin Teks Maklum Balas'
                    : 'Copy Feedback Text'}
              </span>
            </button>
          </div>

          {receipt && (
            <p
              role="status"
              aria-live="polite"
              className="rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-soft)] px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-[var(--brand-strong)]"
            >
              {receipt}
            </p>
          )}

          <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
            {isBm
              ? 'Nota privasi tempatan: Mesej anda hanya disediakan dalam pelayar ini. Tiada data dihantar ke pelayan luaran sehingga anda sendiri menekan hantar dalam aplikasi e-mel anda.'
              : 'Local-first privacy note: Your message is prepared strictly in this browser. Nothing is transmitted to any external server unless you send it from your own email app.'}
          </p>
        </form>
      </section>
    </div>
  );
}
