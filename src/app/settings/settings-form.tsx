"use client";

import { ArrowLeft, Camera, Check, Mail, Save, SettingsIcon, Trash2, User, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent, type PointerEvent } from "react";

import { createClient } from "@/utils/supabase/client";

const AVATAR_BUCKET = "avatars";
const MAX_AVATAR_SIZE = 2 * 1024 * 1024;
const AVATAR_OUTPUT_SIZE = 512;
const AVATAR_PREVIEW_SIZE = 256;
const SUPPORTED_AVATAR_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

type SettingsFormProps = {
  email?: string;
  initialAvatarUrl?: string;
  initialUsername: string;
};

function getInitials(value: string) {
  const words = value.trim().split(/\s+/).filter(Boolean);

  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }

  return value.replace(/[^a-zA-Z0-9]/g, "").slice(0, 2).toUpperCase() || "ME";
}

async function readErrorMessage(response: Response, fallback: string) {
  const body = (await response.json().catch(() => null)) as { error?: unknown } | null;
  return typeof body?.error === "string" && body.error.trim() ? body.error : fallback;
}

function getAvatarMimeType(file: File) {
  if (file.type === "image/png" || file.type === "image/webp") {
    return file.type;
  }

  return "image/jpeg";
}

function getAvatarExtension(mimeType: string) {
  if (mimeType === "image/png") {
    return "png";
  }

  if (mimeType === "image/webp") {
    return "webp";
  }

  return "jpg";
}

async function loadImage(source: string) {
  const image = new Image();

  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error("Could not load that image."));
    image.src = source;
  });

  return image;
}

type AvatarOffset = {
  x: number;
  y: number;
};

type AvatarImageSize = {
  height: number;
  width: number;
};

type AvatarDragState = AvatarOffset & {
  pointerId: number;
  startOffsetX: number;
  startOffsetY: number;
};

function getAvatarDisplaySize(imageSize: AvatarImageSize, scale: number) {
  const baseScale = Math.max(AVATAR_PREVIEW_SIZE / imageSize.width, AVATAR_PREVIEW_SIZE / imageSize.height);

  return {
    height: imageSize.height * baseScale * scale,
    width: imageSize.width * baseScale * scale
  };
}

function clampAvatarOffset(offset: AvatarOffset, imageSize: AvatarImageSize, scale: number) {
  const displaySize = getAvatarDisplaySize(imageSize, scale);
  const maxX = Math.max(0, (displaySize.width - AVATAR_PREVIEW_SIZE) / 2);
  const maxY = Math.max(0, (displaySize.height - AVATAR_PREVIEW_SIZE) / 2);

  return {
    x: Math.min(maxX, Math.max(-maxX, offset.x)),
    y: Math.min(maxY, Math.max(-maxY, offset.y))
  };
}

async function createAvatarFile(file: File, previewUrl: string, scale: number, offset: AvatarOffset) {
  const image = await loadImage(previewUrl);
  const canvas = document.createElement("canvas");
  canvas.width = AVATAR_OUTPUT_SIZE;
  canvas.height = AVATAR_OUTPUT_SIZE;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Could not prepare that image.");
  }

  const imageScale = Math.max(AVATAR_OUTPUT_SIZE / image.naturalWidth, AVATAR_OUTPUT_SIZE / image.naturalHeight) * scale;
  const width = image.naturalWidth * imageScale;
  const height = image.naturalHeight * imageScale;
  const x = (AVATAR_OUTPUT_SIZE - width) / 2 + offset.x * (AVATAR_OUTPUT_SIZE / 256);
  const y = (AVATAR_OUTPUT_SIZE - height) / 2 + offset.y * (AVATAR_OUTPUT_SIZE / 256);

  context.clearRect(0, 0, AVATAR_OUTPUT_SIZE, AVATAR_OUTPUT_SIZE);
  context.drawImage(image, x, y, width, height);

  const mimeType = getAvatarMimeType(file);
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, mimeType, 0.92);
  });

  if (!blob) {
    throw new Error("Could not prepare that image.");
  }

  if (blob.size > MAX_AVATAR_SIZE) {
    throw new Error("Use an image smaller than 2 MB.");
  }

  return new File([blob], `profile.${getAvatarExtension(mimeType)}`, { type: mimeType });
}

export function SettingsForm({ email, initialAvatarUrl, initialUsername }: SettingsFormProps) {
  const router = useRouter();
  const [username, setUsername] = useState(initialUsername);
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl);
  const [avatarInputKey, setAvatarInputKey] = useState(0);
  const [pendingAvatarFile, setPendingAvatarFile] = useState<File | null>(null);
  const [pendingAvatarImageSize, setPendingAvatarImageSize] = useState<AvatarImageSize | null>(null);
  const [pendingAvatarPreviewUrl, setPendingAvatarPreviewUrl] = useState<string | null>(null);
  const [avatarScale, setAvatarScale] = useState(1);
  const [avatarOffset, setAvatarOffset] = useState<AvatarOffset>({ x: 0, y: 0 });
  const [avatarDragState, setAvatarDragState] = useState<AvatarDragState | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [avatarMessage, setAvatarMessage] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const displayName = username.trim() || email || "Melodex user";
  const initials = useMemo(() => getInitials(displayName), [displayName]);
  const pendingAvatarDisplaySize = pendingAvatarImageSize
    ? getAvatarDisplaySize(pendingAvatarImageSize, avatarScale)
    : null;

  useEffect(() => {
    return () => {
      if (pendingAvatarPreviewUrl) {
        URL.revokeObjectURL(pendingAvatarPreviewUrl);
      }
    };
  }, [pendingAvatarPreviewUrl]);

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedUsername = username.trim();

    if (!trimmedUsername) {
      setProfileError("Enter a username.");
      setProfileMessage(null);
      return;
    }

    setIsSavingProfile(true);
    setProfileError(null);
    setProfileMessage(null);

    const supabase = createClient();

    try {
      const {
        data: { user },
        error: userError
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw userError ?? new Error("Log in again to update your settings.");
      }

      const { error } = await supabase.auth.updateUser({
        data: {
          ...user.user_metadata,
          display_name: trimmedUsername,
          username: trimmedUsername
        }
      });

      if (error) {
        throw error;
      }

      const { error: profileError } = await supabase.from("profiles").upsert(
        {
          user_id: user.id,
          display_name: trimmedUsername,
          updated_at: new Date().toISOString()
        },
        {
          onConflict: "user_id"
        }
      );

      if (profileError) {
        throw profileError;
      }

      setUsername(trimmedUsername);
      setProfileMessage("Username saved.");
      router.refresh();
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : "Could not save your username.");
    } finally {
      setIsSavingProfile(false);
    }
  }

  async function handleAvatarFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;

    if (!file) {
      return;
    }

    if (!SUPPORTED_AVATAR_TYPES.has(file.type)) {
      setAvatarError("Use a JPG, PNG, or WebP image.");
      setAvatarMessage(null);
      setAvatarInputKey((current) => current + 1);
      return;
    }

    if (file.size > MAX_AVATAR_SIZE) {
      setAvatarError("Use an image smaller than 2 MB.");
      setAvatarMessage(null);
      setAvatarInputKey((current) => current + 1);
      return;
    }

    const previewUrl = URL.createObjectURL(file);

    try {
      const image = await loadImage(previewUrl);

      setAvatarError(null);
      setAvatarMessage(null);
      setAvatarScale(1);
      setAvatarOffset({ x: 0, y: 0 });
      setAvatarDragState(null);
      setPendingAvatarFile(file);
      setPendingAvatarImageSize({
        height: image.naturalHeight,
        width: image.naturalWidth
      });
      setPendingAvatarPreviewUrl(previewUrl);
    } catch (error) {
      URL.revokeObjectURL(previewUrl);
      setAvatarError(error instanceof Error ? error.message : "Could not load that image.");
      setAvatarMessage(null);
      setAvatarInputKey((current) => current + 1);
    }
  }

  function closeAvatarEditor() {
    setPendingAvatarFile(null);
    setPendingAvatarImageSize(null);
    setPendingAvatarPreviewUrl(null);
    setAvatarScale(1);
    setAvatarOffset({ x: 0, y: 0 });
    setAvatarDragState(null);
    setAvatarInputKey((current) => current + 1);
  }

  function handleAvatarPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (isUploadingAvatar) {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    setAvatarDragState({
      pointerId: event.pointerId,
      startOffsetX: avatarOffset.x,
      startOffsetY: avatarOffset.y,
      x: event.clientX,
      y: event.clientY
    });
  }

  function handleAvatarPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!avatarDragState || avatarDragState.pointerId !== event.pointerId) {
      return;
    }

    const nextOffset = {
      x: avatarDragState.startOffsetX + event.clientX - avatarDragState.x,
      y: avatarDragState.startOffsetY + event.clientY - avatarDragState.y
    };

    setAvatarOffset(
      pendingAvatarImageSize ? clampAvatarOffset(nextOffset, pendingAvatarImageSize, avatarScale) : nextOffset
    );
  }

  function handleAvatarPointerEnd(event: PointerEvent<HTMLDivElement>) {
    if (avatarDragState?.pointerId === event.pointerId) {
      setAvatarDragState(null);
    }
  }

  async function handleAvatarEditorSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!pendingAvatarFile || !pendingAvatarPreviewUrl) {
      return;
    }

    setIsUploadingAvatar(true);
    setAvatarError(null);
    setAvatarMessage(null);

    const supabase = createClient();

    try {
      const avatarFile = await createAvatarFile(pendingAvatarFile, pendingAvatarPreviewUrl, avatarScale, avatarOffset);
      const {
        data: { user },
        error: userError
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw userError ?? new Error("Log in again to update your settings.");
      }

      const avatarPath = `${user.id}/profile`;
      const { error: uploadError } = await supabase.storage.from(AVATAR_BUCKET).upload(avatarPath, avatarFile, {
        cacheControl: "3600",
        contentType: avatarFile.type,
        upsert: true
      });

      if (uploadError) {
        throw uploadError;
      }

      const {
        data: { publicUrl }
      } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(avatarPath);
      const versionedAvatarUrl = `${publicUrl}?v=${Date.now()}`;

      const { error: updateError } = await supabase.auth.updateUser({
        data: {
          ...user.user_metadata,
          avatar_url: versionedAvatarUrl,
          picture: versionedAvatarUrl
        }
      });

      if (updateError) {
        throw updateError;
      }

      const { error: profileError } = await supabase.from("profiles").upsert(
        {
          user_id: user.id,
          display_name: displayName,
          avatar_url: versionedAvatarUrl,
          updated_at: new Date().toISOString()
        },
        {
          onConflict: "user_id"
        }
      );

      if (profileError) {
        throw profileError;
      }

      setAvatarUrl(versionedAvatarUrl);
      closeAvatarEditor();
      setAvatarMessage("Profile picture saved.");
      router.refresh();
    } catch (error) {
      setAvatarError(error instanceof Error ? error.message : "Could not upload your profile picture.");
    } finally {
      setIsUploadingAvatar(false);
    }
  }

  async function handleDeleteAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (deleteConfirmation !== "DELETE") {
      setDeleteError("Type DELETE to confirm.");
      return;
    }

    setIsDeletingAccount(true);
    setDeleteError(null);

    try {
      const response = await fetch("/api/account", {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error(await readErrorMessage(response, "Could not delete your account."));
      }

      router.push("/");
      router.refresh();
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : "Could not delete your account.");
      setIsDeletingAccount(false);
    }
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#05060d] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(125,92,255,0.22),transparent_28rem),radial-gradient(circle_at_82%_18%,rgba(45,212,168,0.14),transparent_24rem),linear-gradient(180deg,#06070e_0%,#090b16_42%,#05060d_100%)]" />
      <div className="play-mode-grid pointer-events-none absolute inset-0 opacity-35" />

      <div className="relative mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/6 px-4 py-2 text-sm font-semibold text-white/74 backdrop-blur transition hover:bg-white/10 hover:text-white"
            href="/"
          >
            <ArrowLeft size={16} />
            Home
          </Link>
          <h1 className="inline-flex items-center gap-2 rounded-full border border-[#a79dff]/38 bg-[#7d5cff]/18 px-4 py-2 text-sm font-semibold text-white shadow-[0_14px_34px_rgba(125,92,255,0.18)] backdrop-blur">
            <SettingsIcon size={16} />
            Settings
          </h1>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-stretch">
          <section className="min-h-[15.75rem] rounded-[2rem] border border-white/12 bg-white/[0.07] p-5 shadow-[0_24px_90px_rgba(3,6,20,0.45)] backdrop-blur-2xl sm:p-6 lg:h-full">
            <div className="flex h-full flex-col items-center justify-center text-center">
              <input
                key={avatarInputKey}
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={isUploadingAvatar}
                id="profile-picture-input"
                onChange={handleAvatarFileChange}
                type="file"
              />
              <label
                aria-disabled={isUploadingAvatar}
                className="group relative grid h-28 w-28 cursor-pointer place-items-center overflow-hidden rounded-full border border-white/14 bg-[#7d5cff] text-2xl font-bold text-white shadow-[0_22px_56px_rgba(125,92,255,0.32)] transition hover:-translate-y-0.5 hover:border-white/28"
                htmlFor="profile-picture-input"
              >
                {avatarUrl ? (
                  <img className="h-full w-full object-cover" src={avatarUrl} alt={displayName} />
                ) : (
                  initials
                )}
                <span className="absolute inset-0 grid place-items-center bg-black/42 opacity-0 transition group-hover:opacity-100">
                  <Camera size={24} />
                </span>
              </label>
              <label
                aria-disabled={isUploadingAvatar}
                className="mt-3 cursor-pointer text-sm font-semibold text-[#a79dff] transition hover:text-white"
                htmlFor="profile-picture-input"
              >
                {isUploadingAvatar ? "Uploading..." : "Change profile"}
              </label>

              {avatarError ? (
                <div className="mt-4 w-full rounded-[1.25rem] border border-rose-400/20 bg-rose-500/12 px-4 py-3 text-sm leading-6 text-rose-50">
                  {avatarError}
                </div>
              ) : null}

              {avatarMessage ? (
                <div className="mt-4 w-full rounded-[1.25rem] border border-emerald-400/20 bg-emerald-500/12 px-4 py-3 text-sm leading-6 text-emerald-50">
                  {avatarMessage}
                </div>
              ) : null}

              <p className="mt-6 text-xs font-bold uppercase tracking-[0.34em] text-[#a79dff]">Melodex Account</p>

              <div className="mt-4 min-w-0">
                <p className="truncate text-lg font-semibold text-white">{displayName}</p>
                {email ? (
                  <p className="mt-1 flex min-w-0 items-center justify-center gap-2 text-sm text-white/52">
                    <Mail className="shrink-0" size={15} />
                    <span className="truncate">{email}</span>
                  </p>
                ) : null}
              </div>
            </div>
          </section>

          <div className="grid gap-6">
            <section className="rounded-[2rem] border border-white/12 bg-white/[0.07] p-5 shadow-[0_24px_90px_rgba(3,6,20,0.35)] backdrop-blur-2xl sm:p-6">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-2xl bg-white/8 text-white">
                  <User size={18} />
                </div>
                <h2 className="text-xl font-semibold text-white">Profile</h2>
              </div>

              <form className="mt-6 grid gap-4" onSubmit={handleProfileSubmit}>
                <label className="grid gap-2">
                  <span className="text-sm font-semibold text-white/72">Username</span>
                  <input
                    autoComplete="username"
                    className="play-mode-search-input rounded-[1.5rem] border border-white/10 bg-black/20 px-4 py-3 text-base text-white caret-white outline-none transition placeholder:text-white/28 focus:border-[#8b6bff]/70"
                    disabled={isSavingProfile}
                    maxLength={32}
                    onChange={(event) => setUsername(event.target.value)}
                    placeholder="Pick any username"
                    type="text"
                    value={username}
                  />
                </label>

                {profileError ? (
                  <div className="rounded-[1.25rem] border border-rose-400/20 bg-rose-500/12 px-4 py-3 text-sm leading-6 text-rose-50">
                    {profileError}
                  </div>
                ) : null}

                {profileMessage ? (
                  <div className="rounded-[1.25rem] border border-emerald-400/20 bg-emerald-500/12 px-4 py-3 text-sm leading-6 text-emerald-50">
                    {profileMessage}
                  </div>
                ) : null}

                <button
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#7d5cff] px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_42px_rgba(125,92,255,0.28)] transition hover:-translate-y-0.5 hover:bg-[#8b6bff] disabled:cursor-not-allowed disabled:opacity-70"
                  disabled={isSavingProfile}
                  type="submit"
                >
                  <Save size={16} />
                  {isSavingProfile ? "Saving..." : "Save username"}
                </button>
              </form>
            </section>

            <section className="rounded-[2rem] border border-rose-300/18 bg-rose-500/[0.08] p-5 shadow-[0_24px_90px_rgba(3,6,20,0.28)] backdrop-blur-2xl sm:p-6">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-2xl bg-rose-400/14 text-rose-100">
                  <Trash2 size={18} />
                </div>
                <h2 className="text-xl font-semibold text-white">Delete account</h2>
              </div>

              <form className="mt-6 grid gap-4" onSubmit={handleDeleteAccount}>
                <label className="grid gap-2">
                  <span className="text-sm font-semibold text-white/72">Type DELETE to confirm</span>
                  <input
                    autoComplete="off"
                    className="play-mode-search-input rounded-[1.5rem] border border-rose-200/12 bg-black/20 px-4 py-3 text-base text-white caret-white outline-none transition placeholder:text-white/28 focus:border-rose-300/60"
                    disabled={isDeletingAccount}
                    onChange={(event) => setDeleteConfirmation(event.target.value)}
                    placeholder="DELETE"
                    type="text"
                    value={deleteConfirmation}
                  />
                </label>

                {deleteError ? (
                  <div className="rounded-[1.25rem] border border-rose-400/20 bg-rose-500/12 px-4 py-3 text-sm leading-6 text-rose-50">
                    {deleteError}
                  </div>
                ) : null}

                <button
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_42px_rgba(244,63,94,0.22)] transition hover:-translate-y-0.5 hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-70"
                  disabled={isDeletingAccount || deleteConfirmation !== "DELETE"}
                  type="submit"
                >
                  <Trash2 size={16} />
                  {isDeletingAccount ? "Deleting..." : "Delete account"}
                </button>
              </form>
            </section>
          </div>
        </div>
      </div>

      {pendingAvatarPreviewUrl && pendingAvatarDisplaySize ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/68 px-4 py-6 backdrop-blur-xl">
          <form
            className="w-full max-w-md rounded-[2rem] border border-white/12 bg-[#090d19]/96 p-5 text-white shadow-[0_28px_100px_rgba(0,0,0,0.55)] sm:p-6"
            onSubmit={handleAvatarEditorSubmit}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-2xl bg-white/8">
                  <Camera size={18} />
                </div>
                <h2 className="text-xl font-semibold">Profile picture</h2>
              </div>
              <button
                aria-label="Close profile picture editor"
                className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/6 text-white/72 transition hover:bg-white/10 hover:text-white"
                disabled={isUploadingAvatar}
                onClick={closeAvatarEditor}
                type="button"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-7 grid justify-items-center gap-4">
              <div
                className="relative h-64 w-64 cursor-grab touch-none overflow-hidden rounded-full border-2 border-[#a79dff] bg-black/24 shadow-[0_22px_70px_rgba(125,92,255,0.24)] ring-8 ring-[#7d5cff]/12 active:cursor-grabbing"
                onPointerCancel={handleAvatarPointerEnd}
                onPointerDown={handleAvatarPointerDown}
                onPointerMove={handleAvatarPointerMove}
                onPointerUp={handleAvatarPointerEnd}
              >
                <img
                  alt="Profile preview"
                  className="absolute left-1/2 top-1/2 max-w-none select-none"
                  draggable={false}
                  src={pendingAvatarPreviewUrl}
                  style={{
                    height: `${pendingAvatarDisplaySize.height}px`,
                    transform: `translate(calc(-50% + ${avatarOffset.x}px), calc(-50% + ${avatarOffset.y}px))`,
                    width: `${pendingAvatarDisplaySize.width}px`
                  }}
                />
              </div>
              <div className="rounded-full border border-white/10 bg-white/6 px-3 py-1 text-xs font-semibold text-white/58">
                {AVATAR_OUTPUT_SIZE} x {AVATAR_OUTPUT_SIZE}
              </div>
            </div>

            <label className="mt-6 grid gap-2">
              <span className="text-sm font-semibold text-white/72">Zoom</span>
              <input
                className="accent-[#7d5cff]"
                disabled={isUploadingAvatar}
                max={2}
                min={1}
                onChange={(event) => {
                  const nextScale = Number(event.target.value);
                  setAvatarScale(nextScale);
                  setAvatarOffset((current) =>
                    pendingAvatarImageSize ? clampAvatarOffset(current, pendingAvatarImageSize, nextScale) : current
                  );
                }}
                step={0.01}
                type="range"
                value={avatarScale}
              />
            </label>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <button
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/12 bg-white/6 px-5 py-3 text-sm font-semibold text-white/74 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-70"
                disabled={isUploadingAvatar}
                onClick={closeAvatarEditor}
                type="button"
              >
                <X size={16} />
                Cancel
              </button>
              <button
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#7d5cff] px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_42px_rgba(125,92,255,0.28)] transition hover:-translate-y-0.5 hover:bg-[#8b6bff] disabled:cursor-not-allowed disabled:opacity-70"
                disabled={isUploadingAvatar}
                type="submit"
              >
                <Check size={16} />
                {isUploadingAvatar ? "Saving..." : "Save profile"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </main>
  );
}
