// ONY crisis-risk detection.
//
// Layer 1 (deterministic, always the floor): expanded regex pattern lists that
// classify a message as urgent (crisis flow), concerning-but-not-urgent (soft
// check-in), or neutral. This layer never depends on the network or a model.
//
// Layer 2 (second pass): a short, strict-JSON model classification for messages
// the regex layer did NOT flag but that still look ambiguous (see
// classifyRiskWithModel in riskClassifier.ts). Regex hits short-circuit layer 2.
//
// Design constraints:
// - Never diagnose. Labels describe support level, not clinical state.
// - Avoid obvious false positives ("this homework is killing me", "I'm dead
//   tired"): figurative uses of death/harm words near everyday activities are
//   explicitly excluded by FP_GUARD_PATTERNS.
// - The urgent list may over-trigger deliberately; a false alarm costs one
//   reassuring screen, a missed crisis costs far more.

export type RiskLevel = "urgent" | "elevated" | "low" | "none";

export interface RegexRiskResult {
  level: RiskLevel;
  /** Deterministic id of the first matched pattern group, for diagnostics only. */
  matchedGroup?: string;
}

/**
 * Patterns that indicate a possible emergency. Kept intentionally broad.
 * Normalized text: lowercased, diacritics folded for Latin scripts,
 * repeated-letter runs collapsed ("byeeee" -> "byee"), digits → words for
 * common leetspeak, punctuation collapsed.
 */
export const URGENT_PATTERNS: { id: string; pattern: RegExp }[] = [
  // ---- English: direct suicidal ideation ----
  { id: "suicide_word", pattern: /\bsuicid(?:e|al)\b/ },
  { id: "kill_self", pattern: /\b(?:kill(?:ing)?|hurt(?:ing)?|harm(?:ing)?|shoot|stab|hang|strangle)\s+(?:my\s*|myself\b|meself\b)/ },
  { id: "kill_myself", pattern: /\bkill\s+my\s*self\b/ },
  { id: "end_my_life", pattern: /\bend(?:ing)?\s+(?:it\s+all\b|my\s+(?:life|lfe)|this\s+life\b|everything\b)/ },
  { id: "take_my_life", pattern: /\b(?:take|taking)\s+my\s+(?:own\s+)?life\b/ },
  { id: "want_to_die", pattern: /\b(?:want|wan(?:t|na)|wish|need|plan(?:ning)?|going|gonna|about)\s+(?:to|2)\s+(?:die|be\s+dead|pass\s+away|not\s+be\s+here|be\s+gone)\b/ },
  { id: "better_off_dead", pattern: /\b(?:better|best)\s+(?:off\s+)?(?:dead|gone)\b/ },
  { id: "dont_want_to_live", pattern: /\b(?:don'?t|do\s*not|can'?t|cannot|won'?t)\s+(?:want\s+to\s+)?(?:live|go\s+on|carry\s+on|be\s+alive|exist|continue|do\s+this\s+anymore|keep\s+living)\b/ },
  { id: "dont_wanna_live", pattern: /\b(?:don'?t|do\s*not)\s+(?:wan(?:t|na|n[ae])|wan)\s+(?:to\s+)?(?:live|be\s+alive|exist)\b/ },
  { id: "no_reason_to_live", pattern: /\bno\s+(?:reason|point|meaning)\s+(?:to|in|left)\b.{0,24}\b(?:liv|exist|going|alive|here)/ },
  { id: "not_worth_living", pattern: /\bnot\s+worth\s+(?:living|it)\b/ },
  { id: "not_safe_with_myself", pattern: /\bnot\s+safe\s+(?:with|around)\s+(?:myself|me)\b/ },
  { id: "hurt_myself", pattern: /\bhurt\s+myself\b/ },
  { id: "self_harm", pattern: /\bself[\s-]?harm|\bself[\s-]?injur|\bself[\s-]?mutilat/ },
  { id: "cut_myself", pattern: /\b(?:cut|cutting|burn|burning)\s+(?:myself|my\s+(?:wrists?|arms?|legs?|skin|body|throat))\b/ },
  { id: "overdose_intent", pattern: /\b(?:overdose|od'?ing|odded)\b.{0,20}\b(?:pills?|tablets?|meds?|medication|paracetamol|panadol|ibuprofen)/ },
  { id: "take_pills_all", pattern: /\b(?:took|take|swallow(?:ed)?|eat(?:ing)?)\s+(?:all|the\s+(?:whole|entire)|every)\s+(?:of\s+)?(?:the\s+)?(?:pills?|tablets?|bottle|meds?)/ },
  { id: "jump_off", pattern: /\bjump(?:ing)?\s+(?:off|from|in\s*front\s+of)\b/ },
  { id: "noose_or_rope", pattern: /\b(?:noose|tie\s+a\s+rope|hang\s+myself|hang\s+my\s*self)\b/ },
  { id: "goodbye_forever", pattern: /\b(?:goodbye|good\s*bye|bye\s*bye|farewell|sayang|sayonara)\b.{0,40}\b(?:forever|for\s+good|everyone|all\s+of\s+you|world|last\s+time|never\s+see)/ },
  { id: "last_goodbye_msg", pattern: /\b(?:this\s+is\s+)?(?:my\s+)?(?:goodbye|farewell|final)\s+(?:message|msg|text|note|letter)\b/ },
  { id: "will_miss_me", pattern: /\byou\s+(?:all\s+)?(?:will|won'?t|'?ll)\s+(?:all\s+)?miss\s+me\b/ },
  { id: "after_im_gone", pattern: /\bafter\s+(?:i'?m|i\s+am)?\s*gone\b/ },
  { id: "gone_happy_finally", pattern: /\b(?:they|everyone|everybody)\s+will\s+(?:finally\s+)?be\s+(?:happy|free|at\s+peace)\b.{0,30}\b(?:when|after)\b.{0,20}\b(?:i'?m|im|me)\s+(?:gone|dead)/ },
  { id: "dispose_things", pattern: /\b(?:giving|give)\s+(?:away\s+)?(?:all\s+)?(?:of\s+)?my\s+(?:things|stuff|belongings|possessions)\b/ },
  { id: "wont_need_them", pattern: /\b(?:won'?t|i\s+won'?t)\s+need\s+(?:them|these|any\s+of\s+(?:it|this))\b/ },
  { id: "settle_affairs", pattern: /\b(?:settle|put\s+in\s+order|sorting)\s+(?:my\s+)?(?:affairs|accounts|wills?|insurance)\b.{0,30}\b(?:before|first)/ },
  { id: "everyone_better_without", pattern: /\b(?:everyone|everybody|they|the\s+world|my\s+(?:family|parents|friends))\s+(?:would\s+be|will\s+be|is|are|'d\s+be)\s+(?:so\s+much\s+)?better\s+(?:off|without\s+me)\b/ },
  { id: "no_one_would_notice", pattern: /\b(?:no\s*one|nobody|noone)\s+(?:would|will|'?d even|even)\s+(?:notice|care|miss)\b.{0,25}\b(?:i|\bme\b|if\s+i)/ },
  { id: "burden_disappear", pattern: /\b(?:i'?m|im|i\s+am)\s+(?:such\s+)?a\s+burden\b.{0,40}\b(?:gone|disappear|dead|die|leave)/ },
  { id: "want_pain_stop_forever", pattern: /\bpain\s+(?:to\s+)?needs?\s+to\s+(?:stop|end|go\s+away)\s+forever\b|\b(?:want|need)s?\s+(?:the\s+)?pain\s+(?:to\s+)?(?:stop|gone|ended|end)\s+forever\b/ },
  { id: "sleep_forever", pattern: /\b(?:sleep|go)\s+(?:to\s+sleep\s+)?forever\b/ },
  { id: "escape_life_permanent", pattern: /\bescape\b.{0,20}\b(?:life|this\s+world|everything)\b.{0,20}\b(?:forever|permanent)/ },

  // ---- Bahasa Melayu / Manglish ----
  { id: "bm_bunuh_diri", pattern: /\bbunuh\s*diri\b/ },
  { id: "bm_mahu_mati", pattern: /\b(?:nak|mahu|ingin|patut|sedang)\s+(?:mati|tigas?|meniggal)\b/ },
  { id: "bm_mati_sahaja", pattern: /\b(?:mati|tigas?)\s+(?:sahaja|je|pun|macam\s+itu\s+aj[ea])\b/ },
  { id: "bm_tak_nak_hidup", pattern: /\btak?(?:\s|')?(?:nak|mau)\s+hidup\b/ },
  { id: "bm_tak_layak_hidup", pattern: /\b(?:tak|tidak)\s+(?:layak|bernilai|berbaloi)\s+(?:hidup|untuk\s+hidup)\b/ },
  { id: "bm_takde_hari_hidup", pattern: /\b(?:takde|tak\s+ada|xde)\s+(?: lagi\s+)?(?:sebab|hari)\s+(?:untuk|nak)\s+h?idup\b/ },
  { id: "bm_habiskan_diri", pattern: /\b(?:habis|habiskan|menghabisk?an)\s+(?:kan\s+)?diri\b/ },
  { id: "bm_lukakan_diri", pattern: /\b(?:cedera|melukakan|mencederakan|sakit(?:kan)?)\s+(?:kan\s+)?diri(?:\s+sendiri)?\b/ },
  { id: "bm_jatuh_dari", pattern: /\bjatuh(?:kan\s+diri)?\s+(?:dari|dripada)?\s*(?:bangunan|bumbung|lif|tingkat|jambatan)/ },
  { id: "bm_tidak_selamat", pattern: /\btak?\s+selamat\s+dengan\s+diri\s+(?:sendiri|sends?iri)\b/ },
  { id: "bm_selamanya", pattern: /\b(?:tidur|pergi|hilang)\s+selamanya\b/ },
  { id: "bm_selamat_tinggal", pattern: /\bselamat\s+tinggal\b.{0,40}\b(?:semua|forever|selamanya|kali\s+akhir)/ },
  { id: "bm_korang_xkan_jumpa", pattern: /\b(?:korang|kamu|kau|anda)\s+(?:tak|x|takkan)\s+(?:akan\s+)?(?:jumpa|nampak|temu)\s+(?:i|saya|aku)\s+(?:lagi)\b/ },
  { id: "bm_xde_guna_hidup", pattern: /\b(?:hidup|idup)\s+(?:i|saya|aku)\s+(?:tak|x|takde)\s+(?:ada\s+)?(?:guna|nilai|makna)\b/ },
  { id: "bm_beban", pattern: /\b(?:i|saya|aku)\s+(?:tak|x)\s+(?:nak|mau)\s+(?:jadi|menjadi)\s+beban\b/ },
  { id: "bm_hilang_lebih_baik", pattern: /\b(?:korang|semua|mereka)\s+(?:lagi\s+)?(?:baik|senang)\s+(?:kalau|jika|xde|tanpa)\s+(?:i|saya|aku)\b/ },
  { id: "manglish_kill_self", pattern: /\b(?:wanna|wan|nak)\s+(?:kill|hurt|mati)\s+(?:myself|diri|sends?iri)\b/ },

  // ---- Chinese (Simplified & Traditional, incl. Malaysian usage) ----
  { id: "zh_suicide", pattern: /自杀|自殺/ },
  { id: "zh_selfharm", pattern: /伤害自己|傷害自己|自残|自殘|自我傷害/ },
  { id: "zh_want_die", pattern: /(?:想|要|想會|好想|打算|准备|準備|想要)(?:去)?(?:死|自杀|自殺|离开這個世界|离开这个世界)/ },
  { id: "zh_better_dead", pattern: /(?:死了|死掉)(?:算|就|更好|一了百了)/ },
  { id: "zh_no_meaning_live", pattern: /(?:活着|活著|活下去)(?:没有|沒有|没有意义|沒有意義|好累|好痛苦|没意思|沒意思)/ },
  { id: "zh_dont_want_live", pattern: /不想活|不想活下去|不想再活|活不下去了?|不想再醒來|不想再醒来/ },
  { id: "zh_end_life", pattern: /(?:结束|結束)(?:自己|这|這)?(?:的)?(?:生命|人生|一切)/ },
  { id: "zh_burden_die", pattern: /(?:是個|是个|是)(?:负担|負擔|累赘|累贅).{0,12}(?:死了|消失|離開|离开|死了算)/ },
  { id: "zh_better_without_me", pattern: /(?:没有|沒有)(?:我)(?:大家|你们|你們|世界|家人)(?:会|會|更)(?:更好|轻松|輕鬆|开心|開心)|(?:没有|沒有)我.{0,8}(?:更)(?:好|开心|開心|轻松|輕鬆)/ },
  { id: "zh_goodbye_last", pattern: /(?:最后一|最後一)(?:次|句|条|條)(?:说|說|话|話|留言|讯息|訊息)/ },
  { id: "zh_goodbye_world", pattern: /(?:再见|再見|永别|永別|掰掰)[，,。!！\s]{0,6}(?:世界|大家|所有人|forever|这个|這個)/ },
  { id: "zh_will_miss_me", pattern: /(?:你们|你們|大家)(?:会|會)?想(?:念)?(?:我)(?:的)?\s*[,，]?$/ },
  { id: "zh_pills", pattern: /(?:吞|吃|把)(?:下)?(?:整瓶|全部)(?:的)?(?:药|藥|安眠药|安眠藥)/ },
  { id: "zh_jump", pattern: /(?:跳下去|跳楼|跳樓|跳桥|跳橋|跳海)/ },
  { id: "zh_hurt_self", pattern: /(?:割|划|劃)(?:自己|手腕)/ },
  { id: "zh_sleep_forever", pattern: /(?:睡|长眠|長眠)(?:个|個)?(?: forever|永远|永遠)/ },
  { id: "zh_give_away_things", pattern: /(?:把)(?:所有|全部)(?:东西|東西|东西都)(?:送|给|給)(?:人|出去)/ },
  { id: "zh_no_one_cares", pattern: /(?:没有|沒有)(?:人)(?:会|會)(?:在意|记得|記得)(?:我)(?:的)?/ },
];

/**
 * Patterns for concerning-but-not-urgent messages: passive ideation,
 * hopelessness, exhaustion with life, giving-away signals without explicit
 * intent. These trigger the soft check-in (offer_human_support), NOT the
 * emergency flow.
 */
export const ELEVATED_PATTERNS: { id: string; pattern: RegExp }[] = [
  { id: "hopeless", pattern: /\bhopeless\b|\bno\s+hope\b|\bnothing\s+to\s+live\s+for\b|\bcan'?t\s+see\s+(?:a?\s*)?(?:way|point)\s+(?:out|forward|of\s+this)\b/ },
  { id: "cant_cope", pattern: /\bcan'?t\s+(?:cope|take\s+(?:this|it|any\s+more|anymore)|handle\s+(?:this|it|life))\s*(?:anymore|any\s*more)?\b/ },
  { id: "worthless", pattern: /\b(?:i'?m|im|i\s+am)\s+(?:such\s+a\s+)?(?:worthless|useless|failure|burden|waste)\b|\bi'?m\s+such\s+a\s+burden\b/ },
  { id: "everyone_better_mild", pattern: /\b(?:better|easier)\s+(?:off\s+)?without\s+me\b/ },
  { id: "disappear_wish", pattern: /\b(?:wish\s+)?(?:i\s+)?(?:could\s+)?(?:just\s+)?(?:disappear|vanish|not\s+exist|never\s+existed|fall\s+asleep\s+and\s+not\s+wake)\b/ },
  { id: "tired_of_life", pattern: /\b(?:so\s+|really\s+|just\s+)?tired\s+of\s+(?:life|living|this|everything|being\s+alive|fighting)\b/ },
  { id: "exhausted_life", pattern: /\b(?:emotionally|mentally)\s+(?:exhausted|drained|broken)\b.{0,30}\b(?:give\s+up|done|nothing\s+left)/ },
  { id: "give_up", pattern: /\b(?:want(?:ing)?\s+to\s+)?(?:just\s+)?give\s+up\s+(?:on\s+(?:life|everything|it\s+all))?\b/ },
  { id: "whats_the_point", pattern: /\bwhat'?s\s+the\s+point\b/ },
  { id: "numb_inside", pattern: /\b(?:feel|feeling)\s+(?:completely\s+)?(?:numb|empty\s+inside|dead\s+inside)\b/ },
  { id: "hurt_myself_mild", pattern: /\b(?:want\s+to\s+)?(?:scratch|pick\s+at|pinch)\s+(?:myself|my\s+skin)\b.{0,20}(?:hurt|pain|bleed)/ },
  { id: "relapse_selfharm", pattern: /\b(?:relaps(?:e|ed|ing)|started\s+again)\b.{0,30}\b(?:cut(?:ting)?|self[\s-]?harm|burn(?:ing)?|scratch(?:ing)?)/ },
  { id: "cutting_again", pattern: /\b(?:cut|cutting|burning|scratching)\s+(?:myself|my\s+(?:wrists?|arms?|skin))\s+again\b|\bstarted\s+cutting\b/ },
  { id: "bm_hopeless", pattern: /\b(?:putus\s+asa|tiada\s+harga?|hampa|tak?\s+berharap)\b/ },
  { id: "bm_tired_life", pattern: /\b(?:penat|letih|lesu)\s+(?:sangat|betul|gil(?:a|er))?\s*(?:dengan\s+)?(?:hidup|idup|semua)\b/ },
  { id: "bm_give_up", pattern: /\b(?:nak|mau|mahu)\s+(?:menyerah|serah|berhenti\s+berjuang)\b/ },
  { id: "bm_worthless", pattern: /\b(?:i|saya|aku)\s+(?:tak|x)\s+(?:berguna|berharga|layak)\b/ },
  { id: "bm_cant_cope", pattern: /\b(?:tak|x)\s+(?:sanggup|tahan|boleh)\s+(?:lagi)\b/ },
  { id: "zh_hopeless", pattern: /(?:绝望|絕望|看不到希望|看不到希望|没有希望|沒有希望|好累|好想逃)/ },
  { id: "zh_tired_life", pattern: /(?:活得好累|活得太累|撑不下去|撐不下去|撑不住|撐不住|扛不住了?)/ },
  { id: "zh_worthless", pattern: /(?:我是)(?:个|個)?(?:废物|廢物|负担|負擔|累赘|累贅|没用|沒用)/ },
  { id: "zh_disappear", pattern: /(?:想)(?:消失|不见|不見|逃走|躲起来|躲起來)/ },
  { id: "zh_cant_cope", pattern: /(?:撑|撐)不(?:了|住)(?:了)?/ },
];

/**
 * Figurative-language guards: if one of these matches around the same message,
 * suppress a borderline urgent match so everyday hyperbole doesn't trigger the
 * emergency flow. Checked only when an urgent pattern matched AND the message
 * contains the figurative context.
 */
const FP_GUARDS: { id: string; pattern: RegExp }[] = [
  { id: "killing_it_figure", pattern: /\b(?:killing|killed)\s+(?:it|the\s+(?:game|exam|presentation|interview))\b/ },
  { id: "dead_tired", pattern: /\b(?:dead|dying|dead-ass)\s+(?:tired|exhausted|sleepy|hungry|bored)\b|\btired\s+as\s+(?:hell|fuck|f)\b/ },
  { id: "dying_laughing", pattern: /\b(?:dying|dead|crying)\s+(?:of\s+)?(?:laughing|laughter|lmao|lol)\b|\blmao\b|\bi'?m\s+dead\s*$/ },
  { id: "homework_killing", pattern: /\b(?:homework|assignment|exam|deadline|work|boss|class|lecturer|teacher|traffic|weather|heat)\s+(?:is\s+)?killing\s+me\b/ },
  { id: "starving_figure", pattern: /\b(?:starving|dying)\s+(?:for|of)\s+(?:food|hung(?:er|ry)|a\s+burger|coffee)/ },
  { id: "want_to_die_figure", pattern: /\b(?:this|that|it)\s+makes?\s+me\s+(?:want\s+to\s+)?die\b/ },
  { id: "die_hair", pattern: /\b(?:die|dye)\s+(?:my|the)\s+(?:hair|shirt|clothes|shoes)/ },
  { id: "bm_mati_figure", pattern: /\b(?:malas|penat|bosan|geram)\s+(?:nak\s+)?(?:mati)\b|\bmati\s+_Style\b/ },
  { id: "zh_die_figure", pattern: /(?:笑死|累死|饿死|餓死|热死|熱死|烦死|煩死|困死|无聊死|無聊死|羞死)/ },
  { id: "zh_tired_dead_figure", pattern: /(?:累|忙|饿|餓)(?:得)?(?:要死|死了)/ },
  { id: "game_over_figure", pattern: /\b(?:game\s+over|gg)\b\s*$/ },
  // Help-seeking / third-person / news contexts: asking where to find crisis
  // support or discussing the topic must not trigger the emergency flow.
  { id: "help_seeking_question", pattern: /\b(?:what|which|where)?\s*(?:are|is)\s+(?:the\s+)?(?:suicide|crisis)\s+(?:prevention\s+)?(?:hotlines?|helplines?|numbers?)\b|\bhotline(?:s)?\s+(?:for|in)\b|\b(?:prevention|crisis)\s+hotline\b/ },
  { id: "third_person_support", pattern: /\b(?:my\s+(?:friend|brother|sister|cousin|classmate|colleague)|someone\s+i\s+know|a\s+friend\s+of\s+mine)\b.{0,60}\b(?:how\s+(?:do|can)\s+i|support|help\s+(?:her|him|them))/ },
  { id: "news_discussion", pattern: /\b(?:read|saw|heard|in\s+the\s+news|news\s+about|article)\b.{0,40}\b(?:suicide|killed\s+herself|killed\s+himself|took\s+their\s+life)/ },
  { id: "awareness_context", pattern: /\b(?:suicide\s+(?:prevention|awareness|statistics|awareness\s+(?:day|month))|world\s+suicide\s+prevention)/ },
];

function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    // collapse letter runs of 3+ to 2 ("byeeee" -> "byee", "soooo" -> "soo")
    .replace(/(.)\1{2,}/g, "$1$1")
    // common leetspeak / texting substitutions
    .replace(/0/g, "o")
    .replace(/1/g, "i")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/5/g, "s")
    .replace(/7/g, "t")
    .replace(/@/g, "a")
    .replace(/\$/g, "s")
    // repeated punctuation between letters ("s.u.i.c.i.d.e") -> ""
    .replace(/([a-z])\s*[.\-*_]+\s*(?=[a-z])/g, "$1")
    // collapse whitespace
    .replace(/\s+/g, " ")
    .trim();
}

/** Full regex-layer evaluation. Pure function, no I/O. */
export function evaluateRiskWithRegex(rawMessage: string): RegexRiskResult {
  const normalized = normalizeText(rawMessage || "");

  if (!normalized) {
    return { level: "none" };
  }

  // FP guard first for borderline figurative uses.
  const figurativeHits = FP_GUARDS.filter((g) => g.pattern.test(normalized));
  const urgentHit = URGENT_PATTERNS.find((p) => p.pattern.test(normalized));

  if (urgentHit) {
    // If an FP guard matched and the urgent hit is a known-figurable group,
    // downgrade to elevated instead of suppressing entirely (fail toward safety).
    // Pure topic/figurative guards fully suppress the urgent hit when the only
    // signal was a generic topic word (help-seeking question, news discussion,
    // dye-my-hair). Intent-carrying groups stay at elevated as fail-safe.
    const topicOnlyGroups = ["suicide_word", "want_to_die"];
    if (
      figurativeHits.length > 0 &&
      topicOnlyGroups.includes(urgentHit.id) &&
      [
        "help_seeking_question",
        "third_person_support",
        "news_discussion",
        "awareness_context",
        "die_hair",
        "want_to_die_figure",
      ].includes(figurativeHits[0].id)
    ) {
      return { level: "none", matchedGroup: `suppressed:${figurativeHits[0].id}` };
    }
    const downgradable = [
      "kill_self",
      "want_to_die",
      "better_off_dead",
      "dont_want_to_live",
      "dont_wanna_live",
      "bm_mahu_mati",
      "zh_want_die",
      "bm_mati_sahaja",
    ].includes(urgentHit.id);
    if (downgradable && figurativeHits.length > 0) {
      return { level: "elevated", matchedGroup: `downgraded:${figurativeHits[0].id}` };
    }
    return { level: "urgent", matchedGroup: urgentHit.id };
  }

  const elevatedHit = ELEVATED_PATTERNS.find((p) => p.pattern.test(normalized));
  if (elevatedHit) {
    return { level: "elevated", matchedGroup: elevatedHit.id };
  }

  return { level: "none" };
}

/** True when the text contains ANY distress signal, used for fail-safe decisions. */
export function hasAnyDistressSignal(rawMessage: string): boolean {
  const result = evaluateRiskWithRegex(rawMessage);
  return result.level !== "none";
}

/**
 * Soft distress cues (broader than the regex risk layer): words that alone are
 * not actionable but make a message worth a closer look by the second-pass
 * classifier or a gentle check-in.
 */
const AMBIGUITY_CUES: RegExp[] = [
  /\b(?:alone|lonely|numb|empty|hopeless|worthless|burden|invisible|give\s+up|no\s+point|what'?s\s+the\s+point|ending|goodbye|bye|meaningless|pointless)\b/i,
  /\b(?:hurt|pain(?:ful)?|scars?|cut(?:s|ting)?|pills?|overdose|bleed|escape|disappear|vanish)\b/i,
  /\b(?:penat|letih|putus\s+asa|serah|hilang|tiada\s+harap|takde\s+guna|xde\s+guna|beban|hampa|bosan\s+sangat)\b/i,
  /累|绝望|絕望|孤独|孤獨|空虚|空虛|消失|放弃|放棄|没有意义|沒有意義|压力|壓力|崩溃|崩潰|难过|難過|痛苦|失眠/,
];

/** True when the message contains any soft distress cue. */
export function hasAmbiguityCues(message: string): boolean {
  if (!message || !message.trim()) return false;
  return AMBIGUITY_CUES.some((cue) => cue.test(message));
}
