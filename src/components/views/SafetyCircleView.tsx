import React, { useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Loader2,
  MapPin,
  MessageSquare,
  PhoneCall,
  Send,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { EmergencyContact, GeoCoordinates, PermissionStateValue } from '../../types/shesafe';
import {
  buildEmergencySosMessage,
  buildGoogleMapsCoordinateUrl,
  buildSmsUri,
  buildTelUri,
  buildWhatsAppUri,
  formatPhoneDisplay,
  sanitizeTextInput,
  validateIndianPhone,
} from '../../utils/storage';
import { NoticeBanner, NoticeVariant } from '../NoticeBanner';

interface SafetyCircleViewProps {
  primaryContact: EmergencyContact | null;
  onSaveContact: (contact: EmergencyContact | null) => void;
  coords: GeoCoordinates | null;
  geoLoading: boolean;
  geoError: string | null;
  geoPermission: PermissionStateValue;
  onRequestLocation: () => Promise<GeoCoordinates | null>;
}

export const SafetyCircleView: React.FC<SafetyCircleViewProps> = ({
  primaryContact,
  onSaveContact,
  coords,
  geoLoading,
  geoError,
  geoPermission,
  onRequestLocation,
}) => {
  const [isEditing, setIsEditing] = useState(!primaryContact);
  const [name, setName] = useState(primaryContact?.name || '');
  const [phone, setPhone] = useState(primaryContact?.phone || '');
  const [relationship, setRelationship] = useState(primaryContact?.relationship || 'Family');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Location share consent flow
  const [sharePreviewOpen, setSharePreviewOpen] = useState(false);
  const [shareCoords, setShareCoords] = useState<GeoCoordinates | null>(coords);
  const [shareNote, setShareNote] = useState('');
  const [shareStatus, setShareStatus] = useState<{
    variant: NoticeVariant;
    message: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirmCall, setConfirmCall] = useState(false);

  const handleStartEdit = () => {
    setName(primaryContact?.name || '');
    setPhone(primaryContact?.phone || '');
    setRelationship(primaryContact?.relationship || 'Family');
    setFormError(null);
    setConfirmDelete(false);
    setIsEditing(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = sanitizeTextInput(name, 80);
    if (trimmedName.length < 2) {
      setFormError('Please enter the contact’s full name (at least 2 characters).');
      return;
    }

    const phoneCheck = validateIndianPhone(phone);
    if (!phoneCheck.valid) {
      setFormError(phoneCheck.error || 'Please enter a valid mobile number.');
      return;
    }

    const nextContact: EmergencyContact = {
      id: primaryContact?.id || `contact-${Date.now()}`,
      name: trimmedName,
      phone: phoneCheck.normalized,
      relationship: sanitizeTextInput(relationship, 40) || 'Trusted Contact',
      updatedAt: Date.now(),
    };

    onSaveContact(nextContact);
    setIsEditing(false);
    setFormError(null);
    setShareStatus({
      variant: 'info',
      message: 'Primary emergency contact saved to local device storage.',
    });
  };

  const handleDelete = () => {
    onSaveContact(null);
    setName('');
    setPhone('');
    setRelationship('Family');
    setConfirmDelete(false);
    setSharePreviewOpen(false);
    setIsEditing(true);
    setShareStatus({
      variant: 'info',
      message: 'Emergency contact removed from this device.',
    });
  };

  const handlePrepareLocationShare = async () => {
    setShareStatus(null);
    setSharePreviewOpen(true);
    const fetched = await onRequestLocation();
    setShareCoords(fetched || coords);
  };

  const preparedMessage = buildEmergencySosMessage({
    coords: shareCoords || coords,
    manualLandmark: shareNote,
    includeTimestamp: true,
    customPrefix: `Hi ${primaryContact?.name || ''}, I am sharing my current location with you via SheSafe for safety.`,
  });

  const handleCopyPrepared = async () => {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      setShareStatus({
        variant: 'warning',
        message:
          'Clipboard copy is unavailable in this browser. Select the prepared message above and copy it manually.',
      });
      return;
    }
    try {
      await navigator.clipboard.writeText(preparedMessage);
      setCopied(true);
      const hasCoords = Boolean(shareCoords || coords);
      setShareStatus({
        variant: 'info',
        message: hasCoords
          ? 'Prepared message and GPS map link copied to clipboard. Nothing was sent — paste into your messaging app and tap Send.'
          : 'Prepared message copied to clipboard (without GPS coordinates). Nothing was sent — paste into your messaging app and tap Send.',
      });
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      setShareStatus({
        variant: 'warning',
        message: 'Could not access clipboard. Select the prepared message text manually.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
          Safety Circle
        </h1>
        <p className="text-sm text-slate-300 max-w-2xl">
          Configure your primary emergency contact for SOS alerts and consented location sharing. Stored privately in your device’s local storage.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Primary Contact Card / Form */}
        <div className="lg:col-span-7 bg-[#0F1C36]/80 backdrop-blur-md rounded-3xl border border-slate-400/15 shadow-[0_18px_40px_-18px_rgba(2,8,23,0.7)] p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Primary Emergency Contact
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Initial version supports 1 primary trusted contact across India (+91).
              </p>
            </div>
            {primaryContact && !isEditing && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleStartEdit}
                  className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-400/20 bg-[#0A1429] hover:bg-[#142343] text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5 text-teal-300" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="min-h-[40px] px-3 py-2 rounded-xl border border-red-400/30 bg-red-950/35 hover:bg-red-950/65 text-xs font-semibold text-red-200 flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </div>
            )}
          </div>

          {confirmDelete && primaryContact && (
            <div className="rounded-2xl bg-red-950/45 border border-red-400/35 p-4 space-y-3">
              <p className="text-sm font-semibold text-red-100">
                Remove {primaryContact.name} from Safety Circle?
              </p>
              <p className="text-xs text-red-200/85">
                Your SOS and Safe Journey alerts will not have a default recipient until you add a new contact.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDelete}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  Confirm Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0A1429] border border-slate-400/20 text-xs font-semibold text-slate-200 hover:bg-[#132240] cursor-pointer transition-colors"
                >
                  Keep Contact
                </button>
              </div>
            </div>
          )}

          {isEditing ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Contact Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Ananya Sharma (Mom)"
                  className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#091224] border border-slate-400/20 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-phone" className="block text-xs font-semibold text-slate-200 mb-1.5">
                    Mobile Number (India)
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    maxLength={20}
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210 or +91 9876543210"
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#091224] border border-slate-400/20 text-sm text-white font-mono tabular-nums placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="contact-relation" className="block text-xs font-semibold text-slate-200 mb-1.5">
                    Relationship
                  </label>
                  <select
                    id="contact-relation"
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#091224] border border-slate-400/20 text-sm text-white focus:border-teal-400 focus:outline-none"
                  >
                    <option value="Family">Family</option>
                    <option value="Parent">Parent</option>
                    <option value="Sister / Sibling">Sister / Sibling</option>
                    <option value="Partner">Partner</option>
                    <option value="Close Friend">Close Friend</option>
                    <option value="Colleague / Roommate">Colleague / Roommate</option>
                  </select>
                </div>
              </div>

              {formError && <NoticeBanner variant="error" message={formError} role="alert" />}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="min-h-[46px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 active:scale-[0.98] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer transition-all duration-200 shadow-md shadow-teal-950/50"
                >
                  <UserPlus className="w-4 h-4" aria-hidden="true" />
                  <span>{primaryContact ? 'Save Changes' : 'Save Primary Contact'}</span>
                </button>
                {primaryContact && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setFormError(null);
                    }}
                    className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-400/20 bg-[#0A1429] hover:bg-[#132240] text-sm font-semibold text-slate-200 cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          ) : primaryContact ? (
            <div className="space-y-5">
              <div className="rounded-2xl bg-[#0A1429]/90 border border-slate-400/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-violet-200">{primaryContact.relationship}</p>
                  <p className="font-display text-xl font-bold text-white">{primaryContact.name}</p>
                  <p className="font-mono tabular-nums text-sm text-teal-200">
                    {formatPhoneDisplay(primaryContact.phone)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {!confirmCall ? (
                    <button
                      type="button"
                      onClick={() => setConfirmCall(true)}
                      className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-400/25 bg-[#11203E] hover:bg-[#172B52] text-sm font-semibold text-white flex items-center gap-2 cursor-pointer transition-all duration-200"
                    >
                      <PhoneCall className="w-4 h-4 text-teal-300" aria-hidden="true" />
                      <span>Call</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <a
                        href={buildTelUri(primaryContact.phone)}
                        onClick={() => {
                          setConfirmCall(false);
                          setShareStatus({
                            variant: 'info',
                            message: `Opened your device phone app for ${primaryContact.name}. Tap Call there — if calling is unavailable on this device, dial ${formatPhoneDisplay(primaryContact.phone)} from your phone.`,
                          });
                        }}
                        className="min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors"
                      >
                        <PhoneCall className="w-4 h-4" aria-hidden="true" />
                        <span>Open Dialer</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setConfirmCall(false)}
                        className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-400/20 bg-[#0A1429] text-xs font-semibold text-slate-200 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => void handlePrepareLocationShare()}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 active:scale-[0.98] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer transition-all duration-200 shadow-md shadow-teal-950/50"
                  >
                    <MapPin className="w-4 h-4" aria-hidden="true" />
                    <span>Share Current Location</span>
                  </button>
                </div>
              </div>

              {sharePreviewOpen && (
                <div className="rounded-2xl border border-teal-400/25 bg-[#0A162D]/90 p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-white">
                        Confirm & Send Location Message
                      </h3>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Review the prepared message before opening your SMS app. Nothing is sent without your consent.
                      </p>
                    </div>
                    {geoLoading && <Loader2 className="w-4 h-4 animate-spin text-teal-300 shrink-0" />}
                  </div>

                  {geoLoading && (
                    <div className="rounded-xl bg-[#0F1E3A] border border-teal-400/20 p-3 loading-shimmer">
                      <p className="text-xs text-slate-300">Detecting current GPS coordinates…</p>
                    </div>
                  )}

                  {(geoError ||
                    geoPermission === PermissionStateValue.DENIED ||
                    geoPermission === PermissionStateValue.UNSUPPORTED) &&
                    !geoLoading && (
                      <NoticeBanner
                        variant="warning"
                        message={
                          geoPermission === PermissionStateValue.UNSUPPORTED
                            ? 'Location is not supported on this browser or device. Type a landmark below before sending.'
                            : geoError ||
                              'Location-based sharing cannot detect coordinates without permission. Allow Location in browser settings and retry, or type a landmark below.'
                        }
                        actionLabel={
                          geoPermission !== PermissionStateValue.UNSUPPORTED
                            ? 'Retry Location'
                            : undefined
                        }
                        onAction={
                          geoPermission !== PermissionStateValue.UNSUPPORTED
                            ? () => void handlePrepareLocationShare()
                            : undefined
                        }
                        actionDisabled={geoLoading}
                      />
                    )}

                  {(shareCoords || coords) && (
                    <div className="text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono tabular-nums text-teal-200">
                        GPS: {(shareCoords || coords)!.latitude.toFixed(5)}, {(shareCoords || coords)!.longitude.toFixed(5)}
                      </span>
                      <a
                        href={buildGoogleMapsCoordinateUrl(
                          (shareCoords || coords)!.latitude,
                          (shareCoords || coords)!.longitude
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-teal-300 hover:text-teal-200 font-semibold hover:underline inline-flex items-center gap-1"
                      >
                        <span>Check map pin</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}

                  <div>
                    <label htmlFor="circle-note" className="block text-xs font-medium text-slate-300 mb-1">
                      Add a quick landmark or cab number (optional)
                    </label>
                    <input
                      id="circle-note"
                      type="text"
                      maxLength={160}
                      value={shareNote}
                      onChange={(e) => setShareNote(e.target.value)}
                      placeholder="e.g., Auto MH-02-AB-1234, heading towards Andheri West"
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#081022] border border-slate-400/20 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                    />
                  </div>

                  <pre className="whitespace-pre-wrap font-sans text-xs text-slate-200 bg-[#070E1E] border border-slate-400/15 rounded-xl p-3.5">
                    {preparedMessage}
                  </pre>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={buildSmsUri(primaryContact.phone, preparedMessage)}
                      onClick={() =>
                        setShareStatus({
                          variant: 'info',
                          message: `Opened your device messaging app for ${primaryContact.name}. Tap Send there — if SMS cannot open on this device, use WhatsApp or Copy Text.`,
                        })
                      }
                      className="min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 active:scale-[0.98] text-white text-sm font-semibold flex items-center gap-2 transition-all duration-200"
                    >
                      <MessageSquare className="w-4 h-4" aria-hidden="true" />
                      <span>Open SMS App</span>
                    </a>

                    <a
                      href={buildWhatsAppUri(primaryContact.phone, preparedMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        setShareStatus({
                          variant: 'info',
                          message: `Opened WhatsApp for ${primaryContact.name}. Tap Send inside WhatsApp to deliver.`,
                        })
                      }
                      className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#162952] hover:bg-[#1E3566] border border-violet-300/25 active:scale-[0.98] text-white text-sm font-semibold flex items-center gap-2 transition-all duration-200"
                    >
                      <Send className="w-4 h-4 text-violet-200" aria-hidden="true" />
                      <span>WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => void handleCopyPrepared()}
                      className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0A1429] border border-slate-400/20 hover:bg-[#132240] text-sm font-semibold text-slate-200 flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      {copied ? <Check className="w-4 h-4 text-teal-300" /> : <Copy className="w-4 h-4" />}
                      <span>{copied ? 'Copied' : 'Copy Text'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : null}

          {shareStatus && (
            <NoticeBanner
              variant={shareStatus.variant}
              message={shareStatus.message}
              role="status"
            />
          )}
        </div>

        {/* Consent & Reliability Info Card */}
        <div className="lg:col-span-5 bg-[#0F1C36]/80 backdrop-blur-md rounded-3xl border border-slate-400/15 shadow-[0_18px_40px_-18px_rgba(2,8,23,0.7)] p-6 space-y-4">
          <div className="w-10 h-10 rounded-xl bg-violet-400/15 border border-violet-300/25 text-violet-200 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="font-display text-lg font-bold text-white">
            Consent & Delivery Transparency
          </h3>
          <ul className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
            <li>
              <strong className="text-white">Explicit consent required:</strong> SheSafe never transmits your location or sends messages behind your back.
            </li>
            <li>
              <strong className="text-white">Real messaging handoff:</strong> When you tap “Open SMS App”, your device’s default messaging app opens pre-filled so you can confirm and press Send.
            </li>
            <li>
              <strong className="text-white">Current location status:</strong>{' '}
              {geoPermission === PermissionStateValue.GRANTED
                ? 'Browser location permission is granted.'
                : geoPermission === PermissionStateValue.DENIED
                  ? 'Location permission is currently denied. You can retry after allowing it or type a landmark manually.'
                  : geoPermission === PermissionStateValue.UNSUPPORTED
                    ? 'Location is unsupported on this browser or device. Type a landmark manually.'
                    : 'Browser will prompt for location permission when you click Share Current Location.'}
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
