import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { Camera, Coffee, MessageCircle } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { Language } from '../i18n/translations';
import { EASE_SWISS, Magnetic, SplitHeadline } from './MotionPrimitives';

interface AboutStorySectionProps {
  lang: Language;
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
  portraitUrl,
  onPortraitUpload,
  onRemovePortrait,
  onBookCoffeeCall,
}) => {
  const isEn = lang === 'en';
  const fileInputRef = useRef<HTMLInputElement>(null);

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
              <div className="relative aspect-[4/3] w-full bg-[#060302] flex flex-col items-center justify-center p-6 text-white overflow-hidden">
                {portraitUrl ? (
                  <img
                    src={portraitUrl}
                    alt={PROFILE.fullName}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <div className="relative z-10 text-center space-y-3">
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-white/20 bg-white/5 font-display text-3xl font-bold tracking-tight">
                      FL<span className="text-[#C7391E]">.</span>
                    </div>
                    <p className="text-xs text-[#D8D2C7] max-w-[230px] leading-relaxed">
                      {isEn
                        ? 'Add your real portrait photo here so visitors immediately recognize who they will work with.'
                        : 'Ajoutez ici votre vraie photo pour que vos visiteurs mettent immédiatement un visage humain sur votre travail.'}
                    </p>
                  </div>
                )}

                <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-medium text-[#060302] hover:bg-[#C7391E] hover:text-white transition-colors shadow-sm"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>
                      {portraitUrl
                        ? isEn
                          ? 'Change photo'
                          : 'Changer la photo'
                        : isEn
                          ? 'Upload my photo'
                          : 'Ajouter ma photo'}
                    </span>
                  </button>
                  {portraitUrl && (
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
                  accept="image/*"
                  onChange={onPortraitUpload}
                  className="sr-only"
                  aria-label={isEn ? 'Upload your portrait photo' : 'Importer votre photo portrait'}
                />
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

            {/* Warm Call-to-Conversation */}
            <div className="pt-2 flex flex-wrap items-center gap-4">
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
