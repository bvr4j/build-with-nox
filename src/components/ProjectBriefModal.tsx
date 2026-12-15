import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, CheckCircle2, Copy, Mail, X } from 'lucide-react';
import { SITE_CONFIG, TRANSLATIONS, type Language } from '../config/siteConfig';

interface ProjectBriefModalProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
}

export function ProjectBriefModal({
  open,
  lang,
  onClose,
}: ProjectBriefModalProps) {
  const copy = TRANSLATIONS[lang].briefModal;
  const isHindi = lang === 'hi';

  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [projectTypeIdx, setProjectTypeIdx] = useState<number>(0);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);

  const selectedProjectType =
    copy.projectTypes[projectTypeIdx] ?? copy.projectTypes[0];

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const formattedMessage = isHindi
    ? [
        `नमस्ते ${SITE_CONFIG.founder.handle} (BUILD WITH NOX),`,
        `नाम / ब्रांड: ${name.trim()}`,
        `संपर्क: ${contact.trim()}`,
        `प्रोजेक्ट प्रकार: ${selectedProjectType}`,
        notes.trim() ? `विवरण: ${notes.trim()}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    : [
        `Hi ${SITE_CONFIG.founder.handle} (BUILD WITH NOX),`,
        `Name / Brand: ${name.trim()}`,
        `Contact: ${contact.trim()}`,
        `Build Focus: ${selectedProjectType}`,
        notes.trim() ? `Details: ${notes.trim()}` : '',
      ]
        .filter(Boolean)
        .join('\n');

  const mailtoHref = `${SITE_CONFIG.links.mailto}?subject=${encodeURIComponent(
    `New Build Inquiry — ${name.trim() || 'BUILD WITH NOX'}`,
  )}&body=${encodeURIComponent(formattedMessage)}`;

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(formattedMessage);
    } catch {
      const input = document.createElement('textarea');
      input.value = formattedMessage;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setCopiedBrief(true);
    window.setTimeout(() => setCopiedBrief(false), 2200);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(copy.errorName);
      return;
    }
    if (!contact.trim()) {
      setError(copy.errorContact);
      return;
    }
    setError('');
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setError('');
    setCopiedBrief(false);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="brief-modal-title"
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-[#050507]/96 p-5 sm:p-8 overflow-y-auto"
    >
      <div className="relative w-full max-w-xl py-4">
        <div className="flex items-start justify-between gap-4 pb-6 border-b border-white/[0.1]">
          <div>
            <p className="font-[family-name:var(--font-display)] text-sm text-[#FFB703]">
              BUILD WITH NOX · {copy.eyebrowPrefix}
              {SITE_CONFIG.founder.handle}
            </p>
            <h2
              id="brief-modal-title"
              className="mt-1 font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-white leading-[1.2]"
            >
              {copy.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={resetAndClose}
            aria-label={copy.closeAria}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="pt-8 space-y-6">
            <div className="flex items-start gap-3.5 pb-5 border-b border-white/[0.08]">
              <CheckCircle2 className="w-5 h-5 text-[#38BDF8] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-white">
                  {copy.readyTitlePrefix}
                  {SITE_CONFIG.founder.handle}
                </p>
                <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                  {copy.readyDesc}
                </p>
              </div>
            </div>

            <pre className="whitespace-pre-wrap py-2 text-sm font-sans text-slate-300 leading-relaxed">
              {formattedMessage}
            </pre>

            <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-white/[0.08]">
              <a
                href={mailtoHref}
                className="inline-flex items-center gap-2 min-h-[46px] bg-[#FFB703] px-6 py-3 text-sm font-semibold text-[#050507] hover:bg-[#ffc738] transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>{copy.sendEmail}</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={handleCopyBrief}
                className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-slate-200 hover:text-[#38BDF8] transition-colors cursor-pointer"
              >
                {copiedBrief ? (
                  <>
                    <Check className="w-4 h-4 text-[#38BDF8]" />
                    <span className="text-[#38BDF8]">{copy.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-slate-400" />
                    <span className="border-b border-white/25 pb-0.5">
                      {copy.copyBrief}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="ml-auto text-xs text-slate-400 hover:text-white underline underline-offset-4 cursor-pointer"
              >
                {copy.editBrief}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="pt-8 space-y-7" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="brief-name"
                  className="block text-xs font-medium text-slate-400 mb-2"
                >
                  {copy.nameLabel}
                </label>
                <input
                  id="brief-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={copy.namePlaceholder}
                  className="w-full min-h-[44px] border-b border-white/20 bg-transparent px-0 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-[#FFB703] focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="brief-contact"
                  className="block text-xs font-medium text-slate-400 mb-2"
                >
                  {copy.contactLabel}
                </label>
                <input
                  id="brief-contact"
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder={copy.contactPlaceholder}
                  className="w-full min-h-[44px] border-b border-white/20 bg-transparent px-0 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-[#FFB703] focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-400 mb-3">
                {copy.buildingLabel}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                {copy.projectTypes.map((type, idx) => {
                  const active = projectTypeIdx === idx;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setProjectTypeIdx(idx)}
                      className={`text-left py-2.5 text-sm border-b transition-colors cursor-pointer ${
                        active
                          ? 'border-[#FFB703] text-white font-medium'
                          : 'border-white/[0.08] text-slate-500 hover:border-white/25 hover:text-slate-200'
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="brief-notes"
                className="block text-xs font-medium text-slate-400 mb-2"
              >
                {copy.notesLabel}
              </label>
              <textarea
                id="brief-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={copy.notesPlaceholder}
                className="w-full border-b border-white/20 bg-transparent px-0 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-[#FFB703] focus:outline-none resize-none transition-colors"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-[#FFB703]">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <p className="text-xs text-slate-500">{copy.turnaroundNote}</p>
              <button
                type="submit"
                className="inline-flex items-center gap-2 min-h-[46px] bg-[#FFB703] px-6 py-3 text-sm font-semibold text-[#050507] hover:bg-[#ffc738] transition-colors cursor-pointer"
              >
                <span>{copy.submitButton}</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
