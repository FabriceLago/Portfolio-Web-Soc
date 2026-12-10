import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { Camera, Coffee, MessageCircle } from 'lucide-react';
import { HERO_ATELIER_IMAGE, PROFILE } from '../data/portfolioData';
import { Language } from '../i18n/translations';
import { EASE_SWISS, Magnetic, SplitHeadline } from './MotionPrimitives';
import { sanitizePortraitSrc } from '../utils/urlSecurity';

interface AboutStorySectionProps {
  lang: Language;
  isAdmin: boolean;
  portraitUrl: string;
  onPortraitUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemovePortrait: () => void;
  onBookCoffeeCall: () => void;
}

const HUMAN_VALUES = [
  {
    number: '01',
    titleFr: 'Écoute & clarté sans jargon',
    titleEn: 'Plain-language communication',
    descFr:
      'Douze ans face aux clients particuliers et entreprises m’ont appris à vulgariser simplement, sans jamais noyer mon interlocuteur sous des termes opaques.',
    descEn:
      'Twelve years working directly with clients taught me to explain technical choices clearly, with zero unnecessary jargon.',
  },
  {
    number: '02',
    titleFr: 'Parole tenue & transparence',
    titleEn: 'Keep promises, stay transparent',
    descFr:
      'Un point régulier, des comptes rendus écrits propres après chaque étape et des délais réalistes : vous savez toujours exactement où nous en sommes.',
    descEn:
      'Clear written updates after every milestone and realistic schedules—so you always know exactly where things stand.',
  },
  {
    number: '03',
    titleFr: 'Curiosité & amélioration continue',
    titleEn: 'Always learning & sharpening craft',
    descFr:
      'Me former à l’IFAPME Liège et obtenir mes certifications Google et Microsoft en parallèle de mon activité prouve une chose : j’aime vraiment ce métier.',
    descEn:
      'Training at IFAPME Liège while earning Google and Microsoft security credentials reflects one simple truth: I genuinely love this craft.',
  },
];

export const AboutStorySection: React.FC<AboutStorySectionProps> = ({
  lang,
  isAdmin,
  portraitUrl,
  onPortraitUpload,
  onRemovePortrait,
  onBookCoffeeCall,
}) => {
  const isEn = lang === 'en';
  const fileInputRef = useRef<HTMLInputElement>(null);
  const safePortraitSrc = sanitizePortraitSrc(portraitUrl);

  return (
    <section
      id="a-propos"
      className="border-y border-[#DDD7CD] bg-white scroll-mt-16"
    >
      <div className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Warm Portrait Frame & Authentic Daily Anchors */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: EASE_SWISS }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="rounded-2xl border border-[#DDD7CD] bg-[#FAF9F7] overflow-hidden">
              <div className="relative aspect-[4/3] w-full bg-[#2A2320] flex flex-col justify-end p-6 text-white overflow-hidden">
                {safePortraitSrc ? (
                  <img
                    src={safePortraitSrc}
                    alt={PROFILE.fullName}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <>
                    <img
                      src={HERO_ATELIER_IMAGE}
                      alt={
                        isEn
                          ? 'Fabrice Lago workspace in Liège'
                          : 'Atelier de travail de Fabrice Lago à Liège'
                      }
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 h-full w-full object-cover object-center"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#060302]/90 via-[#060302]/45 to-[#060302]/15"
                    />
                    <div className="relative z-10 flex items-end justify-between gap-4">
                      <div className="space-y-1">
                        <p className="font-display text-lg font-bold tracking-tight text-white">
                          Fabrice Lago
                        </p>
                        <p className="text-xs text-[#D8D2C7] leading-relaxed max-w-[260px]">
                          {isAdmin
                            ? isEn
                              ? 'Add your portrait photo here (JPEG, PNG or WebP, max 2 MB).'
                              : 'Importez votre vraie photo portrait ici (JPEG, PNG ou WebP, 2 Mo max).'
                            : isEn
                              ? 'Direct point of contact · Always reachable in Liège or online.'
                              : 'Un seul interlocuteur du premier échange jusqu’à la mise en ligne.'}
                        </p>
                      </div>
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-[#060302]/70 font-display text-base font-bold tracking-tight">
                        FL<span className="text-[#C7391E]">.</span>
                      </div>
                    </div>
                  </>
                )}

                {isAdmin && (
                  <>
                    <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-medium text-[#060302] hover:bg-[#C7391E] hover:text-white transition-colors shadow-sm"
                      >
                        <Camera className="h-3.5 w-3.5" />
                        <span>
                          {safePortraitSrc
                            ? isEn
                              ? 'Change photo'
                              : 'Changer la photo'
                            : isEn
                              ? 'Upload my photo'
                              : 'Ajouter ma photo'}
                        </span>
                      </button>
                      {safePortraitSrc && (
                        <button
                          type="button"
                          onClick={onRemovePortrait}
                          className="rounded-lg bg-[#060302]/80 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#060302] transition-colors"
                        >
                          {isEn ? 'Remove' : 'Retirer'}
                        </button>
                      )}
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={onPortraitUpload}
                      className="sr-only"
                      aria-label={isEn ? 'Upload your portrait photo' : 'Importer votre photo portrait'}
                    />
                  </>
                )}
              </div>

              <dl className="p-5 divide-y divide-[#E5E0D8] text-xs">
                <div className="pb-3 flex items-center justify-between gap-4">
                  <dt className="text-[#6B665D]">{isEn ? 'Based in' : 'Basé à'}</dt>
                  <dd className="font-medium text-[#060302]">Flémalle-Grande, Liège</dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-[#6B665D]">{isEn ? 'Field roots' : 'Ancrage terrain'}</dt>
                  <dd className="font-medium text-[#060302]">
                    {isEn ? '19 yrs IT & direct client contact' : '19 ans IT & relation client directe'}
                  </dd>
                </div>
                <div className="pt-3 flex items-center justify-between gap-4">
                  <dt className="text-[#6B665D]">{isEn ? 'Languages' : 'Langues'}</dt>
                  <dd className="font-medium text-[#060302]">
                    {isEn ? 'French (native) · English (A2+)' : 'Français (natif) · Anglais (A2+)'}
                  </dd>
                </div>
              </dl>

              <div className="border-t border-[#E5E0D8] bg-white px-5 py-4">
                <p className="text-xs leading-relaxed text-[#464C43] italic">
                  {isEn
                    ? '“What I enjoy most in my work: seeing a stressed user finally exhale when everything runs smoothly—or when a screen simply makes sense.”'
                    : '« Ce que je préfère dans mon métier : voir un utilisateur tendu souffler enfin quand tout refonctionne — ou quand un écran devient évident. »'}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Warm, First-Person Human Story */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.08, ease: EASE_SWISS }}
            className="lg:col-span-7 space-y-6"
          >
            <div>
              <p className="font-mono text-xs text-[#C7391E]">
                {isEn ? 'About · The person behind the screen' : 'À propos · L’humain derrière le code'}
              </p>
              <SplitHeadline
                key={`about-h2-${lang}`}
                as="h2"
                text={
                  isEn
                    ? 'Nineteen years helping real people taught me what good software should feel like'
                    : 'Dix-neuf ans à dépanner des gens m’ont appris à quoi doit ressembler un bon outil'
                }
                className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#060302]"
                style={{ textWrap: 'balance' }}
              />
            </div>

            <div className="space-y-4 text-sm sm:text-base leading-relaxed text-[#464C43]">
              {isEn ? (
                <>
                  <p>
                    Before designing interfaces or analyzing SIEM logs, I spent 7 years in Tier-2
                    support at T-Europe in Herstal and 12 years on the road across Belgium solving
                    network, fiber, and VoIP issues for both homeowners and local businesses.
                  </p>
                  <p>
                    When you sit next to frustrated users every day, you quickly learn a lesson no
                    textbook teaches: technology only works when it feels calm, clear, and
                    dependable. That is why I returned to school at IFAPME Liège for Web &amp; UX/UI
                    design while earning my 2026 Google Cybersecurity &amp; AI certificates and
                    training on Microsoft Sentinel.
                  </p>
                  <p>
                    Whether you are a recruiter looking for someone steady and autonomous, or a
                    Belgian SME owner wanting a partner who actually picks up the phone and speaks
                    plainly, you always deal directly with me—from our first coffee chat to launch.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    Avant de concevoir des interfaces web ou d’analyser des alertes SIEM, j’ai passé
                    7 ans en support niveau 2 chez T-Europe à Herstal puis 12 ans sur le terrain en
                    Belgique à installer et dépanner des réseaux fibre, VDSL et VoIP pour des
                    particuliers comme pour des entreprises.
                  </p>
                  <p>
                    À force d’écouter des utilisateurs bloqués devant un écran ou une panne réseau,
                    on retient une règle simple : la technique n’a de valeur que si elle rassure et
                    simplifie la vie. C’est ce qui m’a poussé à rejoindre l’IFAPME Liège en
                    développement web &amp; UX/UI tout en passant mes certifications Google
                    (Cybersécurité &amp; IA 2026) et le parcours Microsoft Sentinel.
                  </p>
                  <p>
                    Que vous soyez recruteur à la recherche d’un profil fiable et autonome, ou
                    dirigeant de PME qui souhaite un interlocuteur direct qui comprend vraiment son
                    métier, vous échangez toujours directement avec moi — du premier café jusqu’à la
                    mise en ligne.
                  </p>
                </>
              )}
            </div>

            {/* Handwritten Personal Sign-Off */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#EFECE6]">
              <div>
                <p className="text-xs font-medium text-[#464C43]">
                  {isEn
                    ? 'Looking forward to meeting you over a coffee or quick video chat,'
                    : 'Au plaisir de faire connaissance autour d’un café ou en visio,'}
                </p>
                <p className="mt-0.5 text-xs text-[#6B665D]">Fabrice Lago · Flémalle-Grande, Liège</p>
              </div>
              <svg
                viewBox="0 0 180 48"
                className="h-10 w-36 text-[#060302] shrink-0"
                role="img"
                aria-label="Signature manuscrite Fabrice Lago"
              >
                <path
                  d="M12 36 C16 18, 22 9, 32 10 C22 14, 18 24, 15 35 M12 23 C20 21, 28 20, 34 21 M36 28 C39 22, 46 22, 46 28 C46 31, 41 32, 39 29 M49 12 C48 20, 47 28, 49 31 C52 24, 59 23, 59 28 C59 32, 53 33, 50 30 M63 29 C65 24, 68 23, 71 25 C72 23, 75 23, 75 29 M79 25 C79 28, 79 31, 80 31 M80 18 L80 19 M91 25 C86 24, 84 28, 86 30 C89 32, 94 30, 96 27 C99 24, 102 24, 102 27 C99 30, 97 31, 104 30 M115 13 C112 22, 111 29, 115 31 C120 32, 126 30, 130 28 M134 28 C136 23, 142 23, 143 28 C143 31, 137 32, 135 28 M152 25 C148 24, 146 28, 148 30 C150 32, 153 30, 154 27 C154 33, 152 40, 146 42 M160 27 C163 23, 168 24, 168 28 C168 31, 162 32, 160 28"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M22 41 C65 37, 118 36, 166 39"
                  fill="none"
                  stroke="#C7391E"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            {/* Warm Call-to-Conversation */}
            <div className="pt-1 flex flex-wrap items-center gap-4">
              <Magnetic strength={0.2}>
                <button
                  type="button"
                  onClick={onBookCoffeeCall}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#C7391E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#57261B] transition-colors whitespace-nowrap shrink-0"
                >
                  <Coffee className="h-4 w-4" />
                  <span>
                    {isEn
                      ? 'Grab a 15-min coffee or video chat'
                      : 'Prenons 15 min (café à Liège ou visio)'}
                  </span>
                </button>
              </Magnetic>
              <a
                href="#contact"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#060302] hover:text-[#C7391E] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{isEn ? 'Write me a quick note' : 'M’écrire un message simple'}</span>
              </a>
            </div>
          </motion.div>
        </div>

        {/* 3 Human Values Strip */}
        <div className="mt-14 pt-10 border-t border-[#E5E0D8] grid grid-cols-1 md:grid-cols-3 gap-8">
          {HUMAN_VALUES.map((val, idx) => (
            <motion.div
              key={val.number}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, delay: idx * 0.08, ease: EASE_SWISS }}
            >
              <span className="font-mono text-xs text-[#C7391E]">{val.number}.</span>
              <h3 className="mt-2 font-display text-lg font-bold tracking-tight text-[#060302]">
                {isEn ? val.titleEn : val.titleFr}
              </h3>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#464C43]">
                {isEn ? val.descEn : val.descFr}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
