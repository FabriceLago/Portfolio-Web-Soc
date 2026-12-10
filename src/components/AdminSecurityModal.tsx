import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { KeyRound, Lock, LogOut, Mail, RefreshCw, Shield, X } from 'lucide-react';
import {
  AdminInquiry,
  AuthStatus,
  SecurityEventRow,
  confirmPasswordReset,
  fetchAdminInquiries,
  fetchAdminSecurityEvents,
  loginAdmin,
  logoutAdmin,
  requestPasswordReset,
  setupAdminAccount,
} from '../services/apiClient';
import { PROFILE } from '../data/portfolioData';

interface AdminSecurityModalProps {
  isOpen: boolean;
  authStatus: AuthStatus;
  onClose: () => void;
  onAuthChange: (next: AuthStatus) => void;
}

const EASE_SWISS = [0.16, 1, 0.3, 1] as const;

export const AdminSecurityModal: React.FC<AdminSecurityModalProps> = ({
  isOpen,
  authStatus,
  onClose,
  onAuthChange,
}) => {
  const [activeTab, setActiveTab] = useState<'inquiries' | 'security' | 'reset'>('inquiries');
  const [email, setEmail] = useState(PROFILE.email);
  const [password, setPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Reset password state
  const [resetTokenIssued, setResetTokenIssued] = useState('');
  const [resetTokenInput, setResetTokenInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');

  // Admin data
  const [inquiries, setInquiries] = useState<AdminInquiry[]>([]);
  const [events, setEvents] = useState<SecurityEventRow[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setSuccessMsg('');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  const loadAdminData = async () => {
    try {
      const [inq, ev] = await Promise.all([
        fetchAdminInquiries(),
        fetchAdminSecurityEvents(),
      ]);
      setInquiries(inq);
      setEvents(ev);
    } catch {
      // Ignore if session expired
    }
  };

  useEffect(() => {
    if (isOpen && authStatus.authenticated) {
      void loadAdminData();
    }
  }, [isOpen, authStatus.authenticated]);

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPass) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }
    setLoading(true);
    try {
      const next = await setupAdminAccount(email, password);
      onAuthChange(next);
      setPassword('');
      setConfirmPass('');
      setSuccessMsg('Compte administrateur créé et sécurisé (hachage scrypt).');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la création.');
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const next = await loginAdmin(password);
      onAuthChange(next);
      setPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connexion refusée.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await logoutAdmin();
      onAuthChange({
        ...authStatus,
        authenticated: false,
        email: null,
        csrfToken: null,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRequestReset = async () => {
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const res = await requestPasswordReset();
      setResetTokenIssued(res.resetToken);
      setResetTokenInput(res.resetToken);
      setSuccessMsg(`Jeton à usage unique généré (expire dans ${res.ttlMinutes} min).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de générer le jeton.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      await confirmPasswordReset(resetTokenInput, newPasswordInput);
      setResetTokenIssued('');
      setResetTokenInput('');
      setNewPasswordInput('');
      onAuthChange({
        ...authStatus,
        authenticated: false,
        email: null,
        csrfToken: null,
      });
      setSuccessMsg('Mot de passe mis à jour et anciennes sessions révoquées. Reconnectez-vous.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Jeton invalide ou expiré.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="admin-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060302]/75 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-modal-title"
          onClick={onClose}
        >
          <motion.div
            key="admin-modal-panel"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.26, ease: EASE_SWISS }}
            className="w-full max-w-3xl rounded-2xl bg-white border border-[#DDD7CD] overflow-hidden my-auto max-h-[88vh] flex flex-col text-[#060302]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-[#E5E0D8] px-6 py-4 bg-[#FAF9F7] shrink-0">
              <div className="flex items-center gap-2.5">
                <Lock className="h-4 w-4 text-[#C7391E]" />
                <div>
                  <h2 id="admin-modal-title" className="font-display text-lg font-bold">
                    Espace administrateur sécurisé
                  </h2>
                  <p className="text-[11px] text-[#464C43]">
                    {authStatus.authenticated
                      ? `Connecté (${authStatus.email || PROFILE.email}) · Session chiffrée & CSRF actif`
                      : authStatus.configured
                        ? 'Authentification requise pour gérer projets, liens, portrait et messages'
                        : 'Première configuration : définissez votre mot de passe administrateur'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {authStatus.authenticated && (
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4CEC3] bg-white px-3 py-1.5 text-xs font-medium text-[#060302] hover:border-[#C7391E] hover:text-[#C7391E] transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Déconnexion</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fermer l’espace administrateur"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDD7CD] bg-white text-[#464C43] hover:bg-[#060302] hover:text-white transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="overflow-y-auto p-6 space-y-5">
              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-[#C7391E]/30 bg-[#C7391E]/10 px-4 py-3 text-xs font-medium text-[#57261B]"
                >
                  {error}
                </p>
              )}
              {successMsg && (
                <p className="rounded-lg border border-[#40A84A]/30 bg-[#40A84A]/10 px-4 py-3 text-xs font-medium text-[#1F5C25]">
                  {successMsg}
                </p>
              )}

              {!authStatus.authenticated ? (
                !authStatus.configured ? (
                  <form onSubmit={handleSetupSubmit} className="space-y-4 max-w-md">
                    <p className="text-xs leading-relaxed text-[#464C43]">
                      Aucun mot de passe administrateur n’est encore configuré. Créez-le ici une
                      seule fois (hachage serveur <span className="font-mono">scrypt</span> avec sel
                      unique), ou définissez <span className="font-mono">ADMIN_PASSCODE</span> dans
                      les secrets serveur.
                    </p>
                    <div>
                      <label className="block text-xs font-medium text-[#464C43]">
                        Adresse e-mail administrateur
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#464C43]">
                        Mot de passe (10+ caractères, majuscule, minuscule et chiffre)
                      </label>
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="new-password"
                        className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#464C43]">
                        Confirmer le mot de passe
                      </label>
                      <input
                        type="password"
                        required
                        value={confirmPass}
                        onChange={(e) => setConfirmPass(e.target.value)}
                        autoComplete="new-password"
                        className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="rounded-lg bg-[#C7391E] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#57261B] transition-colors disabled:opacity-60"
                    >
                      {loading ? 'Création…' : 'Activer mon accès administrateur'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleLoginSubmit} className="space-y-4 max-w-md">
                    <p className="text-xs leading-relaxed text-[#464C43]">
                      Saisissez votre mot de passe administrateur pour déverrouiller la gestion des
                      projets, des liens, du portrait, des recommandations et consulter les
                      messages reçus.
                    </p>
                    <div>
                      <label className="block text-xs font-medium text-[#464C43]">
                        Mot de passe administrateur
                      </label>
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        className="mt-1.5 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#060302] focus:border-[#C7391E] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="rounded-lg bg-[#060302] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#C7391E] transition-colors disabled:opacity-60"
                    >
                      {loading ? 'Vérification…' : 'Se connecter'}
                    </button>
                  </form>
                )
              ) : (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-1 rounded-lg bg-[#EFECE6] p-1">
                      <button
                        type="button"
                        onClick={() => setActiveTab('inquiries')}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors inline-flex items-center gap-1.5 ${
                          activeTab === 'inquiries'
                            ? 'bg-[#060302] text-white'
                            : 'text-[#464C43] hover:text-[#060302]'
                        }`}
                      >
                        <Mail className="h-3.5 w-3.5" />
                        <span>Messages reçus ({inquiries.length})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('security')}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors inline-flex items-center gap-1.5 ${
                          activeTab === 'security'
                            ? 'bg-[#C7391E] text-white'
                            : 'text-[#464C43] hover:text-[#060302]'
                        }`}
                      >
                        <Shield className="h-3.5 w-3.5" />
                        <span>Journal sécurité ({events.length})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('reset')}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors inline-flex items-center gap-1.5 ${
                          activeTab === 'reset'
                            ? 'bg-[#060302] text-white'
                            : 'text-[#464C43] hover:text-[#060302]'
                        }`}
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                        <span>Rotation mot de passe</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => void loadAdminData()}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#464C43] hover:text-[#060302]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Actualiser</span>
                    </button>
                  </div>

                  {activeTab === 'inquiries' && (
                    <div className="space-y-3">
                      {inquiries.length === 0 ? (
                        <p className="rounded-xl border border-[#E5E0D8] bg-[#FAF9F7] p-5 text-xs text-[#464C43]">
                          Aucun message ou demande de rendez-vous enregistré pour le moment.
                        </p>
                      ) : (
                        inquiries.map((inq) => (
                          <div
                            key={inq.id}
                            className="rounded-xl border border-[#E5E0D8] bg-[#FAF9F7] p-4 space-y-1.5 text-xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-semibold text-[#060302]">
                                {inq.name} ({inq.email})
                              </span>
                              <span className="font-mono text-[11px] text-[#6B665D]">
                                {inq.mode === 'booking'
                                  ? `RDV ${inq.booking_day} ${inq.booking_slot}`
                                  : 'Message'}{' '}
                                · {new Date(inq.created_at).toLocaleString('fr-BE')}
                              </span>
                            </div>
                            <p className="font-medium text-[#C7391E]">{inq.subject}</p>
                            <p className="text-[#464C43] leading-relaxed">{inq.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {activeTab === 'security' && (
                    <div className="space-y-2 max-h-80 overflow-y-auto">
                      {events.length === 0 ? (
                        <p className="text-xs text-[#464C43]">Aucun événement enregistré.</p>
                      ) : (
                        events.map((ev) => (
                          <div
                            key={ev.id}
                            className="rounded-lg border border-[#E5E0D8] bg-[#FAF9F7] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                          >
                            <div>
                              <span
                                className={`font-mono font-semibold ${
                                  ev.severity === 'high'
                                    ? 'text-[#C7391E]'
                                    : ev.severity === 'warning'
                                      ? 'text-[#57261B]'
                                      : 'text-[#40A84A]'
                                }`}
                              >
                                {ev.event_type}
                              </span>
                              <span className="mx-2 text-[#B4AB9D]">·</span>
                              <span className="text-[#060302]">{ev.details}</span>
                            </div>
                            <span className="font-mono text-[10px] text-[#6B665D]">
                              {ev.path} · {new Date(ev.created_at).toLocaleTimeString('fr-BE')}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {activeTab === 'reset' && (
                    <div className="space-y-4 max-w-md">
                      <p className="text-xs leading-relaxed text-[#464C43]">
                        Générez un jeton de réinitialisation à usage unique qui expire
                        automatiquement après <strong>15 minutes</strong> et révoque toutes les
                        sessions actives dès confirmation.
                      </p>
                      <button
                        type="button"
                        onClick={handleRequestReset}
                        disabled={loading || authStatus.envOverride}
                        className="rounded-lg border border-[#060302] bg-white px-4 py-2 text-xs font-medium text-[#060302] hover:bg-[#060302] hover:text-white transition-colors disabled:opacity-50"
                      >
                        Générer un lien / jeton temporaire (15 min)
                      </button>

                      {resetTokenIssued && (
                        <div className="rounded-lg bg-[#060302] p-3 font-mono text-[11px] text-[#F5F3EF] break-all">
                          Jeton actif (15 min) : {resetTokenIssued}
                        </div>
                      )}

                      <form onSubmit={handleConfirmReset} className="space-y-3 pt-2 border-t border-[#E5E0D8]">
                        <div>
                          <label className="block text-xs font-medium text-[#464C43]">
                            Jeton temporaire
                          </label>
                          <input
                            type="text"
                            required
                            value={resetTokenInput}
                            onChange={(e) => setResetTokenInput(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3 py-2 text-xs font-mono text-[#060302]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#464C43]">
                            Nouveau mot de passe (10+ caractères, maj, min, chiffre)
                          </label>
                          <input
                            type="password"
                            required
                            value={newPasswordInput}
                            onChange={(e) => setNewPasswordInput(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F7] px-3 py-2 text-xs text-[#060302]"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={loading}
                          className="rounded-lg bg-[#C7391E] px-4 py-2 text-xs font-medium text-white hover:bg-[#57261B] transition-colors"
                        >
                          Confirmer le nouveau mot de passe
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
