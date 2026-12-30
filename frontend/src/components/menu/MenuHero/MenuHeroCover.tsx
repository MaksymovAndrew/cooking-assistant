import type React from "react";

import { mediaSrcSet, mediaUrl } from "utils/mediaUrl";

import styles from "./MenuHero.module.scss";

interface MenuHeroCoverProps {
    photoKey: string | null;
    title: string;
}

// 16:9, full page width up to 1280px less its gutters
const COVER_WIDTH = 1200;
const COVER_HEIGHT = 675;
const COVER_SIZES = "(min-width: 1280px) 1248px, 100vw";

export const MenuHeroCover: React.FC<MenuHeroCoverProps> = ({
    photoKey,
    title,
}) => {
    const src = mediaUrl(photoKey, "hero");

    return (
        src && (
            <img
                className={styles["menu-hero__cover"]}
                src={src}
                srcSet={mediaSrcSet(photoKey) ?? undefined}
                sizes={COVER_SIZES}
                width={COVER_WIDTH}
                height={COVER_HEIGHT}
                alt={title}
                fetchPriority="high"
            />
        )
    );
};
