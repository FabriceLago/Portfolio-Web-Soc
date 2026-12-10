import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Calendar, Download, Mail } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { EASE_SWISS, Magnetic } from './MotionPrimitives';
import { submitContactInquiry } from '../services/apiClient';
import { sanitizeExternalUrl } from '../utils/urlSecurity';

export type ContactMode = 'message' | 'booking';

interface ContactBookingCardProps {
  mode: ContactMode;
  onModeChange: (mode: ContactMode) => void;
  subject: string;
  onSubjectChange: (value: string) => void;
  externalBookingUrl?: string;
}

const BOOKING_TOPICS = [
  'Entretien recrutement (CDI / Mission)',
  'Projet web ou UX/UI pour PME',
  'Poste ou mission Cybersécurité SOC L1',
] as const;

const TIME_SLOTS = ['09:30', '11:30', '14:00', '16:30', '18:00'] as const;

function getUpcomingWeekdays(): { label: string; isoDate: string }[] {
  const days: { label: string; isoDate: string }[] = [];
  const cursor = new Date();
  const formatter = new Intl.DateTimeFormat('fr-BE', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  while (days.length < 4) {
    cursor.setDate(cursor.getDate() + 1);
    const dayOfWeek = cursor.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      const yyyy = cursor.getFullYear();
      const mm = String(cursor.getMonth() + 1).padStart(2, '0');
      const dd = String(cursor.getDate()).padStart(2, '0');
      days.push({
        label: formatter.format(cursor),
        isoDate: `${yyyy}-${mm}-${dd}`,
      });
    }
  }
  return days;
}

function downloadIcsInvite(params: {
  name: string;
  email: string;
  topic: string;
  isoDate: string;
  timeSlot: string;
}) {
  const [year, month, day] = params.isoDate.split('-');
  const [hour, minute] = params.timeSlot.split(':');
  const startDate = new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute));
  const endDate = new Date(startDate.getTime() + 15 * 60 * 1000);

  const fmt = (d: Date) =>
    `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}00`;

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Fabrice Lago Portfolio//FR',
    'BEGIN:VEVENT',
    `UID:fabrice-lago-${Date.now()}@portfolio`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(startDate)}`,
    `DTEND:${fmt(endDate)}`,
    `SUMMARY:Échange 15 min — Fabrice Lago (${params.topic})`,
    `DESCRIPTION:Interlocuteur : ${params.name} (${params.email})\\nContact Fabrice Lago : ${PROFILE.email} · ${PROFILE.phone}`,
    `LOCATION:Téléphone (${PROFILE.phone}) ou Visio`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsLines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `echange-fabrice-lago-${params.isoDate}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const ContactBookingCard: React.FC<ContactBookingCardProps> = ({
  mode,
  onModeChange,
  subject,
  onSubjectChange,
  externalBookingUrl,
}) => {
  // Direct message state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactStatus, setContactStatus] = useState<'idle' | 'error' | 'sent'>('idle');
  const [contactError, setContactError] = useState('');
  const [contactSubmitting, setContactSubmitting] = useState(false);

  // Booking 15 min state
  const upcomingDays = useMemo(() => getUpcomingWeekdays(), []);
  const [selectedDay, setSelectedDay] = useState(upcomingDays[0]?.isoDate ?? '');
  const [selectedSlot, setSelectedSlot] = useState<string>(TIME_SLOTS[1]);
  const [bookingTopic, setBookingTopic] = useState<string>(BOOKING_TOPICS[0]);
  const [bookingName, setBookingName] = useState('');
  const [bookingEmail, setBookingEmail] = useState('');
  const [bookingStatus, setBookingStatus] = useState<'idle' | 'error' | 'ready'>('idle');
  const [bookingError, setBookingError] = useState('');
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  const safeExternalBookingUrl = sanitizeExternalUrl(externalBookingUrl);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      setContactStatus('error');
      setContactError('Merci de compléter votre nom, votre adresse e-mail et votre message.');
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(contactEmail.trim())) {
      setContactStatus('error');
      setContactError('Veuillez indiquer une adresse e-mail valide.');
      return;
    }
    setContactError('');
    setContactSubmitting(true);
    try {
      await submitContactInquiry({
        mode: 'message',
        name: contactName.trim(),
        email: contactEmail.trim(),
        subject: subject.trim() || `Contact portfolio — ${contactName.trim()}`,
        message: contactMessage.trim(),
      });
      setContactStatus('sent');
    } catch (err) {
      setContactStatus('error');
      setContactError(
        err instanceof Error
          ? err.message
          : 'Impossible de valider votre message pour le moment.'
      );
    } finally {
      setContactSubmitting(false);
    }
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingName.trim() || !bookingEmail.trim()) {
      setBookingStatus('error');
      setBookingError('Indiquez votre nom et votre e-mail pour confirmer le créneau.');
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(bookingEmail.trim())) {
      setBookingStatus('error');
      setBookingError('Veuillez indiquer une adresse e-mail valide.');
      return;
    }
    setBookingError('');
    setBookingSubmitting(true);
    try {
      await submitContactInquiry({
        mode: 'booking',
        name: bookingName.trim(),
        email: bookingEmail.trim(),
        subject: subject.trim() || bookingTopic,
        message: `Demande d’appel découverte 15 min — ${selectedDay} à ${selectedSlot}`,
        bookingDay: selectedDay,
        bookingSlot: selectedSlot,
      });
      setBookingStatus('ready');
    } catch (err) {
      setBookingStatus('error');
      setBookingError(
        err instanceof Error
          ? err.message
          : 'Impossible d’enregistrer votre demande de créneau.'
      );
    } finally {
      setBookingSubmitting(false);
    }
  };

  const selectedDayLabel =
    upcomingDays.find((d) => d.isoDate === selectedDay)?.label ?? selectedDay;

  const mailtoMessageHref = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
    subject.trim() || `Contact portfolio — ${contactName.trim()}`
  )}&body=${encodeURIComponent(
    `Bonjour Fabrice,\n\n${contactMessage.trim()}\n\nCordialement,\n${contactName.trim()} (${contactEmail.trim()})`
  )}`;

  const mailtoBookingHref = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
    `Demande d’appel 15 min — ${subject.trim() || bookingTopic}`
  )}&body=${encodeURIComponent(
    `Bonjour Fabrice,\n\nJe souhaite planifier un échange de 15 minutes :\n- Sujet : ${subject.trim() || bookingTopic}\n- Créneau souhaité : ${selectedDayLabel} à ${selectedSlot}\n- Contact : ${bookingName.trim()} (${bookingEmail.trim()})\n\nÀ bientôt !`
  )}`;

  return (
    <div className="rounded-2xl border border-[#DDD7CD] bg-white p-6 sm:p-8 space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFECE6] pb-4">
        <div
          role="tablist"
          aria-label="Mode de prise de contact"
          className="inline-flex items-center gap-1 rounded-lg bg-[#EFECE6] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'message'}
            onClick={() => onModeChange('message')}
            className={`relative px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              mode === 'message' ? 'text-white' : 'text-[#464C43] hover:text-[#060302]'
            }`}
          >
            {mode === 'message' && (
              <motion.span
                layoutId="contactModeBg"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                className="absolute inset-0 rounded-md bg-[#060302]"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5" />
              <span>Envoyer un message</span>
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'booking'}
            onClick={() => onModeChange('booking')}
            className={`relative px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              mode === 'booking' ? 'text-white' : 'text-[#464C43] hover:text-[#060302]'
            }`}
          >
            {mode === 'booking' && (
              <motion.span
                layoutId="contactModeBg"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                className="absolute inset-0 rounded-md bg-[#C7391E]"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              <span>Appel découverte (15 min)</span>
            </span>
          </button>
        </div>

        {safeExternalBookingUrl && (
          <a
            href={safeExternalBookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#C7391E] hover:text-[#57261B] underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            <span>Agenda en ligne</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      <AnimatePresence mode="wait">
        {mode === 'message' ? (
          contactStatus === 'sent' ? (
            <motion.div
              key="contact-sent"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: EASE_SWISS }}
              className="py-4 space-y-4"
            >
              <p className="font-mono text-xs text-[#40A84A]">Bien reçu · Réponse directe sous 24h</p>
              <h3 className="font-display text-2xl font-bold text-[#060302]">
                Merci {contactName}, votre message est bien arrivé.
              </h3>
              <p className="text-sm leading-relaxed text-[#464C43]">
                Je lis chaque message personnellement et je reviens vers vous rapidement. Si vous préférez garder une trace dans votre boîte d’envoi, vous pouvez aussi l’ouvrir dans votre messagerie.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Magnetic strength={0.22}>
                  <motion.a
                    href={mailtoMessageHref}
                    whileTap={{ scale: 0.97 }}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#C7391E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#57261B] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Ouvrir dans ma messagerie</span>
                    <ArrowRight className="h-4 w-4" />
                  </motion.a>
                </Magnetic>
                <button
                  type="button"
                  onClick={() => {
                    setContactStatus('idle');
                    setContactName('');
                    setContactEmail('');
                    onSubjectChange('');
                    setContactMessage('');
                  }}
                  className="rounded-lg border border-[#D4CEC3] bg-white px-4 py-2.5 text-sm font-medium text-[#060302] hover:border-[#060302] transition-colors whitespace-nowrap shrink-0"
                >
                  Nouveau message
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.form
              key="contact-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={handleContactSubmit}
              className="space-y-5"
              noValidate
            >
              {contactStatus === 'error' && contactError && (
                <motion.p
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: [0, -6, 6, -3, 3, 0] }}
                  transition={{ duration: 0.4 }}
                  role="alert"
                  className="rounded-lg border border-[#C7391E]/30 bg-[#C7391E]/10 px-4 py-3 text-xs font-medium text-[#57261B]"
                >
                  {contactError}
                </motion.p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-[#464C43]">
                    Nom complet
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Votre nom"
                    className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] placeholder:text-[#8A8276] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-[#464C43]">
                    Adresse e-mail
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="nom@entreprise.be"
                    className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] placeholder:text-[#8A8276] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs font-medium text-[#464C43]">
                  Objet
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => onSubjectChange(e.target.value)}
                  placeholder="Ex. Poste développeur, SOC L1 ou projet site PME"
                  className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] placeholder:text-[#8A8276] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-[#464C43]">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={4}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Racontez-moi simplement où vous en êtes : un poste dans votre équipe, un site à imaginer ou une question rapide..."
                  className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] placeholder:text-[#8A8276] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <p className="text-xs text-[#6B665D]">Réponse directe à {PROFILE.email}</p>
                <Magnetic strength={0.22}>
                  <motion.button
                    type="submit"
                    disabled={contactSubmitting}
                    whileTap={{ scale: 0.97 }}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#C7391E] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#57261B] transition-colors duration-150 whitespace-nowrap shrink-0 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C7391E]"
                  >
                    <span>{contactSubmitting ? 'Envoi sécurisé…' : 'Envoyer le message'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </motion.button>
                </Magnetic>
              </div>
            </motion.form>
          )
        ) : bookingStatus === 'ready' ? (
          <motion.div
            key="booking-ready"
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: EASE_SWISS }}
            className="py-4 space-y-4"
          >
            <p className="font-mono text-xs text-[#40A84A]">Créneau préparé · 15 minutes</p>
            <h3 className="font-display text-2xl font-bold text-[#060302]">
              Échange prévu le {selectedDayLabel} à {selectedSlot}
            </h3>
            <p className="text-sm leading-relaxed text-[#464C43]">
              Téléchargez l’invitation calendrier (.ics) pour l’ajouter à votre agenda et envoyez la confirmation en un clic à Fabrice.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  downloadIcsInvite({
                    name: bookingName.trim(),
                    email: bookingEmail.trim(),
                    topic: subject.trim() || bookingTopic,
                    isoDate: selectedDay,
                    timeSlot: selectedSlot,
                  })
                }
                className="inline-flex items-center gap-2 rounded-lg bg-[#060302] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#464C43] transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="h-4 w-4" />
                <span>Télécharger (.ics)</span>
              </button>
              <a
                href={mailtoBookingHref}
                className="inline-flex items-center gap-2 rounded-lg bg-[#C7391E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#57261B] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Confirmer par e-mail</span>
                <ArrowRight className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => setBookingStatus('idle')}
                className="rounded-lg border border-[#D4CEC3] bg-white px-4 py-2.5 text-sm font-medium text-[#060302] hover:border-[#060302] transition-colors whitespace-nowrap shrink-0"
              >
                Modifier
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="booking-form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleBookingSubmit}
            className="space-y-5"
            noValidate
          >
            {bookingStatus === 'error' && bookingError && (
              <p
                role="alert"
                className="rounded-lg border border-[#C7391E]/30 bg-[#C7391E]/10 px-4 py-3 text-xs font-medium text-[#57261B]"
              >
                {bookingError}
              </p>
            )}

            <div>
              <label className="block text-xs font-medium text-[#464C43]">Objet de l’échange</label>
              <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
                {BOOKING_TOPICS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => {
                      setBookingTopic(topic);
                      onSubjectChange(topic);
                    }}
                    className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                      (subject || bookingTopic) === topic
                        ? 'border-[#060302] bg-[#060302] text-white'
                        : 'border-[#D8D2C7] bg-[#FAF9F7] text-[#464C43] hover:border-[#060302]'
                    }`}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#464C43]">Jour souhaité</label>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {upcomingDays.map((day) => (
                    <button
                      key={day.isoDate}
                      type="button"
                      onClick={() => setSelectedDay(day.isoDate)}
                      className={`rounded-lg border px-3 py-2 text-xs font-mono transition-colors ${
                        selectedDay === day.isoDate
                          ? 'border-[#C7391E] bg-[#C7391E] text-white'
                          : 'border-[#D8D2C7] bg-[#FAF9F7] text-[#060302] hover:border-[#060302]'
                      }`}
                    >
                      {day.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#464C43]">
                  Créneau (heure de Bruxelles)
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`rounded-lg border px-3 py-2 text-xs font-mono tabular-nums transition-colors ${
                        selectedSlot === slot
                          ? 'border-[#060302] bg-[#060302] text-white'
                          : 'border-[#D8D2C7] bg-[#FAF9F7] text-[#060302] hover:border-[#060302]'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="booking-name" className="block text-xs font-medium text-[#464C43]">
                  Votre nom
                </label>
                <input
                  id="booking-name"
                  type="text"
                  required
                  value={bookingName}
                  onChange={(e) => setBookingName(e.target.value)}
                  placeholder="Prénom & nom"
                  className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="booking-email" className="block text-xs font-medium text-[#464C43]">
                  Votre e-mail
                </label>
                <input
                  id="booking-email"
                  type="email"
                  required
                  value={bookingEmail}
                  onChange={(e) => setBookingEmail(e.target.value)}
                  placeholder="vous@entreprise.be"
                  className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <p className="text-xs text-[#6B665D]">
                Café à Liège, téléphone ({PROFILE.phone}) ou visio · Sans engagement
              </p>
              <Magnetic strength={0.22}>
                <motion.button
                  type="submit"
                  disabled={bookingSubmitting}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#C7391E] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#57261B] transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  <span>{bookingSubmitting ? 'Enregistrement…' : 'Réserver ce créneau'}</span>
                  <Calendar className="h-4 w-4" />
                </motion.button>
              </Magnetic>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
};
