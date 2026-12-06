// ============================================================================
// ITEM 6 FALLBACK: clean responsive 2-column grid of room cards.
// Ships as the DEFAULT garden view. The interactive diorama scene remains in
// the codebase behind ONY_ENABLE_DIORAMA_SCENE (off by default) — set
// localStorage.ony-enable-diorama = "1" to preview it.
//
// Same tap behaviour as the scene: tapping a card opens that room's sheet.
// ============================================================================
import { useMemo } from "react";
import type { FirestoreCommunityPost } from "../../firebase/firestore";
import type { WorldCategoryItem } from "../../utils/communityPostHelpers";
import { getLandmarkTitle, getLandmarkSubtitle } from "../../utils/communityPostHelpers";
import type { AppLanguage } from "../../i18n/translations";
import { LandmarkArt } from "./Landmark";

export interface RoomGridProps {
  categories: WorldCategoryItem[];
  allVisiblePosts: FirestoreCommunityPost[];
  onOpenRoom: (category: string) => void;
  onSurprise?: () => void;
  onListPlaces?: () => void;
  language: AppLanguage;
}

export function RoomGrid({
  categories,
  allVisiblePosts,
  onOpenRoom,
  onSurprise,
  onListPlaces,
  language,
}: RoomGridProps) {
  const rooms = useMemo(() => {
    const byTitle = new Map<string, { item: WorldCategoryItem; count: number }>();
    for (const c of categories) {
      const key = (c.category || "General").toLowerCase();
      if (!key || key === "all") continue;
      const title = getLandmarkTitle(c.category, language);
      const count = allVisiblePosts.filter(
        (p) => (p.category || "General").trim().toLowerCase() === key,
      ).length;
      const existing = byTitle.get(title);
      if (existing) {
        existing.count += count;
      } else {
        byTitle.set(title, { item: c, count });
      }
    }
    return [...byTitle.values()];
  }, [categories, allVisiblePosts, language]);

  const isBm = language.includes("Melayu") || language.includes("bm");
  const isZh = language.includes("中文") || language.includes("zh");

  const roomWord = (n: number) =>
    isZh ? "条帖子" : isBm ? "hantaran" : n === 1 ? "post" : "posts";

  return (
    <div className="room-grid" role="list" aria-label={isBm ? "Ruang komuniti" : isZh ? "社区房间" : "Community rooms"}>
      {rooms.map(({ item, count }, idx) => {
        const title = getLandmarkTitle(item.category, language);
        const sub = getLandmarkSubtitle(item.category, language);
        const isLast = idx === rooms.length - 1;
        return (
          <button
            key={item.category}
            type="button"
            role="listitem"
            className={"room-grid-card" + (isLast ? " span-2" : "")}
            onClick={() => onOpenRoom(item.category)}
            aria-label={`${title}, ${count} ${roomWord(count)}`}
          >
            <span className="room-grid-art" aria-hidden="true">
              <LandmarkArt kind={item.landmarkKind} categoryName={item.category} size="mini" animated={false} />
            </span>
            <span className="room-grid-copy">
              <strong className="room-grid-name">{title}</strong>
              <small className="room-grid-sub">{sub}</small>
            </span>
            <span className="room-grid-count" aria-hidden="true">
              {count}
            </span>
          </button>
        );
      })}

      {(onSurprise || onListPlaces) && (
        <div className="room-grid-footer">
          {onListPlaces && (
            <button type="button" className="room-grid-places" onClick={onListPlaces}>
              {isBm ? "Senarai tempat" : isZh ? "地点列表" : "List of places"}
            </button>
          )}
          {onSurprise && (
            <button type="button" className="room-grid-surprise" onClick={onSurprise}>
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
              </svg>
              {isBm ? "Kejutan" : isZh ? "给我惊喜" : "Surprise me"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default RoomGrid;
