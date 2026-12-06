import React, {
  useState,
  useEffect,
  useRef,
  type ReactNode,
  type ChangeEvent,
} from "react";
import type { User } from "firebase/auth";
import { auth } from "../firebase/config";
import {
  changeUserPassword,
  linkGoogleProvider,
  sendPasswordReset,
  unlinkGoogleProvider,
} from "../firebase/auth";
import {
  exportUserData,
  submitFeedbackReport,
  updateUserProfile,
  writeSystemLog,
  type UserProfileData,
} from "../firebase/firestore";
import { uploadUserMedia } from "../firebase/storage";
import {
  useTheme,
  useSettings,
  FONT_SCALE_VALUES,
  hashAppLockPin,
  DEFAULT_USER_SETTINGS,
  type FontSizeScale,
  type ChatViewMode,
  type UserSettingsDoc,
} from "../theme/ThemeContext";
import {
  THEME_DEFINITIONS,
  applyTokensToDocument,
  type ThemeId,
  type ThemeMode,
} from "../theme/palettes";
import { useLanguage } from "../i18n/LanguageContext";
import { getThemeDetails } from "../i18n/translations";
import { CompanionAvatar } from "./CompanionAvatar";
import ThemedSwitch from "./common/ThemedSwitch";

export function getAnimalFromPreset(preset?: string): "Cat" | "Dog" | "Bunny" | "Bear" | "Fox" | "Panda" | null {
  if (!preset) return null;
  const p = preset.trim().toLowerCase();
  if (p === "cat" || p === "🐱") return "Cat";
  if (p === "dog" || p === "🐶") return "Dog";
  if (p === "bunny" || p === "🐰") return "Bunny";
  if (p === "bear" || p === "🐻") return "Bear";
  if (p === "fox" || p === "🦊") return "Fox";
  if (p === "panda" || p === "🐼") return "Panda";
  return null;
}

function getScopedProfileKey(uid?: string | null): string {
  const clean = (uid || "").trim();
  return clean ? `ony_profile_customization_v2_${clean}` : "ony_profile_customization_v2_signed_out";
}

export interface StoredProfileCustomization {
  displayName: string;
  preferredName?: string;
  bio?: string;
  avatarUrl?: string;
  avatarType?: "initials" | "photo" | "preset";
  presetAvatar?: string;
  ageRange?: string;
  pronouns?: string;
}

export interface StoredAppearanceSettings {
  themeMode: "light" | "dark" | "system";
  themeId?: ThemeId;
  fontSizeScale: "small" | "default" | "large" | "extraLarge";
  fontSizePercent?: number;
}

export function loadStoredProfile(uid?: string | null): StoredProfileCustomization {
  const cleanUid = (uid || auth.currentUser?.uid || "").trim();
  if (!cleanUid) {
    return {
      displayName: "",
      avatarType: "initials",
      ageRange: "18-24",
      pronouns: "prefer not to say",
    };
  }
  try {
    const raw = localStorage.getItem(getScopedProfileKey(cleanUid));
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    displayName: "",
    avatarType: "initials",
    ageRange: "18-24",
    pronouns: "prefer not to say",
  };
}

export function saveStoredProfile(profile: StoredProfileCustomization, uid?: string | null) {
  const cleanUid = (uid || auth.currentUser?.uid || "").trim();
  if (!cleanUid) return;
  try {
    localStorage.setItem(getScopedProfileKey(cleanUid), JSON.stringify(profile));
  } catch {}
}

export function applyAppearanceToDom(settings: StoredAppearanceSettings) {
  if (typeof document === "undefined") return;
  const tId = settings.themeId || "peach";
  const tMode = settings.themeMode || "system";
  const percent = settings.fontSizePercent || FONT_SCALE_VALUES[settings.fontSizeScale || "default"] || 100;
  applyTokensToDocument(tId, tMode, percent);
}

// ==========================================
// Settings Dedicated SVG Icon Component
// ==========================================

export function SettingsIcon({ name, className = "" }: { name: string; className?: string }) {
  const iconPaths: Record<string, ReactNode> = {
    user: (
      <>
        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </>
    ),
    edit: (
      <>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
      </>
    ),
    creditCard: (
      <>
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <line x1="2" y1="10" x2="22" y2="10" />
      </>
    ),
    key: (
      <>
        <path d="m21 2-2 2m-1.5 1.5L14 9l-2-2-4 4 2 2-3 3H3v4h4v-2l2-2 2 2 4-4-2-2 3.5-3.5" />
        <circle cx="7.5" cy="16.5" r=".5" fill="currentColor" />
      </>
    ),
    link: (
      <>
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </>
    ),
    globe: (
      <>
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </>
    ),
    messageCircle: (
      <>
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      </>
    ),
    palette: (
      <>
        <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
        <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
        <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
        <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.563-2.512 5.563-5.563C22 6.5 17.5 2 12 2z" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </>
    ),
    volume: (
      <>
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
      </>
    ),
    shield: (
      <>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </>
    ),
    phone: (
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    ),
    lock: (
      <>
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </>
    ),
    fileText: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </>
    ),
    helpCircle: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </>
    ),
    messageSquare: (
      <>
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </>
    ),
    alertTriangle: (
      <>
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </>
    ),
    info: (
      <>
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="16" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
      </>
    ),
    download: (
      <>
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" y1="15" x2="12" y2="3" />
      </>
    ),
    trash: (
      <>
        <polyline points="3 6 5 6 21 6" />
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        <line x1="10" y1="11" x2="10" y2="17" />
        <line x1="14" y1="11" x2="14" y2="17" />
      </>
    ),
    logOut: (
      <>
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" y1="12" x2="9" y2="12" />
      </>
    ),
    chevron: <path d="m9 18 6-6-6-6" />,
    sparkles: (
      <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
    ),
    sun: (
      <>
        <circle cx="12" cy="12" r="5" />
        <line x1="12" y1="1" x2="12" y2="3" />
        <line x1="12" y1="21" x2="12" y2="23" />
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
        <line x1="1" y1="12" x2="3" y2="12" />
        <line x1="21" y1="12" x2="23" y2="12" />
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
      </>
    ),
    moon: <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />,
    monitor: (
      <>
        <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
      </>
    ),
    check: <polyline points="20 6 9 17 4 12" />,
    eye: (
      <>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    eyeOff: (
      <>
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </>
    ),
    camera: (
      <>
        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
        <circle cx="12" cy="13" r="4" />
      </>
    ),
    x: <line x1="18" y1="6" x2="6" y2="18" />,
  };

  return (
    <svg
      className={`settings-svg-icon ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[name] || iconPaths.info}
    </svg>
  );
}

// ==========================================
// 1. REUSABLE SETTINGS COMPONENTS
// ==========================================

export interface SettingsHeaderProps {
  displayName: string;
  email?: string;
  avatarUrl?: string;
  presetAvatar?: string;
  onEditProfile: () => void;
  companion?: string;
}

export function SettingsHeader({
  displayName,
  email,
  avatarUrl,
  presetAvatar,
  onEditProfile,
  companion,
}: SettingsHeaderProps) {
  const { t } = useLanguage();
  const cleanName = displayName.trim() || t.settings_default_name;
  const initials = cleanName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("") || "O";

  const animalPreset = getAnimalFromPreset(presetAvatar) || getAnimalFromPreset(companion);

  return (
    <div
      className="settings-header-card"
      onClick={onEditProfile}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onEditProfile();
        }
      }}
      aria-label={t.a11y_profile_tap_edit.replace("{name}", cleanName)}
    >
      <div className="settings-header-avatar-slot">
        {avatarUrl ? (
          <img src={avatarUrl} alt={cleanName} className="settings-header-avatar-img" />
        ) : animalPreset ? (
          <CompanionAvatar animal={animalPreset} size="sm" mood="idle" />
        ) : presetAvatar ? (
          <span className="settings-header-avatar-emoji">{presetAvatar}</span>
        ) : (
          <div className="settings-header-avatar-initials">{initials}</div>
        )}
      </div>

      <div className="settings-header-text">
        <h2 className="settings-header-title">{cleanName}</h2>
        <p className="settings-header-subtitle">{email || t.settings_header_default_sub}</p>
      </div>

      <div className="settings-header-action" title={t.profile_edit_title}>
        <span className="settings-header-edit-pill">
          <SettingsIcon name="edit" />
          <span>{t.settings_header_edit}</span>
        </span>
      </div>
    </div>
  );
}

export interface SettingsSectionProps {
  title: string;
  children: ReactNode;
  className?: string;
}

export function SettingsSection({ title, children, className = "" }: SettingsSectionProps) {
  return (
    <section className={`settings-section-container ${className}`}>
      <span className="settings-section-title">{title}</span>
      <div className="settings-section-card">{children}</div>
    </section>
  );
}

export interface SettingsRowProps {
  icon: string | ReactNode;
  title: string;
  subtitle?: string;
  onClick?: () => void;
  rightElement?: ReactNode;
  destructive?: boolean;
  badge?: string | number;
  disabled?: boolean;
  ariaLabel?: string;
  isStandalone?: boolean;
}

export function SettingsRow({
  icon,
  title,
  subtitle,
  onClick,
  rightElement,
  destructive = false,
  badge,
  disabled = false,
  ariaLabel,
  isStandalone = false,
}: SettingsRowProps) {
  const content = (
    <>
      <div className={`settings-row-icon-box ${destructive ? "destructive" : ""}`}>
        {typeof icon === "string" ? <SettingsIcon name={icon} /> : icon}
      </div>

      <div className="settings-row-text-col">
        <strong className={`settings-row-title ${destructive ? "destructive" : ""}`}>
          {title}
        </strong>
        {subtitle && <small className="settings-row-subtitle">{subtitle}</small>}
      </div>

      <div className="settings-row-right-col">
        {badge !== undefined && badge !== "" && (
          <span className="settings-row-badge">{badge}</span>
        )}
        {rightElement ? (
          rightElement
        ) : onClick ? (
          <SettingsIcon name="chevron" className="settings-row-chevron" />
        ) : null}
      </div>
    </>
  );

  if (isStandalone) {
    return (
      <div
        className="settings-standalone-card"
        onClick={disabled ? undefined : onClick}
        role={onClick ? "button" : undefined}
        tabIndex={onClick && !disabled ? 0 : undefined}
        onKeyDown={(e) => {
          if (onClick && !disabled && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onClick();
          }
        }}
        aria-label={ariaLabel || `${title}${subtitle ? `. ${subtitle}` : ""}`}
      >
        <div className="settings-row standalone-row">{content}</div>
      </div>
    );
  }

  return (
    <button
      type="button"
      className={`settings-row ${destructive ? "destructive" : ""}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel || `${title}${subtitle ? `. ${subtitle}` : ""}`}
    >
      {content}
    </button>
  );
}

// ==========================================
// 2. NEW SCREEN: EDIT PROFILE
// ==========================================

export interface EditProfileScreenProps {
  back: () => void;
  currentDisplayName: string;
  onSaveDisplayName: (name: string) => void;
  currentEmail?: string;
  initialProfile?: UserProfileData | null;
  notify: (msg: string) => void;
  currentUser?: User | null;
}

const PRESET_AVATARS = [
  { emoji: "🐱", name: "Cat" },
  { emoji: "🐶", name: "Dog" },
  { emoji: "🐰", name: "Bunny" },
  { emoji: "🐻", name: "Bear" },
  { emoji: "🦊", name: "Fox" },
  { emoji: "🐼", name: "Panda" },
  { emoji: "🌸", name: "Blossom" },
  { emoji: "☀️", name: "Sun" },
];

export function EditProfileScreen({
  back,
  currentDisplayName,
  onSaveDisplayName,
  currentEmail,
  initialProfile,
  notify,
  currentUser,
}: EditProfileScreenProps) {
  const { t } = useLanguage();
  const uid = currentUser?.uid || auth.currentUser?.uid || "";
  const stored = loadStoredProfile(uid);

  const initialAvatarUrlRaw = initialProfile?.avatarUrl || stored.avatarUrl || "";
  const isHttpAvatar = initialAvatarUrlRaw.startsWith("http://") || initialAvatarUrlRaw.startsWith("https://");
  const initialAvatarType: "initials" | "photo" | "preset" = isHttpAvatar
    ? "photo"
    : initialAvatarUrlRaw
      ? "preset"
      : stored.avatarType || "initials";

  const [username, setUsername] = useState(
    currentDisplayName || initialProfile?.displayName || stored.displayName || "ONY Member",
  );
  const [preferredName, setPreferredName] = useState(
    initialProfile?.preferredName ?? stored.preferredName ?? "",
  );
  const [bio, setBio] = useState(initialProfile?.bio ?? stored.bio ?? "");
  const [avatarType, setAvatarType] = useState<"initials" | "photo" | "preset">(initialAvatarType);
  const [avatarUrl, setAvatarUrl] = useState<string>(isHttpAvatar ? initialAvatarUrlRaw : "");
  const [presetAvatar, setPresetAvatar] = useState<string>(
    !isHttpAvatar && initialAvatarUrlRaw ? initialAvatarUrlRaw : stored.presetAvatar || "🐱",
  );
  const [pendingPhotoFile, setPendingPhotoFile] = useState<File | null>(null);
  const [ageRange, setAgeRange] = useState(initialProfile?.ageRange || stored.ageRange || "18-24");
  const [pronouns, setPronouns] = useState(
    initialProfile?.pronouns || stored.pronouns || "prefer not to say",
  );
  const [customPronouns, setCustomPronouns] = useState("");

  const [showDiscardModal, setShowDiscardModal] = useState(false);
  const [showPresetModal, setShowPresetModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewObjectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewObjectUrlRef.current) {
        URL.revokeObjectURL(previewObjectUrlRef.current);
      }
    };
  }, []);

  const initialValuesRef = useRef({
    username: currentDisplayName || initialProfile?.displayName || stored.displayName || "ONY Member",
    preferredName: initialProfile?.preferredName ?? stored.preferredName ?? "",
    bio: initialProfile?.bio ?? stored.bio ?? "",
    avatarType: initialAvatarType,
    avatarUrl: isHttpAvatar ? initialAvatarUrlRaw : "",
    presetAvatar: !isHttpAvatar && initialAvatarUrlRaw ? initialAvatarUrlRaw : stored.presetAvatar || "🐱",
    ageRange: initialProfile?.ageRange || stored.ageRange || "18-24",
    pronouns: initialProfile?.pronouns || stored.pronouns || "prefer not to say",
    customPronouns: "",
  });

  // Inline Validation
  const trimmedUsername = username.trim();
  let usernameError = "";
  if (!trimmedUsername) {
    usernameError = t.profile_err_username_required;
  } else if (trimmedUsername.length < 2) {
    usernameError = t.profile_err_username_min;
  } else if (trimmedUsername.length > 30) {
    usernameError = t.profile_err_username_max;
  }

  const isDirty =
    username !== initialValuesRef.current.username ||
    preferredName !== initialValuesRef.current.preferredName ||
    bio !== initialValuesRef.current.bio ||
    avatarType !== initialValuesRef.current.avatarType ||
    avatarUrl !== initialValuesRef.current.avatarUrl ||
    Boolean(pendingPhotoFile) ||
    presetAvatar !== initialValuesRef.current.presetAvatar ||
    ageRange !== initialValuesRef.current.ageRange ||
    pronouns !== initialValuesRef.current.pronouns ||
    customPronouns !== initialValuesRef.current.customPronouns;

  const isValid = !usernameError;
  const canSave = isDirty && isValid && !isSaving;

  const handleBackAttempt = () => {
    if (isDirty) {
      setShowDiscardModal(true);
    } else {
      back();
    }
  };

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      notify(t.profile_toast_image_only);
      return;
    }

    if (previewObjectUrlRef.current) {
      URL.revokeObjectURL(previewObjectUrlRef.current);
    }
    const objUrl = URL.createObjectURL(file);
    previewObjectUrlRef.current = objUrl;
    setPendingPhotoFile(file);
    setAvatarUrl(objUrl);
    setAvatarType("photo");
    notify(t.profile_toast_photo_selected);
  };

  const handleSave = async () => {
    if (!canSave) return;
    if (!uid) {
      notify(t.profile_toast_signin);
      return;
    }
    setIsSaving(true);

    const resolvedPronouns =
      pronouns === "Custom" && customPronouns.trim() ? customPronouns.trim() : pronouns;

    try {
      let resolvedPhotoUrl = avatarType === "photo" ? avatarUrl : "";
      if (avatarType === "photo" && pendingPhotoFile) {
        const uploaded = await uploadUserMedia(uid, "avatars", pendingPhotoFile, {
          maxDimension: 512,
        });
        resolvedPhotoUrl = uploaded.url;
      }

      const persistedAvatarValue =
        avatarType === "photo" ? resolvedPhotoUrl : avatarType === "preset" ? presetAvatar : "";

      await updateUserProfile(uid, {
        displayName: trimmedUsername,
        bio: bio.trim(),
        avatarUrl: persistedAvatarValue,
        preferredName: preferredName.trim(),
        ageRange,
        pronouns: resolvedPronouns,
      } as Partial<UserProfileData>);

      const profileData: StoredProfileCustomization = {
        displayName: trimmedUsername,
        preferredName: preferredName.trim(),
        bio: bio.trim(),
        avatarType,
        avatarUrl: avatarType === "photo" ? resolvedPhotoUrl : "",
        presetAvatar: avatarType === "preset" ? presetAvatar : "",
        ageRange,
        pronouns: resolvedPronouns,
      };
      saveStoredProfile(profileData, uid);
      onSaveDisplayName(trimmedUsername);

      writeSystemLog({
        level: "info",
        category: "auth",
        action: "PROFILE_UPDATED",
        message: `User updated profile. Display name set to "${trimmedUsername}".`,
      }).catch(() => {});

      notify(t.profile_toast_saved);
      back();
    } catch (err: any) {
      console.error("[EditProfile] Save failed:", err);
      notify(err?.message || t.profile_toast_save_failed);
    } finally {
      setIsSaving(false);
    }
  };

  const initials = trimmedUsername
    ? trimmedUsername
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() || "")
        .join("")
    : "O";

  return (
    <div className="settings-subpage">
      {/* Header */}
      <div className="settings-page-header">
        <button
          type="button"
          className="settings-back-btn"
          onClick={handleBackAttempt}
          aria-label={t.a11y_go_back}
        >
          <SettingsIcon name="chevron" className="rotate-180" />
        </button>
        <div className="settings-page-header-title">
          <h1>{t.profile_edit_title}</h1>
          <p>{t.profile_edit_sub}</p>
        </div>
        <button
          type="button"
          className="settings-save-header-btn"
          disabled={!canSave}
          onClick={handleSave}
          aria-label={t.a11y_save_profile}
        >
          {isSaving ? t.saving : t.common_save}
        </button>
      </div>

      <div className="settings-subpage-content">
        {/* Avatar Section */}
        <div className="edit-profile-avatar-center">
          <div className="edit-profile-avatar-large">
            {avatarType === "photo" && avatarUrl ? (
              <img src={avatarUrl} alt={t.alt_avatar_preview} className="edit-profile-avatar-img" />
            ) : avatarType === "preset" ? (
              getAnimalFromPreset(presetAvatar) ? (
                <CompanionAvatar
                  animal={getAnimalFromPreset(presetAvatar)!}
                  size="lg"
                  mood="happy"
                  interactive
                />
              ) : (
                <span className="edit-profile-avatar-emoji">{presetAvatar}</span>
              )
            ) : (
              <div className="edit-profile-avatar-initials">{initials}</div>
            )}
          </div>

          <div className="edit-profile-avatar-actions">
            <button
              type="button"
              className="edit-avatar-chip-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              <SettingsIcon name="camera" />
              <span>{t.profile_upload_photo}</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: "none" }}
              accept="image/*"
              onChange={handlePhotoUpload}
            />

            <button
              type="button"
              className="edit-avatar-chip-btn"
              onClick={() => setShowPresetModal(true)}
            >
              <SettingsIcon name="sparkles" />
              <span>{t.profile_choose_preset}</span>
            </button>

            <button
              type="button"
              className={`edit-avatar-chip-btn ${avatarType === "initials" ? "active" : ""}`}
              onClick={() => setAvatarType("initials")}
            >
              <SettingsIcon name="user" />
              <span>{t.profile_initials_btn}</span>
            </button>
          </div>
        </div>

        {/* Form Fields */}
        <div className="edit-profile-form-card">
          {/* Username */}
          <div className="form-field-group">
            <label htmlFor="edit-username" className="form-field-label">
              {t.profile_label_username} <span className="required-star">*</span>
            </label>
            <input
              id="edit-username"
              type="text"
              className={`settings-text-input ${usernameError ? "error" : ""}`}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              maxLength={30}
              placeholder={t.profile_name_placeholder}
            />
            {usernameError && <span className="form-field-error-text">{usernameError}</span>}
            <small className="form-field-hint">
              {t.profile_username_hint}
            </small>
          </div>

          {/* Preferred Name */}
          <div className="form-field-group">
            <label htmlFor="edit-pref-name" className="form-field-label">
              {t.profile_label_pref_name}
            </label>
            <input
              id="edit-pref-name"
              type="text"
              className="settings-text-input"
              value={preferredName}
              onChange={(e) => setPreferredName(e.target.value)}
              maxLength={30}
              placeholder={t.profile_pronoun_placeholder}
            />
            <small className="form-field-hint">{t.profile_name_helper}</small>
          </div>

          {/* Bio */}
          <div className="form-field-group">
            <div className="label-with-counter">
              <label htmlFor="edit-bio" className="form-field-label">
                {t.profile_label_bio}
              </label>
              <span className="char-counter">{bio.length}/160</span>
            </div>
            <textarea
              id="edit-bio"
              className="settings-textarea"
              value={bio}
              onChange={(e) => setBio(e.target.value.slice(0, 160))}
              placeholder={t.profile_bio_placeholder}
              rows={3}
            />
          </div>

          {/* Age Range */}
          <div className="form-field-group">
            <label htmlFor="edit-age" className="form-field-label">
              {t.profile_label_age}
            </label>
            <select
              id="edit-age"
              className="settings-select"
              value={ageRange}
              onChange={(e) => setAgeRange(e.target.value)}
            >
              <option value="Under 18">{t.profile_age_under18}</option>
              <option value="18-24">{t.profile_age_18_24}</option>
              <option value="25-34">{t.profile_age_25_34}</option>
              <option value="35-44">{t.profile_age_35_44}</option>
              <option value="45+">{t.profile_age_45}</option>
              <option value="Prefer not to say">{t.profile_age_not_say}</option>
            </select>
          </div>

          {/* Pronouns */}
          <div className="form-field-group">
            <label htmlFor="edit-pronouns" className="form-field-label">
              {t.profile_label_pronouns}
            </label>
            <select
              id="edit-pronouns"
              className="settings-select"
              value={pronouns}
              onChange={(e) => setPronouns(e.target.value)}
            >
              <option value="she/her">{t.profile_pronoun_she}</option>
              <option value="he/him">{t.profile_pronoun_he}</option>
              <option value="they/them">{t.profile_pronoun_they}</option>
              <option value="prefer not to say">{t.profile_age_not_say}</option>
              <option value="Custom">{t.profile_pronoun_custom}</option>
            </select>
            {pronouns === "Custom" && (
              <input
                type="text"
                className="settings-text-input"
                style={{ marginTop: "8px" }}
                value={customPronouns}
                onChange={(e) => setCustomPronouns(e.target.value)}
                placeholder={t.profile_pronoun_input}
                maxLength={20}
              />
            )}
          </div>

          {/* Account Email (Read-Only) */}
          {currentEmail && (
            <div className="form-field-group">
              <label className="form-field-label">{t.profile_email_row}</label>
              <div className="settings-readonly-badge">
                <SettingsIcon name="shield" />
                <span>{currentEmail}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Preset Modal */}
      {showPresetModal && (
        <div className="settings-modal-overlay" onClick={() => setShowPresetModal(false)}>
          <div className="settings-modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 className="settings-modal-title">{t.companion_preset_title}</h3>
            <p className="settings-modal-desc">{t.companion_preset_sub}</p>
            <div className="preset-grid">
              {PRESET_AVATARS.map((p) => {
                const animalName = getAnimalFromPreset(p.emoji) || getAnimalFromPreset(p.name);
                return (
                  <button
                    type="button"
                    key={p.name}
                    className={`preset-choice-btn ${presetAvatar === p.emoji || presetAvatar === p.name ? "selected" : ""}`}
                    onClick={() => {
                      setPresetAvatar(p.emoji);
                      setAvatarType("preset");
                      setShowPresetModal(false);
                    }}
                  >
                    {animalName ? (
                      <CompanionAvatar animal={animalName} size="md" interactive />
                    ) : (
                      <span className="preset-choice-emoji">{p.emoji}</span>
                    )}
                    <span className="preset-choice-name">{p.name}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className="settings-btn secondary full"
              style={{ marginTop: "16px" }}
              onClick={() => setShowPresetModal(false)}
            >
              {t.common_close}
            </button>
          </div>
        </div>
      )}

      {/* Discard Changes Modal */}
      {showDiscardModal && (
        <div className="settings-modal-overlay" onClick={() => setShowDiscardModal(false)}>
          <div className="settings-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="settings-modal-icon-alert">
              <SettingsIcon name="alertTriangle" />
            </div>
            <h3 className="settings-modal-title">{t.profile_discard_changes}</h3>
            <p className="settings-modal-desc">
              {t.profile_discard_desc}
            </p>
            <div className="settings-modal-actions">
              <button
                type="button"
                className="settings-btn secondary"
                onClick={() => setShowDiscardModal(false)}
              >
                {t.profile_keep_editing}
              </button>
              <button
                type="button"
                className="settings-btn danger"
                onClick={() => {
                  setShowDiscardModal(false);
                  back();
                }}
                >
                  {t.profile_discard_btn}
                </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 3. NEW SCREEN: APPEARANCE
// ==========================================

export interface AppearanceScreenProps {
  back: () => void;
  notify: (msg: string) => void;
}

export function AppearanceScreen({ back, notify }: AppearanceScreenProps) {
  const {
    themeId,
    setColorTheme,
    themeMode,
    setThemeMode,
    effectiveMode,
    fontSizeScale,
    setFontSizeScale,
    fontSizePercent,
    setFontScalePercent,
    chatViewMode,
    setChatViewMode,
    tokens,
  } = useTheme();
  const { t, language } = useLanguage();

  const handleSelectMode = (mode: "light" | "dark" | "system") => {
    setThemeMode(mode);
    notify(t.appearance_toast_mode.replace("{mode}", mode));
  };

  const handleSelectChatViewMode = (mode: ChatViewMode) => {
    setChatViewMode(mode);
    notify(
      mode === "companion"
        ? t.appearance_toast_companion_mode
        : t.appearance_toast_classic_mode,
    );
  };

  const handleSelectPalette = (id: ThemeId) => {
    setColorTheme(id);
    const def = THEME_DEFINITIONS[id];
    notify(t.appearance_toast_theme.replace("{name}", def.name));
  };

  const presetScales: { id: FontSizeScale; label: string; pct: number }[] = [
    { id: "small", label: t.appearance_scale_small, pct: 85 },
    { id: "default", label: t.appearance_scale_default, pct: 100 },
    { id: "large", label: t.appearance_scale_large, pct: 115 },
    { id: "extraLarge", label: t.appearance_scale_xl, pct: 130 },
  ];

  const handlePresetScale = (scale: FontSizeScale) => {
    setFontSizeScale(scale);
    notify(t.appearance_toast_text_size.replace("{scale}", scale));
  };

  const handleSliderChange = (newPct: number) => {
    setFontScalePercent(newPct);
  };

  return (
    <div className="settings-subpage">
      <div className="settings-page-header">
        <button type="button" className="settings-back-btn" onClick={back} aria-label={t.a11y_go_back}>
          <SettingsIcon name="chevron" className="rotate-180" />
        </button>
        <div className="settings-page-header-title">
          <h1>{t.appearance_title}</h1>
          <p>{t.appearance_sub}</p>
        </div>
      </div>

      <div className="settings-subpage-content">
        {/* Theme Mode Selector */}
        <SettingsSection title={t.section_theme_mode}>
          <div className="appearance-theme-grid">
            <button
              type="button"
              className={`theme-mode-card ${themeMode === "light" ? "active" : ""}`}
              onClick={() => handleSelectMode("light")}
            >
              <div className="theme-mode-icon-circle light">
                <SettingsIcon name="sun" />
              </div>
              <strong className="theme-mode-name">{t.theme_mode_light}</strong>
              <small className="theme-mode-sub">{t.theme_mode_daylight}</small>
              {themeMode === "light" && <div className="theme-mode-check"><SettingsIcon name="check" /></div>}
            </button>

            <button
              type="button"
              className={`theme-mode-card ${themeMode === "dark" ? "active" : ""}`}
              onClick={() => handleSelectMode("dark")}
            >
              <div className="theme-mode-icon-circle dark">
                <SettingsIcon name="moon" />
              </div>
              <strong className="theme-mode-name">{t.theme_mode_dark}</strong>
              <small className="theme-mode-sub">{t.theme_mode_contrast}</small>
              {themeMode === "dark" && <div className="theme-mode-check"><SettingsIcon name="check" /></div>}
            </button>

            <button
              type="button"
              className={`theme-mode-card ${themeMode === "system" ? "active" : ""}`}
              onClick={() => handleSelectMode("system")}
            >
              <div className="theme-mode-icon-circle system">
                <SettingsIcon name="monitor" />
              </div>
              <strong className="theme-mode-name">{t.theme_mode_system}</strong>
              <small className="theme-mode-sub">{t.theme_mode_matches_device.replace("{mode}", effectiveMode)}</small>
              {themeMode === "system" && <div className="theme-mode-check"><SettingsIcon name="check" /></div>}
            </button>
          </div>
        </SettingsSection>

        {/* Chat View Mode Selector */}
        <SettingsSection title={t.section_chat_mode}>
          <p
            style={{
              margin: "0 0 12px 0",
              fontSize: "var(--font-body-sm, 13px)",
              color: "var(--theme-text-secondary)",
            }}
          >
            {t.appearance_chat_intro}
          </p>
          <div className="appearance-chat-mode-grid">
            <button
              type="button"
              className={`theme-mode-card ${chatViewMode === "companion" ? "active" : ""}`}
              onClick={() => handleSelectChatViewMode("companion")}
              aria-pressed={chatViewMode === "companion"}
              style={{ minHeight: "44px" }}
            >
              <div
                className="theme-mode-icon-circle"
                style={{
                  backgroundColor: "var(--theme-icon-container-bg)",
                  color: "var(--theme-primary)",
                }}
              >
                <SettingsIcon name="user" />
              </div>
              <strong className="theme-mode-name">{t.chat_mode_companion}</strong>
              <small className="theme-mode-sub">{t.chat_mode_companion_sub}</small>
              {chatViewMode === "companion" && (
                <div className="theme-mode-check">
                  <SettingsIcon name="check" />
                </div>
              )}
            </button>

            <button
              type="button"
              className={`theme-mode-card ${chatViewMode === "classic" ? "active" : ""}`}
              onClick={() => handleSelectChatViewMode("classic")}
              aria-pressed={chatViewMode === "classic"}
              style={{ minHeight: "44px" }}
            >
              <div
                className="theme-mode-icon-circle"
                style={{
                  backgroundColor: "var(--theme-icon-container-bg)",
                  color: "var(--theme-primary)",
                }}
              >
                <SettingsIcon name="messageCircle" />
              </div>
              <strong className="theme-mode-name">{t.chat_mode_classic}</strong>
              <small className="theme-mode-sub">{t.chat_mode_classic_sub}</small>
              {chatViewMode === "classic" && (
                <div className="theme-mode-check">
                  <SettingsIcon name="check" />
                </div>
              )}
            </button>
          </div>
        </SettingsSection>

        {/* Color Palette Picker */}
        <SettingsSection title={t.section_palette}>
          <p style={{ margin: "0 0 12px 0", fontSize: "0.88rem", color: "var(--theme-text-secondary)" }}>
            {t.appearance_palette_note}
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
              gap: "10px",
            }}
          >
            {(Object.keys(THEME_DEFINITIONS) as ThemeId[]).map((id) => {
              const def = THEME_DEFINITIONS[id];
              const isSelected = themeId === id;
              const modeTokens = effectiveMode === "dark" ? def.dark : def.light;
              const details = getThemeDetails(id, def.name, def.note, language);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectPalette(id)}
                  aria-pressed={isSelected}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    padding: "12px",
                    borderRadius: "14px",
                    border: isSelected ? "2px solid var(--theme-primary)" : "1.5px solid var(--theme-border)",
                    backgroundColor: isSelected ? "var(--theme-surface-elevated)" : "var(--theme-surface)",
                    boxShadow: isSelected ? "0 4px 12px var(--theme-shadow)" : "none",
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "all 0.2s ease",
                    position: "relative",
                  }}
                >
                  {/* Live Light/Dark Swatch Preview from single source of truth */}
                  <div
                    style={{
                      width: "100%",
                      height: "38px",
                      borderRadius: "10px",
                      marginBottom: "9px",
                      background: `linear-gradient(135deg, ${modeTokens.gradientStart}, ${modeTokens.gradientEnd})`,
                      display: "flex",
                      alignItems: "flex-end",
                      justifyContent: "space-between",
                      padding: "6px",
                      boxSizing: "border-box",
                      border: `1px solid ${modeTokens.border}`,
                    }}
                  >
                    <div style={{ display: "flex", gap: "4px" }}>
                      <span
                        style={{
                          width: "14px",
                          height: "14px",
                          borderRadius: "50%",
                          backgroundColor: modeTokens.primary,
                          border: `1.5px solid ${modeTokens.surface}`,
                          boxShadow: "var(--theme-shadow-xs)",
                        }}
                      />
                      <span
                        style={{
                          width: "14px",
                          height: "14px",
                          borderRadius: "50%",
                          backgroundColor: modeTokens.accent,
                          border: `1.5px solid ${modeTokens.surface}`,
                          boxShadow: "var(--theme-shadow-xs)",
                        }}
                      />
                    </div>
                    <span
                      style={{
                        width: "16px",
                        height: "8px",
                        borderRadius: "999px",
                        backgroundColor: modeTokens.surface,
                        opacity: 0.9,
                      }}
                    />
                  </div>
                  <strong
                    style={{
                      fontSize: "0.88rem",
                      fontWeight: 600,
                      color: "var(--theme-text-primary)",
                      lineHeight: 1.2,
                    }}
                  >
                    {details.name}
                  </strong>
                  <span
                    style={{
                      fontSize: "0.74rem",
                      color: "var(--theme-text-secondary)",
                      marginTop: "3px",
                      lineHeight: 1.2,
                    }}
                  >
                    {details.note}
                  </span>
                  {isSelected && (
                    <div
                      style={{
                        position: "absolute",
                        top: "8px",
                        right: "8px",
                        width: "18px",
                        height: "18px",
                        borderRadius: "50%",
                        backgroundColor: "var(--theme-primary)",
                        color: "var(--theme-on-primary)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "calc(11px * var(--font-scale, 1))",
                      }}
                    >
                      ✓
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </SettingsSection>

        {/* Text Size Slider & Live Preview */}
        <SettingsSection title={t.section_text_size}>
          <div className="text-size-slider-box">
            <div className="text-size-label-row">
              <span>{t.appearance_text_scale}</span>
              <strong>{fontSizePercent}% ({fontSizeScale.charAt(0).toUpperCase() + fontSizeScale.slice(1)})</strong>
            </div>

            {/* Quick preset buttons */}
            <div style={{ display: "flex", gap: "8px", marginBottom: "14px", flexWrap: "wrap" }}>
              {presetScales.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handlePresetScale(p.id)}
                  style={{
                    flex: "1 1 auto",
                    padding: "8px 10px",
                    borderRadius: "10px",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    border: fontSizeScale === p.id && fontSizePercent === p.pct
                      ? "1.5px solid var(--theme-primary)"
                      : "1px solid var(--theme-border)",
                    backgroundColor: fontSizeScale === p.id && fontSizePercent === p.pct
                      ? "var(--theme-primary)"
                      : "var(--theme-surface-elevated)",
                    color: fontSizeScale === p.id && fontSizePercent === p.pct
                      ? "var(--theme-on-primary)"
                      : "var(--theme-text-primary)",
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="slider-row">
              <span className="slider-end-label small" style={{ fontSize: "var(--font-caption, 12px)", color: "var(--theme-text-secondary)" }}>85%</span>
              <input
                type="range"
                min="85"
                max="150"
                step="5"
                value={fontSizePercent}
                onChange={(e) => handleSliderChange(Number(e.target.value))}
                className="appearance-range-slider"
                aria-label={t.a11y_text_slider}
              />
              <span className="slider-end-label large" style={{ fontSize: "var(--font-subheading, 16px)", color: "var(--theme-text-secondary)" }}>150%</span>
            </div>

            <div className="slider-ticks" style={{ color: "var(--theme-text-secondary)" }}>
              <span>{t.appearance_tick_85}</span>
              <span>{t.appearance_tick_100}</span>
              <span>{t.appearance_tick_115}</span>
              <span>{t.appearance_tick_150}</span>
            </div>

            {/* Live Reading Preview Card */}
            <div className="text-size-live-preview-container" style={{ marginTop: "16px" }}>
              <span className="live-preview-tag" style={{ color: "var(--theme-primary)", fontWeight: 700 }}>
                {t.appearance_live_preview}
              </span>
              <div
                className="live-preview-bubble"
                style={{
                  backgroundColor: "var(--theme-surface-elevated)",
                  color: "var(--theme-text-primary)",
                  border: "1px solid var(--theme-border)",
                  borderRadius: "16px",
                  padding: "16px",
                  lineHeight: 1.5,
                  boxShadow: "0 4px 14px var(--theme-shadow)",
                  transition: "font-size 0.2s ease, background-color 0.2s ease",
                }}
              >
                <div
                  className="preview-bubble-header"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    marginBottom: "10px",
                  }}
                >
                  <div
                    className="preview-avatar-mini"
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "50%",
                      backgroundColor: "var(--theme-icon-container-bg)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    🐱
                  </div>
                  <div>
                    <strong style={{ display: "block", color: "var(--theme-text-primary)" }}>{t.appearance_preview_name}</strong>
                    <small style={{ color: "var(--theme-text-secondary)" }}>{t.appearance_preview_time}</small>
                  </div>
                </div>
                <p style={{ margin: "0 0 10px 0", color: "var(--theme-text-primary)" }}>
                  {t.appearance_preview_text}
                </p>
                <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "4px 10px",
                      borderRadius: "8px",
                      backgroundColor: "var(--theme-surface-soft)",
                      color: "var(--theme-text-secondary)",
                      fontSize: "0.85em",
                    }}
                  >
                    {t.appearance_preview_mood}
                  </span>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "4px 10px",
                      borderRadius: "8px",
                      backgroundColor: "var(--theme-primary)",
                      color: "var(--theme-on-primary)",
                      fontSize: "0.85em",
                      fontWeight: 600,
                    }}
                  >
                    {t.chat_action_take_break}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </SettingsSection>
      </div>
    </div>
  );
}

// ==========================================
// 4. NEW SCREEN: NOTIFICATION SETTINGS
// ==========================================

export interface NotificationSettingsScreenProps {
  back: () => void;
  notify: (msg: string) => void;
}

export function NotificationSettingsScreen({ back, notify }: NotificationSettingsScreenProps) {
  const { t } = useLanguage();
  const { settings, updateSettings } = useSettings();

  const [dailyCheckinEnabled, setDailyCheckinEnabled] = useState(
    settings.notifications?.dailyCheckin ?? true
  );
  const [dailyCheckinTime, setDailyCheckinTime] = useState(
    settings.notifications?.dailyCheckinTime ?? "09:00"
  );

  const [quietHoursEnabled, setQuietHoursEnabled] = useState(
    settings.notifications?.quietHoursEnabled ?? true
  );
  const [quietStart, setQuietStart] = useState(
    settings.notifications?.quietHoursStart ?? "22:00"
  );
  const [quietEnd, setQuietEnd] = useState(
    settings.notifications?.quietHoursEnd ?? "08:00"
  );

  interface NotifCategories {
    reminders: boolean;
    community: boolean;
    marketplace: boolean;
    system: boolean;
  }

  const [categories, setCategories] = useState<NotifCategories>(
    settings.notifications?.categories ?? {
      reminders: true,
      community: true,
      marketplace: false,
      system: true,
    }
  );

  // Sync if settings load asynchronously
  useEffect(() => {
    if (settings.notifications) {
      setDailyCheckinEnabled(settings.notifications.dailyCheckin ?? settings.notifications.dailyCheckinEnabled ?? true);
      setDailyCheckinTime(settings.notifications.dailyCheckinTime || settings.notifications.reminderTime || "09:00");
      setQuietHoursEnabled(settings.notifications.quietHoursEnabled ?? true);
      setQuietStart(settings.notifications.quietHoursStart || "22:00");
      setQuietEnd(settings.notifications.quietHoursEnd || "08:00");
      if (settings.notifications.categories) {
        setCategories(settings.notifications.categories);
      }
    }
  }, [settings.notifications]);

  const handleSave = async () => {
    await updateSettings({
      notifications: {
        dailyCheckinEnabled,
        reminderTime: dailyCheckinTime,
        dailyCheckin: dailyCheckinEnabled,
        dailyCheckinTime,
        quietHoursEnabled,
        quietHoursStart: quietStart,
        quietHoursEnd: quietEnd,
        reminders: categories.reminders,
        community: categories.community,
        marketplace: categories.marketplace,
        system: categories.system,
        categories,
      },
    });

    writeSystemLog({
      level: "info",
      category: "privacy",
      action: "NOTIFICATION_SETTINGS_UPDATED",
      message: `Daily check-in: ${dailyCheckinEnabled ? dailyCheckinTime : "Off"}. Quiet hours: ${
        quietHoursEnabled ? quietStart + "-" + quietEnd : "Off"
      }.`,
    }).catch(() => {});

    notify(t.notif_saved_toast);
    back();
  };

  return (
    <div className="settings-subpage">
      <div className="settings-page-header">
        <button type="button" className="settings-back-btn" onClick={back} aria-label={t.a11y_go_back}>
          <SettingsIcon name="chevron" className="rotate-180" />
        </button>
        <div className="settings-page-header-title">
          <h1>{t.notifications_title}</h1>
          <p>{t.notifications_sub}</p>
        </div>
        <button type="button" className="settings-save-header-btn" onClick={handleSave}>
          Save
        </button>
      </div>

      <div className="settings-subpage-content">
        {/* Daily Check-in Reminder */}
        <SettingsSection title={t.section_daily_checkin}>
          <ThemedSwitch
            checked={dailyCheckinEnabled}
            onChange={(v) => setDailyCheckinEnabled(v)}
            label={t.notif_daily_label}
            description={t.notif_daily_desc}
            onStatusText={t.notif_status_on_reminders}
            offStatusText={t.notif_status_off}
            ariaLabel={t.notif_daily_label}
          />

          {dailyCheckinEnabled && (
            <div className="settings-time-picker-row">
              <label htmlFor="daily-time-picker">{t.notif_reminder_time}</label>
              <input
                id="daily-time-picker"
                type="time"
                className="settings-time-input"
                value={dailyCheckinTime}
                onChange={(e) => setDailyCheckinTime(e.target.value)}
              />
            </div>
          )}
        </SettingsSection>

        {/* Quiet Hours */}
        <SettingsSection title={t.section_quiet_hours}>
          <ThemedSwitch
            checked={quietHoursEnabled}
            onChange={(v) => setQuietHoursEnabled(v)}
            label={t.notif_quiet_label}
            description={t.notif_quiet_desc}
            onStatusText={t.notif_status_on_quiet}
            offStatusText={t.notif_status_off_standard}
            ariaLabel={t.notif_quiet_label}
          />

          {quietHoursEnabled && (
            <div className="settings-quiet-times-grid">
              <div className="time-block">
                <label htmlFor="quiet-start">{t.notif_sleep_from}</label>
                <input
                  id="quiet-start"
                  type="time"
                  className="settings-time-input"
                  value={quietStart}
                  onChange={(e) => setQuietStart(e.target.value)}
                />
              </div>
              <div className="time-block">
                <label htmlFor="quiet-end">{t.notif_wake_until}</label>
                <input
                  id="quiet-end"
                  type="time"
                  className="settings-time-input"
                  value={quietEnd}
                  onChange={(e) => setQuietEnd(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="settings-callout-info">
            <SettingsIcon name="shield" />
            <span>{t.notif_quiet_bypass_note}</span>
          </div>
        </SettingsSection>

        {/* Categories */}
        <SettingsSection title={t.section_notif_categories}>
          <ThemedSwitch
            checked={categories.reminders}
            onChange={(v) => setCategories((prev: NotifCategories) => ({ ...prev, reminders: v }))}
            label={t.notif_cat_reminders}
            description={t.notif_cat_reminders_desc}
            onStatusText={t.notif_status_on_active}
            offStatusText={t.notif_status_off_muted}
            ariaLabel={t.notif_cat_reminders}
          />

          <ThemedSwitch
            checked={categories.community}
            onChange={(v) => setCategories((prev: NotifCategories) => ({ ...prev, community: v }))}
            label={t.notif_cat_community}
            description={t.notif_cat_community_desc}
            onStatusText={t.notif_status_on_active}
            offStatusText={t.notif_status_off_muted}
            ariaLabel={t.notif_cat_community}
          />

          <ThemedSwitch
            checked={categories.marketplace}
            onChange={(v) => setCategories((prev: NotifCategories) => ({ ...prev, marketplace: v }))}
            label={t.notif_cat_market}
            description={t.notif_cat_market_desc}
            onStatusText={t.notif_status_on_active}
            offStatusText={t.notif_status_off_muted}
            ariaLabel={t.notif_cat_market}
          />

          <ThemedSwitch
            checked={categories.system}
            onChange={(v) => setCategories((prev: NotifCategories) => ({ ...prev, system: v }))}
            label={t.notif_cat_system}
            description={t.notif_cat_system_desc}
            onStatusText={t.notif_status_on_active}
            offStatusText={t.notif_status_off_muted}
            ariaLabel={t.notif_cat_system}
          />
        </SettingsSection>
      </div>
    </div>
  );
}

// ==========================================
// 5. NEW SCREEN: APP LOCK
// ==========================================

export interface AppLockScreenProps {
  back: () => void;
  notify: (msg: string) => void;
}

export function AppLockScreen({ back, notify }: AppLockScreenProps) {
  const { t } = useLanguage();
  const { settings, updateSettings } = useSettings();
  const activeLock = settings.appLock || settings.appLockPreferences;

  const [enabled, setEnabled] = useState(activeLock?.enabled ?? false);
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [hasExistingPin, setHasExistingPin] = useState(Boolean(activeLock?.pinHash));
  const [biometricEnabled, setBiometricEnabled] = useState(activeLock?.biometricEnabled ?? false);
  const [lockDelay, setLockDelay] = useState<"immediately" | "1min" | "5min">(
    activeLock?.lockDelay || activeLock?.lockAfter || "immediately",
  );

  const [isChangingPin, setIsChangingPin] = useState(!hasExistingPin);
  const [pinError, setPinError] = useState("");

  useEffect(() => {
    const lockCfg = settings.appLock || settings.appLockPreferences;
    if (lockCfg) {
      setEnabled(lockCfg.enabled);
      setBiometricEnabled(lockCfg.biometricEnabled);
      setLockDelay(lockCfg.lockDelay || lockCfg.lockAfter || "immediately");
      if (lockCfg.pinHash) {
        setHasExistingPin(true);
      }
    }
  }, [settings.appLock, settings.appLockPreferences]);

  const isBiometricSupported =
    typeof window !== "undefined" &&
    typeof window.PublicKeyCredential !== "undefined";

  const handleSave = async () => {
    let nextPinHash = activeLock?.pinHash || "";

    if (enabled && isChangingPin) {
      if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
        setPinError(t.applock_err_pin_digits);
        return;
      }
      if (pin !== confirmPin) {
        setPinError(t.applock_err_pin_mismatch);
        return;
      }
      nextPinHash = await hashAppLockPin(pin);
    }

    if (!enabled) {
      nextPinHash = "";
    }

    await updateSettings({
      appLock: {
        enabled,
        pinHash: nextPinHash,
        biometricEnabled: enabled && biometricEnabled,
        lockAfter: lockDelay,
        lockDelay,
      },
    });

    notify(enabled ? t.applock_enabled_toast : t.applock_disabled_toast);
    back();
  };

  return (
    <div className="settings-subpage">
      <div className="settings-page-header">
        <button type="button" className="settings-back-btn" onClick={back} aria-label={t.a11y_go_back}>
          <SettingsIcon name="chevron" className="rotate-180" />
        </button>
        <div className="settings-page-header-title">
          <h1>{t.applock_title}</h1>
          <p>{t.applock_sub}</p>
        </div>
        <button type="button" className="settings-save-header-btn" onClick={handleSave}>
          Save
        </button>
      </div>

      <div className="settings-subpage-content">
        <SettingsSection title={t.section_security}>
          <ThemedSwitch
            checked={enabled}
            onChange={(v) => {
              setEnabled(v);
              if (v && !hasExistingPin) setIsChangingPin(true);
            }}
            label={t.applock_enable_label}
            description={t.applock_enable_desc}
            onStatusText={t.applock_status_on}
            offStatusText={t.applock_status_off}
            ariaLabel={t.applock_enable_label}
          />
        </SettingsSection>

        {enabled && (
          <>
            <SettingsSection title={t.section_passcode}>
              {!isChangingPin ? (
                <div className="settings-row-static">
                  <div>
                    <strong>{t.applock_pin_active}</strong>
                    <small>{t.applock_hashed_hint}</small>
                  </div>
                  <button
                    type="button"
                    className="settings-small-link-btn"
                    onClick={() => {
                      setIsChangingPin(true);
                      setPin("");
                      setConfirmPin("");
                    }}
                  >
                    {t.applock_change_pin}
                  </button>
                </div>
              ) : (
                <div className="pin-setup-box">
                  <div className="form-field-group">
                    <label className="form-field-label">{t.applock_enter_pin}</label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      className="settings-text-input pin-input"
                      value={pin}
                      onChange={(e) => {
                        setPin(e.target.value.replace(/\D/g, "").slice(0, 4));
                        setPinError("");
                      }}
                      placeholder="••••"
                    />
                  </div>

                  <div className="form-field-group">
                    <label className="form-field-label">{t.applock_confirm_pin}</label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      className="settings-text-input pin-input"
                      value={confirmPin}
                      onChange={(e) => {
                        setConfirmPin(e.target.value.replace(/\D/g, "").slice(0, 4));
                        setPinError("");
                      }}
                      placeholder="••••"
                    />
                  </div>

                  {pinError && <p className="form-field-error-text">{pinError}</p>}
                </div>
              )}
            </SettingsSection>

            {isBiometricSupported && (
              <SettingsSection title={t.section_biometric}>
                <ThemedSwitch
                  checked={biometricEnabled}
                  onChange={(v) => setBiometricEnabled(v)}
                  label={t.biometric_label}
                  description={t.biometric_desc}
                  onStatusText={t.biometric_status_on}
                  offStatusText={t.biometric_status_off}
                  ariaLabel={t.biometric_label}
                />
              </SettingsSection>
            )}

            <SettingsSection title={t.section_lock_timeout}>
              <div className="radio-group-card">
                {[
                  { id: "immediately", label: t.applock_timeout_immediately, sub: t.applock_timeout_immediately_desc },
                  { id: "1min", label: t.applock_timeout_1min, sub: t.applock_timeout_1min_desc },
                  { id: "5min", label: t.applock_timeout_5min, sub: t.applock_timeout_5min_desc },
                ].map((item) => (
                  <label key={item.id} className="settings-radio-row">
                    <div>
                      <strong>{item.label}</strong>
                      <small>{item.sub}</small>
                    </div>
                    <input
                      type="radio"
                      name="lockDelay"
                      value={item.id}
                      checked={lockDelay === item.id}
                      onChange={() => setLockDelay(item.id as "immediately" | "1min" | "5min")}
                    />
                  </label>
                ))}
              </div>
            </SettingsSection>
          </>
        )}
      </div>
    </div>
  );
}

// ==========================================
// 6. NEW SCREEN: SOUND & HAPTICS
// ==========================================

export interface SoundHapticsScreenProps {
  back: () => void;
  notify: (msg: string) => void;
  onOpenAmbientModal?: () => void;
}

export function SoundHapticsScreen({ back, notify, onOpenAmbientModal }: SoundHapticsScreenProps) {
  const { t } = useLanguage();
  const { settings, updateSettings } = useSettings();
  const activeSound = settings.soundHaptics || settings.soundHapticsPreferences;

  const [sounds, setSounds] = useState(activeSound?.soundsEnabled ?? true);
  const [haptics, setHaptics] = useState(activeSound?.hapticsEnabled ?? true);
  const [volume, setVolume] = useState(activeSound?.voiceVolume ?? 80);

  useEffect(() => {
    const soundCfg = settings.soundHaptics || settings.soundHapticsPreferences;
    if (soundCfg) {
      setSounds(soundCfg.soundsEnabled);
      setHaptics(soundCfg.hapticsEnabled);
      setVolume(soundCfg.voiceVolume);
    }
  }, [settings.soundHaptics, settings.soundHapticsPreferences]);

  const handleSave = async () => {
    await updateSettings({
      soundHaptics: {
        soundsEnabled: sounds,
        hapticsEnabled: haptics,
        voiceVolume: volume,
      },
    });

    notify(t.sound_saved_toast);
    back();
  };

  const testHaptic = () => {
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate([35]);
      notify(t.sound_haptic_toast);
    } else {
      notify(t.sound_haptic_unsupported);
    }
  };

  return (
    <div className="settings-subpage">
      <div className="settings-page-header">
        <button type="button" className="settings-back-btn" onClick={back} aria-label={t.a11y_go_back}>
          <SettingsIcon name="chevron" className="rotate-180" />
        </button>
        <div className="settings-page-header-title">
          <h1>{t.sound_title}</h1>
          <p>{t.sound_sub}</p>
        </div>
        <button type="button" className="settings-save-header-btn" onClick={handleSave}>
          Save
        </button>
      </div>

      <div className="settings-subpage-content">
        <SettingsSection title={t.section_sound_haptics}>
          <ThemedSwitch
            checked={sounds}
            onChange={(v) => setSounds(v)}
            label={t.sound_effects_label}
            description={t.sound_effects_desc}
            onStatusText={t.sound_status_on}
            offStatusText={t.notif_status_off_muted}
            ariaLabel={t.sound_effects_label}
          />

          <ThemedSwitch
            checked={haptics}
            onChange={(v) => setHaptics(v)}
            label={t.sound_haptic_label}
            description={t.sound_haptic_desc}
            onStatusText={t.sound_haptic_status_on}
            offStatusText={t.notif_status_off}
            ariaLabel={t.sound_haptic_label}
          />

          <div className="settings-row-static">
            <div>
              <strong>{t.sound_test_vibration}</strong>
              <small>{t.sound_test_vibration_desc}</small>
            </div>
            <button type="button" className="settings-small-link-btn" onClick={testHaptic}>
              {t.sound_vibrate_now}
            </button>
          </div>
        </SettingsSection>

        <SettingsSection title={t.section_voice_volume}>
          <div className="voice-volume-box">
            <div className="volume-label-row">
              <SettingsIcon name="volume" />
              <span>{t.sound_volume_label}</span>
              <strong>{volume}%</strong>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="appearance-range-slider"
              aria-label={t.a11y_volume_slider}
            />
            <small className="form-field-hint">
              {t.sound_volume_hint}
            </small>
          </div>
        </SettingsSection>

        {onOpenAmbientModal && (
          <SettingsSection title={t.section_ambient}>
            <SettingsRow
              icon="volume"
              title={t.sound_ambient_title}
              subtitle={t.sound_ambient_sub}
              onClick={onOpenAmbientModal}
            />
          </SettingsSection>
        )}
      </div>
    </div>
  );
}

// ==========================================
// 7. NEW SCREEN: CHANGE PASSWORD
// ==========================================

export interface ChangePasswordScreenProps {
  back: () => void;
  notify: (msg: string) => void;
  userEmail?: string;
}

export function ChangePasswordScreen({ back, notify, userEmail }: ChangePasswordScreenProps) {
  const { t } = useLanguage();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetSending, setResetSending] = useState(false);
  const [error, setError] = useState("");

  const hasPasswordProvider =
    auth.currentUser?.providerData.some((p) => p.providerId === "password") ?? true;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!hasPasswordProvider) {
      setError(t.password_err_google);
      return;
    }
    if (!currentPassword) {
      setError(t.password_err_current_required);
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setError(t.password_err_min);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(t.password_err_mismatch);
      return;
    }

    setLoading(true);
    try {
      await changeUserPassword(currentPassword, newPassword);
      writeSystemLog({
        level: "info",
        category: "auth",
        action: "PASSWORD_CHANGED",
        message: "User updated account password.",
      }).catch(() => {});
      notify(t.password_toast_updated);
      back();
    } catch (err: any) {
      const code = err?.code || "";
      if (code === "auth/wrong-password" || code === "auth/invalid-credential") {
        setError(t.password_err_wrong);
      } else if (code === "auth/weak-password") {
        setError(t.password_err_weak);
      } else if (code === "auth/requires-recent-login") {
        setError(t.password_err_relogin);
      } else {
        setError(err?.message || t.password_err_generic);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSendResetEmail = async () => {
    const email = userEmail || auth.currentUser?.email;
    if (!email) {
      notify(t.password_toast_no_email);
      return;
    }
    setResetSending(true);
    try {
      await sendPasswordReset(email);
      notify(t.password_toast_reset_sent.replace("{email}", email));
    } catch (err: any) {
      notify(err?.message || t.password_toast_reset_failed);
    } finally {
      setResetSending(false);
    }
  };

  return (
    <div className="settings-subpage">
      <div className="settings-page-header">
        <button type="button" className="settings-back-btn" onClick={back} aria-label={t.a11y_go_back}>
          <SettingsIcon name="chevron" className="rotate-180" />
        </button>
        <div className="settings-page-header-title">
          <h1>{t.password_change_title}</h1>
          <p>{t.password_change_sub}</p>
        </div>
      </div>

      <div className="settings-subpage-content">
        <form onSubmit={handleSubmit} className="edit-profile-form-card">
          {error && <div className="settings-alert danger">{error}</div>}

          <div className="form-field-group">
            <label className="form-field-label">{t.password_label_current}</label>
            <div className="input-with-eye">
              <input
                type={showCurrent ? "text" : "password"}
                className="settings-text-input"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder={t.password_ph_current}
                disabled={!hasPasswordProvider}
              />
              <button
                type="button"
                className="eye-toggle-btn"
                onClick={() => setShowCurrent(!showCurrent)}
                aria-label={t.a11y_toggle_password}
              >
                <SettingsIcon name={showCurrent ? "eyeOff" : "eye"} />
              </button>
            </div>
          </div>

          <div className="form-field-group">
            <label className="form-field-label">{t.password_label_new}</label>
            <div className="input-with-eye">
              <input
                type={showNew ? "text" : "password"}
                className="settings-text-input"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={t.password_ph_new}
                disabled={!hasPasswordProvider}
              />
              <button
                type="button"
                className="eye-toggle-btn"
                onClick={() => setShowNew(!showNew)}
                aria-label={t.a11y_toggle_password}
              >
                <SettingsIcon name={showNew ? "eyeOff" : "eye"} />
              </button>
            </div>
          </div>

          <div className="form-field-group">
            <label className="form-field-label">{t.password_label_confirm}</label>
            <input
              type="password"
              className="settings-text-input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder={t.password_ph_confirm}
              disabled={!hasPasswordProvider}
            />
          </div>

          {userEmail && (
            <div style={{ marginTop: "4px", display: "flex", flexDirection: "column", gap: "6px" }}>
              <p className="form-field-hint" style={{ margin: 0 }}>
                {t.password_reset_hint.replace("{email}", userEmail)}
              </p>
              <button
                type="button"
                className="settings-small-link-btn"
                onClick={() => void handleSendResetEmail()}
                disabled={resetSending}
                style={{ alignSelf: "flex-start" }}
              >
                {resetSending ? t.password_reset_sending : t.password_reset_send}
              </button>
            </div>
          )}

          <button
            type="submit"
            className="settings-btn primary full"
            style={{ marginTop: "16px" }}
            disabled={loading || !hasPasswordProvider}
          >
            {loading ? t.password_updating : t.password_update_btn}
          </button>
        </form>
      </div>
    </div>
  );
}

// ==========================================
// 8. NEW SCREEN: CONNECTED ACCOUNTS
// ==========================================

export interface ConnectedAccountsScreenProps {
  back: () => void;
  notify: (msg: string) => void;
  userEmail?: string;
  currentUser?: User | null;
}

export function ConnectedAccountsScreen({
  back,
  notify,
  userEmail,
  currentUser,
}: ConnectedAccountsScreenProps) {
  const { t } = useLanguage();
  const [providerTick, setProviderTick] = useState(0);
  const [linkingGoogle, setLinkingGoogle] = useState(false);

  void providerTick;
  const activeUser = auth.currentUser || currentUser || null;
  const providers = activeUser?.providerData || [];
  const isPasswordLinked = providers.some((p) => p.providerId === "password");
  const isGoogleLinked = providers.some((p) => p.providerId === "google.com");

  const handleToggleGoogle = async () => {
    setLinkingGoogle(true);
    try {
      if (isGoogleLinked) {
        await unlinkGoogleProvider();
        notify(t.signin_toast_google_off);
      } else {
        await linkGoogleProvider();
        notify(t.signin_toast_google_on);
      }
      setProviderTick((n) => n + 1);
    } catch (err: any) {
      notify(err?.message || t.signin_toast_google_failed);
    } finally {
      setLinkingGoogle(false);
    }
  };

  return (
    <div className="settings-subpage">
      <div className="settings-page-header">
        <button type="button" className="settings-back-btn" onClick={back} aria-label={t.a11y_go_back}>
          <SettingsIcon name="chevron" className="rotate-180" />
        </button>
        <div className="settings-page-header-title">
          <h1>{t.signin_accounts_title}</h1>
          <p>{t.signin_title}</p>
        </div>
      </div>

      <div className="settings-subpage-content">
        <SettingsSection title={t.section_signin_methods}>
          {/* Email / Password */}
          <div className="connected-account-row">
            <div className="account-icon-badge mail">
              <SettingsIcon name="fileText" />
            </div>
            <div className="account-meta">
              <strong>{t.signin_email_pw}</strong>
              <small>{userEmail || activeUser?.email || t.signin_not_registered}</small>
            </div>
            <span className={`account-status-badge ${isPasswordLinked ? "connected" : ""}`}>
              {isPasswordLinked ? t.signin_connected : t.signin_not_set}
            </span>
          </div>

          {/* Google */}
          <div className="connected-account-row">
            <div className="account-icon-badge google">
              <span style={{ fontWeight: 800 }}>G</span>
            </div>
            <div className="account-meta">
              <strong>{t.signin_google}</strong>
              <small>{isGoogleLinked ? t.signin_google_active : t.signin_google_not_connected}</small>
            </div>
            {isGoogleLinked ? (
              providers.length > 1 ? (
                <button
                  type="button"
                  className="settings-small-link-btn"
                  onClick={() => void handleToggleGoogle()}
                  disabled={linkingGoogle}
                >
                  {linkingGoogle ? t.signin_updating : t.signin_disconnect}
                </button>
              ) : (
                <span className="account-status-badge connected">{t.signin_connected}</span>
              )
            ) : (
              <button
                type="button"
                className="settings-small-link-btn"
                onClick={() => void handleToggleGoogle()}
                disabled={linkingGoogle}
              >
                {linkingGoogle ? t.signin_connecting : t.signin_connect}
              </button>
            )}
          </div>
        </SettingsSection>

        <div className="settings-callout-info" style={{ marginTop: "16px" }}>
          <SettingsIcon name="shield" />
          <span>
            {t.signin_callout}
          </span>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 9. NEW SCREEN: DELETE ACCOUNT
// ==========================================

export interface DeleteAccountScreenProps {
  back: () => void;
  onConfirmDelete: (reauthPassword?: string) => Promise<void> | void;
  currentUser?: User | null;
  notify: (msg: string) => void;
}

export function DeleteAccountScreen({
  back,
  onConfirmDelete,
  currentUser,
  notify,
}: DeleteAccountScreenProps) {
  const { t } = useLanguage();
  const [typedConfirm, setTypedConfirm] = useState("");
  const [reauthPassword, setReauthPassword] = useState("");
  const [showFinalModal, setShowFinalModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const activeUser = auth.currentUser || currentUser || null;
  const hasPasswordProvider =
    activeUser?.providerData.some((p) => p.providerId === "password") ?? false;

  const canProceed = typedConfirm.trim().toUpperCase() === "DELETE";

  const executeDelete = async () => {
    setDeleteError("");
    setIsDeleting(true);
    try {
      await onConfirmDelete(hasPasswordProvider ? reauthPassword || undefined : undefined);
      setShowFinalModal(false);
    } catch (err: any) {
      const code = err?.code || "";
      const msg =
        code === "auth/requires-recent-login"
          ? hasPasswordProvider
            ? t.delete_err_reauth_pw
            : t.delete_err_reauth_popup
          : err?.message || t.delete_err_generic;
      setDeleteError(msg);
      notify(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="settings-subpage">
      <div className="settings-page-header">
        <button type="button" className="settings-back-btn" onClick={back} aria-label={t.a11y_go_back}>
          <SettingsIcon name="chevron" className="rotate-180" />
        </button>
        <div className="settings-page-header-title">
          <h1 className="text-danger">{t.delete_title}</h1>
          <p>{t.delete_sub}</p>
        </div>
      </div>

      <div className="settings-subpage-content">
        <div className="settings-danger-card">
          <div className="danger-header">
            <SettingsIcon name="alertTriangle" />
            <h3>{t.delete_warning}</h3>
          </div>
          <p>
            {t.delete_intro}
          </p>
          <ul className="danger-list">
            <li>{t.delete_item_journal}</li>
            <li>{t.delete_item_mood}</li>
            <li>{t.delete_item_memory}</li>
            <li>{t.delete_item_community}</li>
            <li>{t.delete_item_vouchers}</li>
          </ul>
        </div>

        <div className="edit-profile-form-card" style={{ marginTop: "16px" }}>
          <label className="form-field-label">
            {t.delete_type_confirm} <strong>DELETE</strong>:
          </label>
          <input
            type="text"
            className="settings-text-input danger-border"
            value={typedConfirm}
            onChange={(e) => setTypedConfirm(e.target.value)}
            placeholder={t.delete_type_placeholder}
            autoCapitalize="characters"
          />

          <button
            type="button"
            className="settings-btn danger full"
            style={{ marginTop: "16px" }}
            disabled={!canProceed || isDeleting}
            onClick={() => {
              setDeleteError("");
              setShowFinalModal(true);
            }}
          >
            {isDeleting ? t.delete_erasing : t.delete_cta}
          </button>
        </div>
      </div>

      {showFinalModal && (
        <div className="settings-modal-overlay" onClick={() => !isDeleting && setShowFinalModal(false)}>
          <div className="settings-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="settings-modal-icon-alert">
              <SettingsIcon name="trash" />
            </div>
            <h3 className="settings-modal-title">{t.delete_final_title}</h3>
            <p className="settings-modal-desc">
              {t.delete_final_desc}
            </p>
            {hasPasswordProvider && (
              <div className="form-field-group" style={{ textAlign: "left", marginBottom: "12px" }}>
                <label className="form-field-label">{t.delete_password_label}</label>
                <input
                  type="password"
                  className="settings-text-input"
                  value={reauthPassword}
                  onChange={(e) => setReauthPassword(e.target.value)}
                  placeholder={t.delete_password_placeholder}
                  disabled={isDeleting}
                />
              </div>
            )}
            {deleteError && <div className="settings-alert danger">{deleteError}</div>}
            <div className="settings-modal-actions">
              <button
                type="button"
                className="settings-btn secondary"
                onClick={() => setShowFinalModal(false)}
                disabled={isDeleting}
              >
                {t.common_cancel}
              </button>
              <button
                type="button"
                className="settings-btn danger"
                onClick={() => void executeDelete()}
                disabled={isDeleting}
              >
                {isDeleting ? t.delete_erasing2 : t.delete_confirm_cta}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 10. NEW SCREEN: EXPORT MY DATA
// ==========================================

export interface ExportDataScreenProps {
  back: () => void;
  notify: (msg: string) => void;
  currentUser?: User | null;
  displayName: string;
}

export function ExportDataScreen({ back, notify, currentUser }: ExportDataScreenProps) {
  const { t } = useLanguage();
  const [status, setStatus] = useState<"idle" | "preparing" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleExport = async () => {
    const uid = currentUser?.uid || auth.currentUser?.uid || "";
    if (!uid) {
      notify(t.export_toast_signin);
      return;
    }

    setStatus("preparing");
    setErrorMsg("");
    try {
      const exportObject = await exportUserData(uid);
      const jsonStr = JSON.stringify(exportObject, null, 2);
      const blob = new Blob([jsonStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ony-wellness-export-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setStatus("done");
      notify(t.export_toast_done);
      writeSystemLog({
        level: "info",
        category: "privacy",
        action: "DATA_EXPORT_DOWNLOADED",
        message: "User generated and downloaded Firestore privacy archive.",
      }).catch(() => {});
    } catch (err: any) {
      setStatus("error");
      const msg = err?.message || t.export_toast_failed;
      setErrorMsg(msg);
      notify(msg);
    }
  };

  return (
    <div className="settings-subpage">
      <div className="settings-page-header">
        <button type="button" className="settings-back-btn" onClick={back} aria-label={t.a11y_go_back}>
          <SettingsIcon name="chevron" className="rotate-180" />
        </button>
        <div className="settings-page-header-title">
          <h1>{t.export_title}</h1>
          <p>{t.export_sub}</p>
        </div>
      </div>

      <div className="settings-subpage-content">
        <div className="settings-section-card" style={{ padding: "18px" }}>
          <div className="settings-header-icon-box" style={{ margin: "0 auto 12px" }}>
            <SettingsIcon name="download" />
          </div>
          <h3 style={{ textAlign: "center", margin: "0 0 6px" }}>{t.export_cta}</h3>
          <p style={{ textAlign: "center", color: "var(--theme-text-secondary)", fontSize: "var(--font-caption, 12px)", margin: "0 0 16px" }}>
            {t.export_intro}
          </p>

          <ul className="settings-bullet-list">
            <li>{t.export_item_profile}</li>
            <li>{t.export_item_mood}</li>
            <li>{t.export_item_journal}</li>
            <li>{t.export_item_vouchers}</li>
          </ul>

          {errorMsg && (
            <div className="settings-alert danger" style={{ marginTop: "12px" }}>
              {errorMsg}
            </div>
          )}

          <div style={{ marginTop: "20px" }}>
            {(status === "idle" || status === "error") && (
              <button
                type="button"
                className="settings-btn primary full"
                onClick={() => void handleExport()}
              >
                {t.export_request_btn}
              </button>
            )}

            {status === "preparing" && (
              <button type="button" className="settings-btn secondary full" disabled>
                {t.export_fetching}
              </button>
            )}

            {status === "done" && (
              <div className="settings-alert success" style={{ textAlign: "center" }}>
                <span>{t.export_done}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 11. NEW SCREEN: FEEDBACK & REPORT
// ==========================================

export interface FeedbackReportScreenProps {
  type: "feedback" | "report";
  back: () => void;
  notify: (msg: string) => void;
  userEmail?: string;
  currentUid?: string;
}

export function FeedbackReportScreen({
  type,
  back,
  notify,
  userEmail,
  currentUid,
}: FeedbackReportScreenProps) {
  const { t } = useLanguage();
  const isFeedback = type === "feedback";
  const [category, setCategory] = useState(isFeedback ? "General Experience" : "Bug or Glitch") // neutral value; options localize display only;
  const [message, setMessage] = useState("");
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotUrl, setScreenshotUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const feedbackCategories = [
    { value: "General Experience", label: t.feedback_general },
    { value: "Chatbot / Companion", label: t.feedback_cat_companion },
    { value: "Digital Journal & Diary", label: t.feedback_cat_journal },
    { value: "Community Lights", label: t.feedback_cat_community_lights },
    { value: "Design & Usability", label: t.feedback_cat_design },
    { value: "Other Thoughts", label: t.feedback_cat_other },
  ];

  const reportCategories = [
    { value: "Bug or Glitch", label: t.feedback_bug },
    { value: "Audio / Music Issue", label: t.feedback_cat_audio },
    { value: "Sync or Login Problem", label: t.feedback_cat_sync },
    { value: "Visual / Layout Defect", label: t.feedback_cat_visual },
    { value: "Crash or Unresponsive", label: t.feedback_cat_crash },
    { value: "Other Issue", label: t.feedback_cat_other_issue },
  ];

  const handleScreenshot = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notify(t.feedback_toast_image);
      return;
    }
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    const objUrl = URL.createObjectURL(file);
    previewUrlRef.current = objUrl;
    setScreenshotFile(file);
    setScreenshotUrl(objUrl);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      notify(t.feedback_toast_message);
      return;
    }
    const uid = (currentUid || auth.currentUser?.uid || "").trim();
    if (!uid) {
      notify(t.feedback_toast_signin);
      return;
    }

    setIsSubmitting(true);
    try {
      let uploadedScreenshotUrl: string | undefined;
      if (screenshotFile) {
        const uploaded = await uploadUserMedia(uid, "feedback", screenshotFile, {
          maxDimension: 1280,
        });
        uploadedScreenshotUrl = uploaded.url;
      }

      await submitFeedbackReport({
        userId: uid,
        category: `${isFeedback ? "Feedback" : "Bug"}: ${category}`,
        description: message.trim(),
        screenshotUrl: uploadedScreenshotUrl,
      });

      writeSystemLog({
        level: "info",
        category: "user_action",
        action: isFeedback ? "USER_FEEDBACK_SUBMITTED" : "USER_BUG_REPORTED",
        message: `[${category}] ${message.trim().slice(0, 120)}`,
        metadata: { category, hasScreenshot: Boolean(uploadedScreenshotUrl), userEmail },
      }).catch(() => {});

      notify(isFeedback ? t.feedback_toast_thanks : t.feedback_toast_reported);
      back();
    } catch (err: any) {
      notify(err?.message || t.feedback_toast_failed);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="settings-subpage">
      <div className="settings-page-header">
        <button type="button" className="settings-back-btn" onClick={back} aria-label={t.a11y_go_back}>
          <SettingsIcon name="chevron" className="rotate-180" />
        </button>
        <div className="settings-page-header-title">
          <h1>{isFeedback ? t.feedback_send : t.feedback_report}</h1>
          <p>{isFeedback ? t.feedback_ideas : t.feedback_let_know}</p>
        </div>
      </div>

      <div className="settings-subpage-content">
        <form onSubmit={handleSubmit} className="edit-profile-form-card">
          <div className="form-field-group">
            <label className="form-field-label">{t.feedback_label_category}</label>
            <select
              className="settings-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {(isFeedback ? feedbackCategories : reportCategories).map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field-group">
            <div className="label-with-counter">
              <label className="form-field-label">{t.feedback_label_message}</label>
              <span className="char-counter">{message.length}/500</span>
            </div>
            <textarea
              className="settings-textarea"
              rows={4}
              maxLength={500}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={isFeedback ? t.feedback_ph_feedback : t.feedback_ph_report}
              required
            />
          </div>

          <div className="form-field-group">
            <label className="form-field-label">{t.feedback_screenshot}</label>
            {screenshotUrl ? (
              <div className="screenshot-preview-box">
                <img src={screenshotUrl} alt={t.feedback_alt_screenshot} />
                <button
                  type="button"
                  className="remove-screenshot-btn"
                  onClick={() => {
                    setScreenshotUrl(null);
                    setScreenshotFile(null);
                  }}
                >
                  <SettingsIcon name="trash" /> {t.feedback_remove}
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="edit-avatar-chip-btn full"
                onClick={() => fileRef.current?.click()}
              >
                <SettingsIcon name="camera" />
                <span>{t.feedback_attach}</span>
              </button>
            )}
            <input
              type="file"
              ref={fileRef}
              style={{ display: "none" }}
              accept="image/*"
              onChange={handleScreenshot}
            />
          </div>

          <button
            type="submit"
            className="settings-btn primary full"
            disabled={isSubmitting || !message.trim()}
            style={{ marginTop: "12px" }}
          >
            {isSubmitting ? t.feedback_sending : isFeedback ? t.feedback_submit : t.feedback_submit_report}
          </button>
        </form>
      </div>
    </div>
  );
}

// ==========================================
// 12. NEW SCREEN: TERMS & PRIVACY POLICY
// ==========================================

export function TermsScreen({ back }: { back: () => void }) {
  const { t } = useLanguage();
  return (
    <div className="settings-subpage">
      <div className="settings-page-header">
        <button type="button" className="settings-back-btn" onClick={back} aria-label={t.a11y_go_back}>
          <SettingsIcon name="chevron" className="rotate-180" />
        </button>
        <div className="settings-page-header-title">
          <h1>{t.legal_terms_title}</h1>
          <p>{t.legal_terms_sub}</p>
        </div>
      </div>

      <div className="settings-subpage-content">
        <div className="legal-article-card">
          <h2>{t.terms_s1_title}</h2>
          <p>
            {t.terms_s1_body}
          </p>

          <h2>{t.terms_s2_title}</h2>
          <p>
            {t.terms_s2_body}
          </p>

          <h2>{t.terms_s3_title}</h2>
          <p>
            {t.terms_s3_body}
          </p>

          <h2>{t.terms_s4_title}</h2>
          <p>
            {t.terms_s4_body}
          </p>
        </div>
      </div>
    </div>
  );
}

export function PrivacyPolicyScreen({ back }: { back: () => void }) {
  const { t } = useLanguage();
  return (
    <div className="settings-subpage">
      <div className="settings-page-header">
        <button type="button" className="settings-back-btn" onClick={back} aria-label={t.a11y_go_back}>
          <SettingsIcon name="chevron" className="rotate-180" />
        </button>
        <div className="settings-page-header-title">
          <h1>{t.legal_privacy_title}</h1>
          <p>{t.legal_privacy_sub}</p>
        </div>
      </div>

      <div className="settings-subpage-content">
        <div className="legal-article-card">
          <h2>{t.privacy_s1_title}</h2>
          <p>
            {t.privacy_s1_body}
          </p>

          <h2>{t.privacy_s2_title}</h2>
          <p>
            {t.privacy_s2_body}
          </p>

          <h2>{t.privacy_s3_title}</h2>
          <p>
            {t.privacy_s3_body}
          </p>

          <h2>{t.privacy_s4_title}</h2>
          <p>
            {t.privacy_s4_body}
          </p>
        </div>
      </div>
    </div>
  );
}
