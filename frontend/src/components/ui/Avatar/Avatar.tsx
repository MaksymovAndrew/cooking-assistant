import type React from "react";

import { AVATAR_REGISTRY } from "constants/avatars";

import { UserCircleMark } from "components/icons";

import { mediaUrl } from "utils/mediaUrl";

import styles from "./Avatar.module.scss";

export interface AvatarProps {
    initials?: string;
    size?: number;
    avatarKey?: string | null;
    // an uploaded photo wins over the preset, which is kept so removing the photo restores it
    photoKey?: string | null;
}

const DEFAULT_SIZE = 40;
const ICON_SCALE = 0.5;
const INITIALS_SCALE = 0.3;
// presets carry their own padding, so a slight shrink matches the other fallback glyphs
const PRESET_SCALE = 0.82;

export const Avatar: React.FC<AvatarProps> = ({
    initials,
    size = DEFAULT_SIZE,
    avatarKey,
    photoKey,
}) => {
    const photoSrc = mediaUrl(photoKey, "card");

    if (photoSrc) {
        return (
            <span
                className={[styles.avatar, styles["avatar--photo"]].join(" ")}
                style={{ width: size, height: size }}
            >
                <img
                    className={styles.avatar__image}
                    src={photoSrc}
                    alt=""
                    loading="lazy"
                    decoding="async"
                />
            </span>
        );
    }

    const PresetAvatar = avatarKey ? AVATAR_REGISTRY[avatarKey] : undefined;

    if (PresetAvatar) {
        return (
            <span
                data-testid="avatar-preset"
                className={[styles.avatar, styles["avatar--preset"]].join(" ")}
                style={{ width: size, height: size }}
            >
                <PresetAvatar size={Math.round(size * PRESET_SCALE)} />
            </span>
        );
    }

    return (
        <span
            className={styles.avatar}
            style={{
                width: size,
                height: size,
                fontSize: Math.round(size * INITIALS_SCALE),
            }}
        >
            {initials ?? (
                <UserCircleMark size={Math.round(size * ICON_SCALE)} />
            )}
        </span>
    );
};
