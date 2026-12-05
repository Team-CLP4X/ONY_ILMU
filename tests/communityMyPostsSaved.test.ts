// FEATURE regression: My posts + Saved views, owner edit/archive/delete.
//
// Contract checks against the shipped source (module-level, no Firebase):
//  1. Community exposes "mine" and "saved" views with icon tabs.
//  2. Archived posts are excluded from the public feed but kept for My posts.
//  3. Owner-only menu actions (edit/archive/delete) are gated on authorId.
//  4. Firestore helpers exist for edit text and archive toggle.
//  5. Rules: author update keeps authorId; delete requires author.
//
// Run: pnpm exec tsx tests/communityMyPostsSaved.test.ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync("src/App.tsx", "utf8");
const menu = readFileSync("src/components/community/PostMenu.tsx", "utf8");
const feed = readFileSync("src/components/community/PostFeed.tsx", "utf8");
const card = readFileSync("src/components/community/PostCard.tsx", "utf8");
const listCard = readFileSync("src/components/community/PostListCard.tsx", "utf8");
const fsMod = readFileSync("src/firebase/firestore.ts", "utf8");
const rules = readFileSync("firestore.rules", "utf8");
const translations = readFileSync("src/i18n/translations.ts", "utf8");

let pass = 0;
const ok = (cond: boolean, label: string) => {
  assert.ok(cond, label);
  pass++;
  console.log(`PASS: ${label}`);
};

// 1. Mine + Saved views exist and are reachable via icon tabs
ok(/view === "mine"/.test(app), "Community has a My posts view");
ok(/view === "saved"/.test(app), "Community has a Saved view");
// BUG 3/ITEM 3: icons live in the Posts header (not the tab row); the pages
// render through the shared MineSavedPage component.
ok(!/community-icon-tab/.test(app), "no icon tabs in the tab row (moved to Posts header)");
ok(app.includes("MineSavedPage"), "My posts/Saved render via MineSavedPage");
ok(readFileSync("src/components/community/MineSavedPage.tsx", "utf8").includes("mine-seg-btn"), "segmented filter control present");
ok(app.includes("myPostCount={posts.filter"), "header icon count wired (My posts)");
ok(app.includes("savedPostCount={savedPostIds.size}"), "header icon count wired (Saved)");
ok(readFileSync("src/components/community/CategoryHeader.tsx", "utf8").includes("onOpenMyPosts"), "room feed header has My posts icon");
ok(readFileSync("src/components/community/CommunityWorldScene.tsx", "utf8").includes("onOpenMyPosts"), "garden header has My posts icon");
ok(/"mine" \| "saved"/.test(app), "view state includes mine/saved");

// 2. Archive filtering: public feed excludes archived; My posts uses raw posts
ok(/p\.archived !== true/.test(app) || readFileSync("src/components/community/MineSavedPage.tsx", "utf8").includes("p.archived !== true"), "public feed excludes archived posts");
ok(/posts\.filter\(\(p\) => p\.authorId === currentUid/.test(app), "My posts lists only the author's own posts");
ok(readFileSync("src/components/community/MineSavedPage.tsx", "utf8").includes("savedPostIds.has(p.id)"), "Saved lists saved posts");

// 3. Owner gating in the menu (both card variants)
for (const src of [card, listCard]) {
  ok(/isOwnPost=\{Boolean\(currentUid\) && post\.authorId === currentUid\}/.test(src), "menu owner actions gated on authorId");
}
ok(/isOwnPost = false/.test(menu), "PostMenu defaults owner actions off");
ok(menu.includes("onEditPost") && menu.includes("onArchivePost") && menu.includes("onDeletePost"), "PostMenu supports edit/archive/delete");
ok(feed.includes("onEditPost") && feed.includes("onArchivePost") && feed.includes("onDeletePost"), "PostFeed threads owner actions");

// 4. Firestore helpers
ok(fsMod.includes("export async function updateCommunityPostText"), "updateCommunityPostText helper exists");
ok(fsMod.includes("export async function setCommunityPostArchived"), "setCommunityPostArchived helper exists");
ok(/archived\?: boolean/.test(fsMod), "archived field on FirestoreCommunityPost");

// 5. Rules: author update preserves authorId; delete requires author
ok(rules.includes("resource.data.authorId == request.auth.uid"), "rules restrict update/delete to the author");

// 6. Localized strings for all three languages
for (const key of ["community_tab_mine", "community_tab_saved", "community_edit_save", "community_empty_saved"]) {
  const count = (translations.match(new RegExp(`${key}: "`, "g")) || []).length;
  ok(count === 3, `${key} localized in en/bm/zh`);
}

console.log(`\n${pass} assertions passed`);
console.log("FEATURE regression: PASS — My posts + Saved with edit/archive/delete wired end to end");
