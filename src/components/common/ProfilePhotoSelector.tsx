import React, { useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ANIME_AVATARS, DEFAULT_AVATAR, REAL_ESTATE_AVATARS, getSafeAvatar } from '../../shared/avatar';
import { prepareAvatarUpload, validateAvatarFile } from '../../lib/avatarUpload';
import { AlertCircle, Building2, Camera, Loader2, Sparkles, Trash2 } from 'lucide-react';

interface ProfilePhotoSelectorProps {
  compact?: boolean;
}

export const ProfilePhotoSelector: React.FC<ProfilePhotoSelectorProps> = ({ compact = false }) => {
  const { currentUser, refreshSession, showToast } = useApp();
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [avatarTab, setAvatarTab] = useState<'REAL_ESTATE' | 'ANIME'>('REAL_ESTATE');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const submitAvatar = async (avatarUrl: string, successToast: string) => {
    setAvatarUploading(true);
    setAvatarError(null);
    try {
      const res = await fetch('/api/me/avatar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avatar: avatarUrl })
      });
      let errorMsg = '';
      try {
        const data = await res.json();
        if (!res.ok) errorMsg = data?.error || 'Failed to update profile photo';
      } catch {
        errorMsg = (await res.text().catch(() => '')) || 'Failed to update profile photo';
      }
      if (!res.ok) {
        if (res.status === 413 || /entity too large/i.test(errorMsg)) {
          throw new Error('Image file must be 2MB or smaller.');
        }
        throw new Error(errorMsg || 'Failed to update profile photo');
      }
      await refreshSession();
      showToast(successToast);
    } catch (err: any) {
      setAvatarError(err?.message || 'Failed to update profile photo');
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    const check = validateAvatarFile(file);
    if (!check.valid) {
      setAvatarError(check.error || 'Invalid image file.');
      return;
    }
    try {
      const dataUrl = await prepareAvatarUpload(file);
      await submitAvatar(dataUrl, 'Profile photo updated');
    } catch (err: any) {
      setAvatarError(err?.message || 'Failed to prepare photo');
    }
  };

  const handleRemoveAvatar = async () => {
    if (!confirm('Are you sure you want to remove your profile photo?')) return;
    setAvatarUploading(true);
    setAvatarError(null);
    try {
      const res = await fetch('/api/me/avatar', { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || 'Failed to remove profile photo');
      }
      await refreshSession();
      showToast('Profile photo removed');
    } catch (err: any) {
      setAvatarError(err?.message || 'Failed to remove photo');
    } finally {
      setAvatarUploading(false);
    }
  };

  const activeList = avatarTab === 'REAL_ESTATE' ? REAL_ESTATE_AVATARS : ANIME_AVATARS;

  return (
    <div className={`bg-white border border-slate-200 rounded-2xl ${compact ? 'p-4' : 'p-6'} shadow-sm space-y-4`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="relative shrink-0">
            <img
              src={getSafeAvatar(currentUser.avatar)}
              alt={currentUser.name}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-400/70 bg-slate-50 shadow-xs"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = DEFAULT_AVATAR;
              }}
            />
            {avatarUploading && (
              <div className="absolute inset-0 bg-slate-900/50 rounded-2xl flex items-center justify-center">
                <Loader2 className="w-5 h-5 text-white animate-spin" />
              </div>
            )}
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Profile Photo & Character</h3>
            <p className="text-[11px] text-slate-500">
              Upload your own photo (JPG, PNG, WebP, GIF · max 2MB) or pick a real estate character.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={handleFileChange}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={avatarUploading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-amber-800 bg-amber-100 hover:bg-amber-200 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>{currentUser.avatar ? 'Change Photo' : 'Upload Photo'}</span>
          </button>
          {Boolean(currentUser.avatar) && (
            <button
              type="button"
              onClick={handleRemoveAvatar}
              disabled={avatarUploading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove</span>
            </button>
          )}
        </div>
      </div>

      <div className="pt-3 border-t border-slate-200/70 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="inline-flex p-0.5 rounded-xl bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setAvatarTab('REAL_ESTATE')}
              className={`px-3 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                avatarTab === 'REAL_ESTATE'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-amber-600" />
              <span>Real Estate Characters</span>
            </button>
            <button
              type="button"
              onClick={() => setAvatarTab('ANIME')}
              className={`px-3 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                avatarTab === 'ANIME'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Studio Characters</span>
            </button>
          </div>
          <span className="text-[10px] text-slate-400">
            {activeList.length} customized profiles
          </span>
        </div>

        <div className={`grid gap-2.5 ${avatarTab === 'REAL_ESTATE' ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-4 sm:grid-cols-6'}`}>
          {activeList.map((item) => {
            const isCurrent = currentUser.avatar === item.url;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => submitAvatar(item.url, `Avatar updated to ${item.name} (${item.roleHint})`)}
                disabled={avatarUploading}
                title={`${item.name} — ${item.roleHint}`}
                className={`relative group p-1.5 rounded-xl transition-all border text-center cursor-pointer ${
                  isCurrent
                    ? 'border-amber-500 bg-amber-50 shadow-xs ring-2 ring-amber-400'
                    : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50'
                }`}
              >
                <img
                  src={item.url}
                  alt={`${item.name} (${item.roleHint})`}
                  className="w-full aspect-square rounded-lg object-cover bg-slate-50"
                  loading="lazy"
                />
                <span className="text-[10px] font-bold text-slate-800 block truncate mt-1 leading-tight">
                  {item.name}
                </span>
                <span className="text-[8px] font-medium text-amber-700 block truncate leading-tight">
                  {item.roleHint}
                </span>
                {isCurrent && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-slate-950 rounded-full flex items-center justify-center text-[9px] font-bold shadow-xs">
                    ✓
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {avatarError && (
        <div className="text-xs text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200 flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{avatarError}</span>
        </div>
      )}
    </div>
  );
};
