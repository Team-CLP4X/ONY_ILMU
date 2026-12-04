// DEV-ONLY debug harness (never reachable in production builds: gated on
// import.meta.env.DEV). Renders the Community components in isolation with
// mock data so layout can be measured in a real browser without signing in
// and without touching the production database.
import { useState } from "react";
import { ThemeProvider } from "../theme/ThemeContext";
import { LanguageProvider } from "../i18n/LanguageContext";
import { CommunityWorldScene } from "../components/community/CommunityWorldScene";
import NodeSheet from "../components/globe/NodeSheet";
import { PostDetailScreen } from "../components/community/PostDetailScreen";
import { MoodIcon } from "../components/MoodIcon";
import { CreatePost } from "../App";
import MyNodeTab from "../components/globe/MyNodeTab";
import type { FirestoreCommunityPost, FirestoreGlobeUser } from "../firebase/firestore";
import type { GlobeUser } from "../data/worldRegions";

const MOCK_NODE: FirestoreGlobeUser = {
  id: 922063,
  ownerUid: "mock-owner-1",
  moodGlow: "soft",
  moodKey: "calm",
  moodLabel: "Okay",
  discoverable: true,
  acceptsMessages: true,
  minLevel: 0,
  lon: 101.69,
  lat: 3.14,
  regionName: "Kuala Lumpur, Malaysia",
};

const MOCK_PEER: FirestoreGlobeUser = {
  ...MOCK_NODE,
  id: 845122,
  ownerUid: "mock-owner-2",
  moodKey: undefined as unknown as string, // intentional: missing mood field (Bug 1 repro)
  moodLabel: undefined as unknown as string,
  regionName: undefined,
};

const mockPosts: FirestoreCommunityPost[] = [
  {
    id: "p1",
    author: "Anonymous · ONY profile",
    authorId: "u1",
    title: "Small win today",
    body: "Finally finished the assignment I had been postponing all week. Sharing here so someone else feels they can too.",
    category: "Motivation",
    likes: 3,
    likeRecords: [],
    comments: [],
    createdAt: new Date(Date.now() - 3600_000).toISOString(),
  },
  {
    id: "p2",
    author: "Anonymous",
    authorId: "u2",
    title: "Keep going",
    body: "One tiny step counts.",
    category: "Motivation",
    likes: 0,
    likeRecords: [],
    comments: [],
    createdAt: new Date(Date.now() - 7200_000).toISOString(),
  },
];

function Harness() {
  const [openRoom, setOpenRoom] = useState<string | null>(null);
  const [sheetNode, setSheetNode] = useState<GlobeUser | null>(null);
  const [brokenNode, setBrokenNode] = useState(false);
  const [detailPost, setDetailPost] = useState<FirestoreCommunityPost | null>(null);
  const [selectedMember, setSelectedMember] = useState<GlobeUser | null>(null);

  const room = openRoom === "small-wins" ? mockPosts : [];

  return (
    <div style={{ padding: 12, "--nav-height": "calc(64px + env(safe-area-inset-bottom, 0px))" } as React.CSSProperties}>
      {/* Fake bottom nav replicating the real shell for overlap measurement */}
      <div
        className="bottom-nav"
        style={{ position: "fixed", bottom: 0, left: 0, right: 0, height: "calc(64px + env(safe-area-inset-bottom, 0px))", zIndex: 200 }}
        data-testid="probe-nav"
      />
      <p style={{ fontSize: 12, color: "gray" }}>
        DEV HARNESS — mock data only, never reachable in production.
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        <button onClick={() => setOpenRoom(openRoom ? null : "small-wins")}>
          Toggle RoomSheet (Small Wins, {room.length} posts)
        </button>
        <button onClick={() => setSheetNode(sheetNode ? null : (MOCK_NODE as unknown as GlobeUser))}>
          Toggle MemberSheet (healthy data)
        </button>
        <button onClick={() => setSheetNode(sheetNode ? null : (MOCK_PEER as unknown as GlobeUser))}>
          Toggle MemberSheet (missing mood/location)
        </button>
        <button onClick={() => setBrokenNode(true)}>
          Render broken mood values (Bug 1 repro)
        </button>
      </div>

      {/* Garden scene at real container width */}
      <div style={{ border: "2px dashed teal" }}>
        <CommunityWorldScene
          categories={[
            { category: "All", landmarkKind: "notice-board", objectKind: "notice-board", postCount: 6, unseenCount: 1, reactionTotal: 0, commentTotal: 0 },
            { category: "General", landmarkKind: "campfire", objectKind: "campfire", postCount: 2, unseenCount: 0, reactionTotal: 0, commentTotal: 0 },
            { category: "Study", landmarkKind: "library", objectKind: "library", postCount: 2, unseenCount: 0, reactionTotal: 0, commentTotal: 0 },
            { category: "Relationships", landmarkKind: "garden-bench", objectKind: "garden-bench", postCount: 2, unseenCount: 0, reactionTotal: 0, commentTotal: 0 },
            { category: "Work", landmarkKind: "desk-lamp", objectKind: "desk-lamp", postCount: 2, unseenCount: 0, reactionTotal: 0, commentTotal: 0 },
            { category: "Self-care", landmarkKind: "moon-tower", objectKind: "moon-tower", postCount: 0, unseenCount: 0, reactionTotal: 0, commentTotal: 0 },
            { category: "Motivation", landmarkKind: "flower-pond", objectKind: "flower-pond", postCount: 2, unseenCount: 1, reactionTotal: 0, commentTotal: 0 },
          ] as any}
          allVisiblePosts={mockPosts}
          searchOpen={false}
          searchQuery=""
          onToggleSearch={() => {}}
          onSearchChange={() => {}}
          onSelectCategory={() => {}}
          onSelectSearchPost={() => {}}
          onOpenFeedWithSearch={() => {}}
          onCreatePostInRoom={() => {}}
          onOpenPost={() => {}}
          language="English"
        />
      </div>

      {sheetNode && (
        <NodeSheet
          node={sheetNode}
          isMe={false}
          language="English"
          onClose={() => setSheetNode(null)}
          onOpenMyMessages={() => {}}
          onOpenVisibilitySetting={() => {}}
          onConnect={() => {}}
          onReport={() => {}}
          onBlock={() => {}}
        />
      )}

      <h3 style={{ margin: "16px 0 8px" }}>MyNodeTab (Locate + filter)</h3>
      <div style={{ border: "2px solid purple", maxWidth: 430 }}>
        <MyNodeTab
          currentUid="mock-uid"
          discoverable={false}
          acceptMessages={true}
          onSetDiscoverable={() => {}}
          onSetAcceptMessages={() => {}}
          myMoodKey="calm"
          myMoodLabel="Calm"
          myMoodGlow="soft"
          myRegion={{ state: "Kuala Lumpur", country: "Malaysia" }}
          onLocateOnGlobe={() => {}}
          messages={[]}
          loadingMessages={false}
          onRefreshMessages={() => {}}
          language="English"
        />
      </div>

      <h3 style={{ margin: "16px 0 8px" }}>PostDetailScreen fixtures</h3>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        {[
          { label: "Post: text only", post: { media: undefined, imageUrl: undefined, audioUrl: undefined } },
          { label: "Post: image", post: { media: "image", imageUrl: "/assets/ony-logo.webp", audioUrl: undefined } },
          { label: "Post: voice", post: { media: "voice", imageUrl: undefined, audioUrl: "https://example.com/a.webm", audioDuration: 12 } },
        ].map((f) => (
          <button
            key={f.label}
            onClick={() => setDetailPost({ ...mockPosts[0], ...f.post } as FirestoreCommunityPost)}
          >
            {f.label}
          </button>
        ))}
      </div>
      {detailPost && (
        <div style={{ border: "2px solid blue", maxWidth: 430 }}>
          <PostDetailScreen
            post={detailPost}
            back={() => setDetailPost(null)}
            currentUid="mock-uid"
            notify={() => {}}
            onOpenHelp={() => {}}
          />
        </div>
      )}

      <h3 style={{ margin: "16px 0 8px" }}>CreatePost (unified composer)</h3>
      <div style={{ border: "2px solid green", maxWidth: 430 }}>
        <CreatePost
          back={() => {}}
          notify={() => {}}
          currentUid="mock-uid"
          initialCategory="Study"
          onPostCreated={async () => { console.log("MOCK POST CREATED (no prod write)"); }}
        />
      </div>

      {brokenNode && (
        <div data-testid="broken-values">
          {/* Bug 1 repro: undefined mood fields passed through MoodIcon */}
          <MoodIcon mood={undefined as any} size={28} language="English" />
        </div>
      )}
    </div>
  );
}

export default function DebugHarness() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <Harness />
      </LanguageProvider>
    </ThemeProvider>
  );
}
