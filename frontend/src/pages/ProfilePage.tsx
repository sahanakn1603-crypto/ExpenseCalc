
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { updateCurrentUserApi } from '../services/api';
import {
  UserRound,
  Camera,
  Pencil,
  Mail,
  Phone,
  Calendar,
  Users,
  LogOut,
  Trash2,
  Save,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150';

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white';

const inputClass =
  'w-full rounded-xl border border-indigo-400 bg-indigo-50 px-4 py-2.5 text-sm text-[#111827] shadow-sm placeholder:text-[#4b5563] transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30';

const card =
  'rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-100 via-violet-100 to-sky-100 p-6 shadow-lg shadow-indigo-500/10';

interface FieldProps {
  id: string;
  label: string;
  icon: React.ElementType;
  hint?: string;
  children: React.ReactNode;
}

const Field: React.FC<FieldProps> = ({
  id,
  label,
  icon: Icon,
  hint,
  children,
}) => (
  <div>
    <label
      htmlFor={id}
      className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#374151]"
    >
      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-200 text-indigo-700">
        <Icon size={14} aria-hidden="true" />
      </span>
      {label}
      {hint && (
        <span className="ml-auto text-xs font-normal text-[#6b7280]">
          {hint}
        </span>
      )}
    </label>
    {children}
  </div>
);

const ReadValue: React.FC<{
  id: string;
  value?: string | number | null;
}> = ({ id, value }) => (
  <div
    id={id}
    className={`rounded-xl border border-indigo-300 bg-indigo-50/80 px-4 py-2.5 text-sm break-all shadow-sm ${
      value ? 'font-medium text-[#111827]' : 'text-[#4b5563]'
    }`}
  >
    {value || 'Not provided'}
  </div>
);

export const ProfilePage: React.FC = () => {
  const { currentUser, setCurrentUser, isAuthLoading } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState(currentUser.name || '');
  const [age, setAge] = useState(currentUser.age?.toString() || '');
  const [gender, setGender] = useState(currentUser.gender || '');
  const [avatar, setAvatar] = useState(currentUser.avatar || '');
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    if (isAuthLoading || isEditing) return;

    setName(currentUser.name || '');
    setAge(currentUser.age?.toString() || '');
    setGender(currentUser.gender || '');
    setAvatar(currentUser.avatar || '');
  }, [currentUser, isAuthLoading, isEditing]);

  // Upload JPG, PNG or WebP profile photos.
  const handlePhotoChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    const allowedExtensions = /\.(jpe?g|png|webp)$/i;
    const fileNameIsValid = allowedExtensions.test(file.name);

    if (
      !allowedTypes.includes(file.type) &&
      !(file.type === '' && fileNameIsValid)
    ) {
      setMessage({
        type: 'error',
        text: 'Please select a JPG, PNG or WebP image.',
      });
      e.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setMessage({
        type: 'error',
        text: 'Image size should be less than 2 MB.',
      });
      e.target.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatar(reader.result);
        setMessage(null);
      } else {
        setMessage({
          type: 'error',
          text: 'Unable to read this image. Please try another file.',
        });
      }

      e.target.value = '';
    };

    reader.onerror = () => {
      setMessage({
        type: 'error',
        text: 'Unable to upload this image. Please try again.',
      });

      e.target.value = '';
    };

    reader.readAsDataURL(file);
  };

  // Remove the currently selected profile photo.
  const handleRemovePhoto = () => {
    setAvatar('');

    setMessage({
      type: 'success',
      text: 'Profile photo removed. Save changes to confirm.',
    });
  };

  // Save profile information.
  const handleSave = async () => {
    if (!name.trim()) {
      setMessage({
        type: 'error',
        text: 'Name cannot be empty.',
      });
      return;
    }

    if (
      age &&
      (!Number.isInteger(Number(age)) ||
        Number(age) < 1 ||
        Number(age) > 120)
    ) {
      setMessage({
        type: 'error',
        text: 'Please enter a valid age between 1 and 120.',
      });
      return;
    }

    try {
      setIsSaving(true);
      setMessage(null);

      const backendUser = await updateCurrentUserApi({
        age: age ? Number(age) : null,
        gender: gender || null,
      });

      const updatedUser = {
        ...currentUser,
        name: name.trim(),
        age: backendUser.age ?? undefined,
        gender: backendUser.gender ?? undefined,
        avatar,
      };

      setCurrentUser(updatedUser);

      const registeredUsers = JSON.parse(
        localStorage.getItem('fairshare_users') || '[]'
      );

      const updatedRegisteredUsers = registeredUsers.map(
        (user: any) =>
          user.id === currentUser.id ||
          user.email?.toLowerCase() ===
            currentUser.email?.toLowerCase()
            ? { ...user, ...updatedUser }
            : user
      );

      localStorage.setItem(
        'fairshare_users',
        JSON.stringify(updatedRegisteredUsers)
      );

      setIsEditing(false);

      setMessage({
        type: 'success',
        text: 'Profile updated successfully.',
      });
    } catch (error) {
      console.error('Profile update failed:', error);

      setMessage({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Unable to update your profile. Please try again.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setName(currentUser.name || '');
    setAge(currentUser.age?.toString() || '');
    setGender(currentUser.gender || '');
    setAvatar(currentUser.avatar || '');
    setIsEditing(false);
    setMessage(null);
  };

  const handleSignOut = () => {
    localStorage.removeItem('fairshare_logged_in_user');
    localStorage.removeItem('equisplit_user');
    navigate('/signin');
    window.location.reload();
  };

  const handleDeleteAccount = () => {
    const registeredUsers = JSON.parse(
      localStorage.getItem('fairshare_users') || '[]'
    );

    const updatedUsers = registeredUsers.filter(
      (user: any) =>
        user.id !== currentUser.id &&
        user.email?.toLowerCase() !==
          currentUser.email?.toLowerCase()
    );

    localStorage.setItem(
      'fairshare_users',
      JSON.stringify(updatedUsers)
    );

    localStorage.removeItem('fairshare_logged_in_user');
    localStorage.removeItem('equisplit_user');

    alert(
      'Your account has been removed from this browser. Shared group and expense records have not been deleted.'
    );

    navigate('/signin');
    window.location.reload();
  };

  const avatarSrc = avatar || DEFAULT_AVATAR;

  if (isAuthLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-lg font-semibold text-indigo-600">
          Loading your profile...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      {/* Status message */}
      <div aria-live="polite">
        {message && (
          <div
            className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
              message.type === 'success'
                ? 'border-emerald-300 bg-emerald-100 text-emerald-800'
                : 'border-rose-300 bg-rose-100 text-rose-800'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle2 size={16} aria-hidden="true" />
            ) : (
              <AlertCircle size={16} aria-hidden="true" />
            )}
            {message.text}
          </div>
        )}
      </div>

      {/* Hero card */}
      <section className="overflow-hidden rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-100 via-violet-100 to-sky-100 shadow-lg shadow-indigo-500/10">
        <div className="relative h-36 overflow-hidden bg-gradient-to-r from-indigo-500 via-blue-500 to-emerald-400 sm:h-44">
          <svg
            viewBox="0 0 400 160"
            className="absolute inset-0 h-full w-full"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="270"
              cy="80"
              r="110"
              stroke="#ffffff"
              strokeOpacity="0.28"
              strokeWidth="14"
            />
            <circle
              cx="350"
              cy="80"
              r="110"
              stroke="#ffffff"
              strokeOpacity="0.28"
              strokeWidth="14"
            />
          </svg>
        </div>

        <div className="px-6 pb-6">
          <div className="-mt-14 flex flex-col items-center gap-4 sm:-mt-16 sm:flex-row sm:items-end">
            <div className="relative shrink-0">
              <img
                src={avatarSrc}
                alt={`${currentUser.name}'s photo`}
                className="h-28 w-28 rounded-full border-4 border-indigo-100 bg-indigo-200 object-cover shadow-md sm:h-32 sm:w-32"
              />

              {isEditing && (
                <>
                  <label className="absolute bottom-1 right-1 cursor-pointer rounded-full bg-indigo-600 p-2.5 text-[#ffffff] shadow-lg transition hover:bg-indigo-500 focus-within:ring-2 focus-within:ring-indigo-300">
                    <Camera size={16} aria-hidden="true" />
                    <span className="sr-only">Change photo</span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={handlePhotoChange}
                    />
                  </label>

                  {avatar && avatar !== DEFAULT_AVATAR && (
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      disabled={isSaving}
                      title="Remove profile photo"
                      aria-label="Remove profile photo"
                      className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 shadow-md transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Remove photo
                    </button>
                  )}
                </>
              )}
            </div>

            <div className="min-w-0 flex-1 text-center sm:pb-1 sm:text-left">
              <h1 className="truncate text-2xl font-bold text-[#111827]">
                {currentUser.name}
              </h1>
              <p className="mt-0.5 break-all text-sm text-[#6b7280]">
                {currentUser.email}
              </p>
            </div>

            <div className="flex items-center gap-3 sm:pb-1">
              <span className="rounded-full bg-indigo-200 px-3 py-1 text-xs font-semibold text-indigo-800">
                {currentUser.role}
              </span>

              {!isEditing && (
                <button
                  onClick={() => {
                    setMessage(null);
                    setIsEditing(true);
                  }}
                  className={`inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-[#ffffff] shadow-md shadow-indigo-500/30 transition hover:bg-indigo-500 active:scale-[0.98] ${focusRing}`}
                >
                  <Pencil size={15} aria-hidden="true" />
                  Edit profile
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Personal information */}
        <section className={`${card} lg:col-span-2`}>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#111827]">
              Personal information
            </h2>

            {isEditing && (
              <span className="rounded-full bg-indigo-200 px-2.5 py-0.5 text-xs font-semibold text-indigo-800">
                Editing
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field
              id="profile-name"
              label="Full name"
              icon={UserRound}
            >
              {isEditing ? (
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                />
              ) : (
                <ReadValue
                  id="profile-name"
                  value={currentUser.name}
                />
              )}
            </Field>

            <Field
              id="profile-email"
              label="Email"
              icon={Mail}
              hint="Can't be changed"
            >
              <ReadValue
                id="profile-email"
                value={currentUser.email}
              />
            </Field>

            <Field
              id="profile-phone"
              label="Phone"
              icon={Phone}
              hint="Can't be changed"
            >
              <ReadValue
                id="profile-phone"
                value={currentUser.phone}
              />
            </Field>

            <Field
              id="profile-age"
              label="Age"
              icon={Calendar}
            >
              {isEditing ? (
                <input
                  id="profile-age"
                  type="number"
                  min="1"
                  max="120"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="Enter your age"
                  className={inputClass}
                />
              ) : (
                <ReadValue
                  id="profile-age"
                  value={currentUser.age}
                />
              )}
            </Field>

            <Field
              id="profile-gender"
              label="Gender"
              icon={Users}
            >
              {isEditing ? (
                <select
                  id="profile-gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select gender</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">
                    Prefer not to say
                  </option>
                </select>
              ) : (
                <ReadValue
                  id="profile-gender"
                  value={currentUser.gender}
                />
              )}
            </Field>
          </div>

          {isEditing && (
            <div className="mt-6 flex justify-end gap-3 border-t border-indigo-200 pt-5">
              <button
                onClick={handleCancel}
                disabled={isSaving}
                className={`inline-flex items-center gap-2 rounded-xl border border-indigo-300 bg-indigo-50 px-4 py-2 text-sm font-semibold text-[#374151] transition hover:bg-indigo-200 disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
              >
                <X size={15} aria-hidden="true" />
                Cancel
              </button>

              <button
                onClick={handleSave}
                disabled={isSaving}
                className={`inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-[#ffffff] shadow-md shadow-indigo-500/30 transition hover:bg-indigo-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}
              >
                <Save size={15} aria-hidden="true" />
                {isSaving ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          )}
        </section>

        {/* Account */}
        <section className={`${card} lg:self-start`}>
          <h2 className="mb-5 text-lg font-bold text-[#111827]">
            Account
          </h2>

          <div className="space-y-4">
            <div className="rounded-xl border border-sky-200 bg-sky-100 p-4">
              <div className="flex items-start gap-3">
                <LogOut
                  size={18}
                  className="mt-0.5 text-indigo-600"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-[#111827]">
                    Sign out
                  </p>
                  <p className="text-sm text-[#6b7280]">
                    Sign out of your Fairshare account.
                  </p>
                </div>
              </div>

              <button
                onClick={handleSignOut}
                className={`mt-3 w-full rounded-xl border border-sky-300 bg-sky-50 px-4 py-2 text-sm font-semibold text-[#374151] transition hover:bg-sky-200 ${focusRing}`}
              >
                Sign out
              </button>
            </div>

            <div className="rounded-xl border border-rose-200 bg-rose-100 p-4">
              <div className="flex items-start gap-3">
                <Trash2
                  size={18}
                  className="mt-0.5 text-rose-600"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-rose-700">
                    Delete account
                  </p>
                  <p className="text-sm text-[#6b7280]">
                    {confirmingDelete
                      ? "This can't be undone. Shared groups and expenses won't be deleted."
                      : 'Remove your account from this browser.'}
                  </p>
                </div>
              </div>

              {confirmingDelete ? (
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => setConfirmingDelete(false)}
                    className={`flex-1 rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-sm font-semibold text-[#374151] transition hover:bg-rose-200 ${focusRing}`}
                  >
                    Keep account
                  </button>

                  <button
                    onClick={handleDeleteAccount}
                    className={`flex-1 rounded-xl bg-rose-600 px-3 py-2 text-sm font-semibold text-[#ffffff] transition hover:bg-rose-500 ${focusRing}`}
                  >
                    Delete
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmingDelete(true)}
                  className={`mt-3 w-full rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-200 ${focusRing}`}
                >
                  Delete account
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
