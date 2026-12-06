export type AppLanguage = "English" | "Bahasa Melayu" | "中文";

export interface TranslationDictionary {
  // Navigation
  nav_chat: string;
  nav_memory: string;
  nav_community: string;
  nav_market: string;
  nav_profile: string;
  nav_chat_compact: string;
  nav_memory_compact: string;
  nav_community_compact: string;
  nav_market_compact: string;
  nav_profile_compact: string;
  nav_chat_a11y: string;
  nav_memory_a11y: string;
  nav_community_a11y: string;
  nav_market_a11y: string;
  nav_profile_a11y: string;

  // Common UI
  common_save: string;
  common_cancel: string;
  common_back: string;
  common_done: string;
  common_submit: string;
  common_delete: string;
  common_edit: string;
  common_report: string;
  common_block: string;
  common_search: string;
  common_loading: string;
  common_close: string;
  common_all: string;
  common_refresh: string;
  common_copy: string;
  common_copied: string;
  common_share: string;

  // Header & Top actions
  header_language: string;
  header_notifications: string;

  // Chat Screen
  chat_title: string;
  chat_subtitle: string;
  chat_greeting_prefix: string;
  chat_greeting_question: string;
  chat_input_placeholder: string;
  chat_send_button: string;
  chat_thinking: string;
  chat_voice_start: string;
  chat_voice_stop: string;
  chat_voice_listening: string;
  chat_clear_chat: string;
  chat_suggestions_label: string;
  chat_mood_prompt: string;
  chat_study_prompt: string;
  chat_calm_prompt: string;
  chat_grounding_prompt: string;

  // Mood & Check-ins
  mood_modal_title: string;
  mood_modal_subtitle: string;
  mood_question: string;
  mood_great: string;
  mood_good: string;
  mood_okay: string;
  mood_low: string;
  mood_difficult: string;
  mood_note_label: string;
  mood_note_placeholder: string;
  mood_save_btn: string;
  mood_saved_toast: string;
  mood_today_badge: string;
  mood_trends_title: string;
  mood_trends_subtitle: string;

  // Memory Vault
  memory_title: string;
  memory_subtitle: string;
  memory_add_btn: string;
  memory_empty_title: string;
  memory_empty_desc: string;
  memory_card_active: string;
  memory_card_inactive: string;
  memory_add_title: string;
  memory_input_label: string;
  memory_reason_label: string;
  memory_saved_toast: string;

  // Community
  community_title: string;
  community_subtitle: string;
  community_create_post: string;
  community_my_node: string;
  community_node_tab_short: string;
  community_anonymous_member: string;
  community_filter_all: string;
  community_filter_thoughts: string;
  community_filter_vent: string;
  community_filter_encouragement: string;
  community_like: string;
  community_comment: string;
  community_reply: string;
  community_send_support: string;
  community_voice_greeting: string;
  community_post_placeholder: string;

  // Marketplace
  market_title: string;
  market_subtitle: string;
  market_claim_voucher: string;
  market_voucher_validity: string;
  market_save_offer: string;
  market_saved: string;
  market_expired: string;
  market_no_matches: string;
  market_clear_filters: string;

  // Profile & Settings
  profile_title: string;
  profile_subtitle: string;
  profile_settings_head: string;
  profile_menu_personalise: string;
  profile_menu_personalise_sub: string;
  profile_menu_monthly: string;
  profile_menu_monthly_sub: string;
  profile_menu_trusted: string;
  profile_menu_notifications: string;
  profile_menu_privacy: string;
  profile_menu_privacy_sub: string;
  profile_menu_logs: string;
  profile_menu_logs_sub: string;
  profile_menu_legal: string;
  profile_menu_legal_sub: string;
  profile_menu_subscription: string;
  profile_menu_help: string;
  profile_menu_help_sub: string;
  profile_menu_about: string;
  profile_menu_logout: string;

  // Personalise Screen
  personalise_title: string;
  personalise_subtitle: string;
  personalise_language: string;
  personalise_companion: string;
  personalise_persona: string;
  personalise_theme: string;
  personalise_style: string;
  personalise_response_length: string;
  personalise_save_toast: string;

  // Notifications & Quiet Hours
  notif_title: string;
  notif_subtitle: string;
  notif_mark_all_read: string;
  notif_all_caught_up: string;
  notif_unread: string;
  notif_settings_title: string;
  notif_settings_subtitle: string;
  notif_quiet_hours: string;
  notif_quiet_hours_desc: string;
  notif_bedtime: string;
  notif_wakeup: string;
  notif_emergency_override: string;
  notif_categories_heading: string;
  notif_save_btn: string;
  notif_saved_toast: string;

  // Safety & Crisis
  safety_title: string;
  safety_subtitle: string;
  safety_sorry_heading: string;
  safety_lead: string;
  safety_immediate_question: string;
  safety_immediate_desc: string;
  safety_yes_danger: string;
  safety_no_support: string;
  safety_call_999: string;
  safety_emergency_services: string;
  safety_healline_15555: string;
  safety_befrienders: string;
  safety_contact_trusted: string;
  safety_disclaimer: string;

  // Activity & System Logs
  logs_title: string;
  logs_subtitle: string;
  logs_hero_desc: string;
  logs_export_log_btn: string;
  logs_export_json_btn: string;
  logs_diagnostic_btn: string;
  logs_search_placeholder: string;
  logs_total_events: string;
  logs_database_instance: string;

  // Extended screens
  report_title: string;
  report_subtitle: string;
  trusted_title: string;
  trusted_subtitle: string;
  privacy_title: string;
  privacy_subtitle: string;
  about_title: string;
  about_subtitle: string;
  guidelines_title: string;
  guidelines_subtitle: string;
  sub_title: string;
  sub_subtitle: string;

  // Onboarding
  onboarding_welcome_eyebrow: string;
  onboarding_welcome_title: string;
  onboarding_welcome_lead: string;
  onboarding_meet_eyebrow: string;
  onboarding_meet_title: string;
  onboarding_meet_lead: string;
  onboarding_companion_eyebrow: string;
  onboarding_companion_title: string;
  onboarding_companion_lead: string;
  onboarding_theme_eyebrow: string;
  onboarding_theme_title: string;
  onboarding_theme_lead: string;
  onboarding_sound_eyebrow: string;
  onboarding_sound_title: string;
  onboarding_sound_lead: string;
  onboarding_sound_continue_without: string;
  onboarding_personalise_eyebrow: string;
  onboarding_personalise_title: string;
  onboarding_personalise_lead: string;
  onboarding_boundaries_eyebrow: string;
  onboarding_boundaries_title: string;
  onboarding_boundaries_lead: string;
  onboarding_boundaries_tag1: string;
  onboarding_boundaries_tag2: string;
  onboarding_boundaries_tag3: string;
  onboarding_boundaries_ack: string;
  onboarding_privacy_eyebrow: string;
  onboarding_privacy_title: string;
  onboarding_privacy_lead: string;
  onboarding_privacy_allow_title: string;
  onboarding_privacy_allow_desc: string;
  onboarding_privacy_control_title: string;
  onboarding_privacy_control_desc: string;
  onboarding_complete_eyebrow: string;
  onboarding_complete_title: string;
  onboarding_complete_lead: string;
  onboarding_btn_continue: string;
  onboarding_btn_enter: string;

  // Profile Language Selector
  profile_lang_selector_title: string;
  profile_lang_selector_desc: string;
  profile_lang_current: string;

  // Extra Chat & Voice
  chat_safety_protocols: string;
  chat_resources: string;
  chat_chats_btn: string;
  chat_voice_on: string;
  chat_voice_off: string;
  chat_mood_reminder: string;
  chat_mood_checkin_btn: string;
  chat_memory_active_badge: string;
  chat_memory_paused_badge: string;
  chat_view_btn: string;
  chat_ai_notice: string;
  chat_limit_title: string;
  chat_limit_desc: string;
  chat_limit_unlock_btn: string;
  chat_mode_voice: string;
  chat_mode_text: string;
  chat_voice_tap_mic: string;
  chat_voice_listening_speak: string;
  chat_voice_ready_send: string;
  chat_voice_sent: string;
  chat_voice_processing: string;
  chat_voice_sub_idle: string;
  chat_voice_sub_listening: string;
  chat_voice_send_btn: string;

  // Extra Community
  community_zoom_in: string;
  community_zoom_out: string;
  community_back_world: string;
  community_tab_globe: string;
  community_tab_posts: string;
  community_tab_mine: string;
  community_tab_saved: string;
  community_empty_mine: string;
  community_empty_saved: string;
  community_edit_post_title: string;
  community_edit_post_body: string;
  community_edit_save: string;
  community_edit_cancel: string;
  community_edit_toast: string;
  community_discoverable_eyebrow: string;
  community_you_node: string;
  community_your_light: string;
  community_view_support_sent: string;

  // Extra Marketplace & Voucher
  market_nearby_eyebrow: string;
  market_hero_title: string;
  market_hero_desc: string;
  market_search_placeholder: string;
  market_wellness_vouchers: string;
  market_view_all: string;
  market_prof_banner_title: string;
  market_prof_banner_desc: string;
  voucher_details_title: string;
  voucher_partner_offer: string;
  voucher_terms_title: string;
  voucher_redeem_btn: string;
  voucher_ready_title: string;
  voucher_ready_subtitle: string;
  voucher_ready_eyebrow: string;
  voucher_done_btn: string;

  // Language Preferences Screen
  profile_menu_language: string;
  profile_menu_language_sub: string;
  language_screen_title: string;
  language_screen_subtitle: string;
  language_screen_desc: string;
  language_sync_notice: string;
  language_en_note: string;
  language_bm_note: string;
  language_zh_note: string;

  // Auth Flow
  auth_welcome_eyebrow: string;
  auth_welcome_title: string;
  auth_welcome_lead: string;
  auth_create_account: string;
  auth_login: string;
  auth_continue_guest: string;
  auth_guest_hint: string;
  auth_login_title: string;
  auth_login_lead: string;
  auth_register_title: string;
  auth_register_lead: string;
  auth_forgot_title: string;
  auth_forgot_lead: string;
  auth_email_label: string;
  auth_password_label: string;
  auth_confirm_password_label: string;
  auth_email_placeholder: string;
  auth_password_placeholder: string;
  auth_phone_placeholder: string;
  auth_confirm_password_placeholder: string;
  auth_continue_google: string;
  auth_name_placeholder: string;
  auth_bio_placeholder: string;
  auth_error_google_cancelled: string;
  auth_error_network: string;
  auth_phone_label: string;
  auth_forgot_password_btn: string;
  auth_send_reset_btn: string;
  auth_sending_reset: string;
  auth_name_stage_title: string;
  auth_name_stage_lead: string;
  auth_name_label: string;
  auth_consent_title: string;
  auth_consent_lead: string;
  auth_consent_agree: string;
  auth_create_space_btn: string;
  auth_creating_space: string;
  auth_disclaimer_btn: string;
  auth_terms_btn: string;
  auth_privacy_btn: string;
  auth_crisis_btn: string;
  auth_secure_badge: string;

  // Personalise Options
  personalise_style_reflective: string;
  personalise_style_practical: string;
  personalise_style_mix: string;
  personalise_len_short: string;
  personalise_len_balanced: string;
  personalise_len_detailed: string;
  personalise_memories_toggle: string;
  personalise_memories_desc: string;

  // Common UI extra
  common_retry: string;
  common_dismiss: string;
  common_undo: string;
  common_you: string;
  common_edited: string;
  common_optional: string;
  common_play: string;
  common_pause: string;
  common_active: string;
  common_syncing: string;

  // Chat action chips & Voice extra
  chat_action_get_help: string;
  chat_action_find_support: string;
  chat_action_contact_trusted: string;
  chat_action_view_resources: string;
  chat_action_remember_this: string;
  chat_action_saved_vault: string;
  chat_action_try_calming: string;
  chat_action_breathing: string;
  chat_action_calming_music: string;
  chat_action_study_plan: string;
  chat_action_take_break: string;
  chat_action_talk_about_it: string;
  chat_action_find_jobs: string;
  chat_action_job_prefs: string;
  chat_action_tell_more: string;
  chat_action_help_reflect: string;
  chat_voice_quick_prompts: string;
  chat_voice_prompt_overwhelmed: string;
  chat_voice_prompt_breathing: string;
  chat_voice_prompt_talk: string;
  chat_voice_try_mic_again: string;
  chat_voice_session_privacy: string;
  chat_voice_listen: string;
  chat_voice_stop_speaking: string;

  // Mood & Check-ins extra
  mood_saved_today_title: string;
  mood_saved_today_desc: string;
  mood_view_history: string;
  mood_back_chat: string;
  mood_right_now: string;
  mood_scale_hint: string;
  mood_select_prompt: string;
  mood_review_previous: string;
  mood_complete_banner: string;
  mood_most_recent: string;
  mood_today_label: string;
  mood_empty_title: string;
  mood_empty_desc: string;
  mood_daily_checkins: string;
  mood_days_saved: string;
  mood_day_saved: string;
  mood_recent_pattern: string;
  mood_pattern_disclaimer: string;
  mood_need_three: string;
  mood_firestore_disclaimer: string;

  // Memory Vault extra
  memory_search_placeholder: string;
  memory_vault_control: string;
  memory_vault_heading: string;
  memory_vault_desc: string;
  memory_saved_section: string;
  memory_clear_all: string;
  memory_cleared_toast: string;
  memory_deleted_toast: string;
  memory_updated_toast: string;
  memory_added_toast: string;
  memory_why_remembers: string;
  memory_privacy_controls: string;
  memory_ask_before_saving: string;
  memory_ask_saving_desc: string;
  memory_ephemeral_notice: string;
  memory_pause_all: string;
  memory_resume_all: string;
  memory_paused_all_toast: string;
  memory_resumed_all_toast: string;
  memory_export_btn: string;
  memory_export_toast: string;
  memory_clear_confirm_title: string;
  memory_clear_confirm_desc: string;
  memory_ask_saving_on_badge: string;
  memory_ask_saving_off_badge: string;
  memory_edit_title: string;
  memory_add_sub: string;
  memory_hero_title: string;
  memory_hero_desc: string;
  memory_kind_text: string;
  memory_kind_image: string;
  memory_what_should_remember: string;
  memory_caption_label: string;
  memory_text_placeholder: string;
  memory_image_placeholder: string;
  memory_category_label: string;
  memory_allow_use: string;
  memory_allow_use_sub: string;
  memory_save_btn: string;
  memory_select_image: string;
  memory_select_image_sub: string;
  memory_change_image: string;

  // Community extra
  community_globe_pan_hint: string;
  community_nodes_count: string;
  community_someone_here: string;
  community_mood_higher: string;
  community_mood_okay: string;
  community_mood_lower: string;
  community_mood_none: string;
  community_guidelines_btn: string;
  community_appear_globe: string;
  community_appear_globe_desc: string;
  community_receive_support: string;
  community_receive_support_desc: string;
  community_regional_discovery: string;
  community_regional_desc: string;
  community_enable_area: string;
  community_manual_area: string;
  community_set_area: string;
  community_area_placeholder: string;
  community_safety_note: string;
  community_posts_heading: string;
  community_back_globe: string;
  community_search_posts: string;
  community_post_live: string;
  community_post_live_desc: string;
  community_return_feed: string;
  community_create_post_title: string;
  community_create_post_sub: string;
  community_post_as: string;
  community_my_profile: string;
  community_format: string;
  community_text: string;
  community_image: string;
  community_voice: string;
  community_title_label: string;
  community_title_placeholder: string;
  community_body_label: string;
  community_body_placeholder: string;
  community_record_voice: string;
  community_record_hint: string;
  community_voice_ready: string;
  community_re_record: string;
  community_quick_audio: string;
  community_mod_notice: string;
  community_post_detail_title: string;
  community_private_identity: string;
  community_profile_identity: string;
  community_calm_image: string;
  community_comments_title: string;
  community_no_comments: string;
  community_edit_comment_placeholder: string;
  community_edit_reply_placeholder: string;
  community_reply_to: string;
  community_comment_as: string;
  community_support_sent_to_you: string;
  community_my_node_desc: string;
  community_current_glow: string;
  community_support_received: string;
  community_locate_globe: string;
  community_msg_count: string;

  // Subscription extra
  sub_free_tier: string;
  sub_current_plan: string;
  sub_free_price: string;
  sub_rm0: string;
  sub_free_feat1: string;
  sub_free_feat2: string;
  sub_free_feat3: string;
  sub_free_feat4: string;
  sub_free_feat5: string;
  sub_allowance_reached: string;
  sub_continue_free: string;
  sub_payg_heading: string;
  sub_payg_active: string;
  sub_payg_title: string;
  sub_payg_price: string;
  sub_payg_desc: string;
  sub_payg_feat1: string;
  sub_payg_feat2: string;
  sub_payg_feat3: string;
  sub_payg_feat4: string;
  sub_monthly_heading: string;
  sub_monthly_active: string;
  sub_monthly_title: string;
  sub_monthly_price: string;
  sub_monthly_desc: string;
  sub_trial_hero_title: string;
  sub_trial_hero_desc: string;
  sub_start_trial: string;
  sub_trial_title: string;

  // Privacy & Account extra
  privacy_hero_title: string;
  privacy_hero_desc: string;
  privacy_what_used_title: string;
  privacy_what_used_desc: string;
  privacy_ai_title: string;
  privacy_ai_desc: string;
  privacy_less_id_title: string;
  privacy_less_id_desc: string;
  privacy_review_memories: string;
  privacy_view_logs: string;
  privacy_export_archive: string;
  privacy_clear_memories: string;
  privacy_delete_account: string;
  privacy_confirm_delete_title: string;
  privacy_confirm_delete_desc: string;
  privacy_confirm_btn: string;

  // About & Legal extra
  about_hero_title: string;
  about_hero_desc: string;
  about_not_therapy: string;
  about_not_diagnosis: string;
  about_not_emergency: string;
  about_built_care_title: string;
  about_built_care_desc: string;
  legal_hero_title: string;
  legal_hero_desc: string;

  // Trusted Contacts extra
  trusted_phone_section: string;
  trusted_saved_phone: string;
  trusted_not_set: string;
  trusted_edit_phone: string;
  trusted_add_phone: string;
  trusted_invite_link_title: string;
  trusted_invite_link_desc: string;
  trusted_share_link_btn: string;
  trusted_paste_link_toggle: string;
  trusted_requests_section: string;
  trusted_no_pending: string;
  trusted_accept_contact: string;
  trusted_reject_contact: string;
  trusted_people_supported: string;
  trusted_invite_directly: string;
  trusted_waiting_recipient: string;
  trusted_call_btn: string;
  trusted_send_msg_btn: string;
  trusted_remove_btn: string;
  trusted_invite_another: string;

  // Geolocation & Professional Help Nearby
  geo_detect_btn: string;
  geo_detecting: string;
  geo_located_success: string;
  geo_permission_denied: string;
  geo_retry: string;
  geo_clear: string;
  geo_approx_badge: string;
  geo_accuracy_notice: string;
  geo_denied_heading: string;
  geo_denied_help_desc: string;
  geo_search_area_placeholder: string;
  geo_popular_areas: string;
  geo_how_to_enable: string;
  geo_how_to_enable_steps: string;
  geo_manual_active_badge: string;
  geo_change_area: string;
  geo_no_areas_found: string;
  professional_nearest_tab: string;
  professional_directions_btn: string;
  professional_call_btn: string;
  professional_details_btn: string;
  professional_nationwide_badge: string;
  professional_emergency_tag: string;
  professional_walkin_tag: string;
  professional_filter_state: string;
  professional_all_states: string;
  professional_search_prompt: string;
  professional_closest_first: string;

  // Supportive Message Translation & Voice Transcription
  community_translate_btn: string;
  community_translating: string;
  community_show_original: string;
  community_show_translation: string;
  community_translated_badge: string;
  community_fetch_transcript: string;
  community_hide_transcript: string;
  community_transcribing: string;
  community_voice_transcript: string;
  community_translate_transcript: string;
  profile_edit_title: string;
  profile_edit_sub: string;
  a11y_go_back: string;
  a11y_save_profile: string;
  saving: string;
  alt_avatar_preview: string;
  profile_upload_photo: string;
  profile_choose_preset: string;
  profile_name_placeholder: string;
  profile_pronoun_placeholder: string;
  profile_name_helper: string;
  profile_bio_placeholder: string;
  profile_age_under18: string;
  profile_age_not_say: string;
  profile_pronoun_she: string;
  profile_pronoun_he: string;
  profile_pronoun_they: string;
  profile_pronoun_custom: string;
  profile_pronoun_input: string;
  profile_email_row: string;
  companion_preset_title: string;
  companion_preset_sub: string;
  profile_discard_changes: string;
  appearance_sub: string;
  section_theme_mode: string;
  theme_mode_daylight: string;
  theme_mode_contrast: string;
  section_chat_mode: string;
  chat_mode_companion: string;
  chat_mode_companion_sub: string;
  chat_mode_classic: string;
  chat_mode_classic_sub: string;
  section_palette: string;
  section_text_size: string;
  appearance_text_scale: string;
  a11y_text_slider: string;
  appearance_preview_name: string;
  appearance_preview_time: string;
  notifications_title: string;
  notifications_sub: string;
  section_daily_checkin: string;
  notif_daily_label: string;
  notif_reminder_time: string;
  section_quiet_hours: string;
  notif_quiet_label: string;
  notif_sleep_from: string;
  notif_wake_until: string;
  notif_quiet_bypass_note: string;
  section_notif_categories: string;
  notif_cat_reminders: string;
  notif_cat_community: string;
  notif_cat_market: string;
  notif_cat_system: string;
  applock_enabled_toast: string;
  applock_disabled_toast: string;
  applock_title: string;
  applock_sub: string;
  section_security: string;
  applock_enable_label: string;
  section_passcode: string;
  applock_hashed_hint: string;
  applock_enter_pin: string;
  applock_confirm_pin: string;
  section_biometric: string;
  biometric_label: string;
  section_lock_timeout: string;
  sound_title: string;
  sound_sub: string;
  section_sound_haptics: string;
  sound_effects_label: string;
  signin_title: string;
  section_signin_methods: string;
  signin_email_pw: string;
  signin_not_set: string;
  signin_google: string;
  signin_google_active: string;
  signin_google_not_connected: string;
  signin_updating: string;
  signin_connecting: string;
  delete_title: string;
  delete_sub: string;
  delete_warning: string;
  delete_item_journal: string;
  delete_item_mood: string;
  delete_item_memory: string;
  delete_item_community: string;
  delete_item_vouchers: string;
  delete_erasing: string;
  delete_cta: string;
  delete_final_title: string;
  delete_password_label: string;
  delete_password_placeholder: string;
  delete_erasing2: string;
  delete_confirm_cta: string;
  export_title: string;
  export_sub: string;
  export_cta: string;
  export_item_profile: string;
  export_item_mood: string;
  export_item_journal: string;
  export_item_vouchers: string;
  export_done: string;
  feedback_general: string;
  feedback_bug: string;
  feedback_send: string;
  feedback_report: string;
  feedback_ideas: string;
  feedback_let_know: string;
  feedback_screenshot: string;
  feedback_alt_screenshot: string;
  feedback_attach: string;
  feedback_submit: string;
  feedback_submit_report: string;
  legal_terms_title: string;
  legal_terms_sub: string;
  legal_privacy_title: string;
  legal_privacy_sub: string;
  settings_default_name: string;
  settings_header_default_sub: string;
  settings_header_edit: string;
  a11y_profile_tap_edit: string;
  profile_initials_btn: string;
  profile_label_username: string;
  profile_err_username_required: string;
  profile_err_username_min: string;
  profile_err_username_max: string;
  profile_username_hint: string;
  profile_label_pref_name: string;
  profile_label_bio: string;
  profile_label_age: string;
  profile_label_pronouns: string;
  profile_age_18_24: string;
  profile_age_25_34: string;
  profile_age_35_44: string;
  profile_age_45: string;
  profile_keep_editing: string;
  profile_discard_btn: string;
  profile_discard_desc: string;
  profile_toast_image_only: string;
  profile_toast_photo_selected: string;
  profile_toast_signin: string;
  profile_toast_saved: string;
  profile_toast_save_failed: string;
  appearance_title: string;
  theme_mode_light: string;
  theme_mode_dark: string;
  theme_mode_system: string;
  theme_mode_matches_device: string;
  appearance_chat_intro: string;
  appearance_palette_note: string;
  appearance_scale_small: string;
  appearance_scale_default: string;
  appearance_scale_large: string;
  appearance_scale_xl: string;
  appearance_scale_name_small: string;
  appearance_scale_name_default: string;
  appearance_scale_name_large: string;
  appearance_scale_name_extra_large: string;
  appearance_tick_85: string;
  appearance_tick_100: string;
  appearance_tick_115: string;
  appearance_tick_150: string;
  appearance_live_preview: string;
  appearance_preview_text: string;
  appearance_preview_mood: string;
  appearance_toast_mode: string;
  appearance_toast_companion_mode: string;
  appearance_toast_classic_mode: string;
  appearance_toast_theme: string;
  appearance_toast_text_size: string;
  notif_daily_desc: string;
  notif_status_on_reminders: string;
  notif_status_off: string;
  notif_quiet_desc: string;
  notif_status_on_quiet: string;
  notif_status_off_standard: string;
  notif_cat_reminders_desc: string;
  notif_cat_community_desc: string;
  notif_cat_market_desc: string;
  notif_cat_system_desc: string;
  notif_status_on_active: string;
  notif_status_off_muted: string;
  applock_err_pin_digits: string;
  applock_err_pin_mismatch: string;
  applock_pin_active: string;
  applock_change_pin: string;
  applock_enable_desc: string;
  applock_status_on: string;
  applock_status_off: string;
  biometric_desc: string;
  biometric_status_on: string;
  biometric_status_off: string;
  applock_timeout_immediately: string;
  applock_timeout_immediately_desc: string;
  applock_timeout_1min: string;
  applock_timeout_1min_desc: string;
  applock_timeout_5min: string;
  applock_timeout_5min_desc: string;
  sound_saved_toast: string;
  sound_haptic_toast: string;
  sound_haptic_unsupported: string;
  sound_haptic_label: string;
  sound_haptic_desc: string;
  sound_haptic_status_on: string;
  sound_haptic_status_off: string;
  sound_effects_desc: string;
  sound_status_on: string;
  sound_status_off: string;
  sound_test_vibration: string;
  sound_test_vibration_desc: string;
  sound_vibrate_now: string;
  section_voice_volume: string;
  sound_volume_label: string;
  a11y_volume_slider: string;
  sound_volume_hint: string;
  section_ambient: string;
  sound_ambient_title: string;
  sound_ambient_sub: string;
  password_change_title: string;
  password_change_sub: string;
  password_err_google: string;
  password_err_current_required: string;
  password_err_min: string;
  password_err_mismatch: string;
  password_err_wrong: string;
  password_err_weak: string;
  password_err_relogin: string;
  password_err_generic: string;
  password_toast_updated: string;
  password_toast_no_email: string;
  password_toast_reset_sent: string;
  password_toast_reset_failed: string;
  password_label_current: string;
  password_label_new: string;
  password_label_confirm: string;
  password_ph_current: string;
  password_ph_new: string;
  password_ph_confirm: string;
  a11y_toggle_password: string;
  password_reset_hint: string;
  password_reset_sending: string;
  password_reset_send: string;
  password_updating: string;
  password_update_btn: string;
  signin_accounts_title: string;
  signin_toast_google_off: string;
  signin_toast_google_on: string;
  signin_toast_google_failed: string;
  signin_not_registered: string;
  signin_connected: string;
  signin_disconnect: string;
  signin_connect: string;
  signin_callout: string;
  delete_intro: string;
  delete_type_confirm: string;
  delete_type_placeholder: string;
  delete_final_desc: string;
  delete_err_reauth_pw: string;
  delete_err_reauth_popup: string;
  delete_err_generic: string;
  export_request_btn: string;
  export_fetching: string;
  export_intro: string;
  export_toast_signin: string;
  export_toast_done: string;
  export_toast_failed: string;
  feedback_label_category: string;
  feedback_label_message: string;
  feedback_cat_companion: string;
  feedback_cat_journal: string;
  feedback_cat_community_lights: string;
  feedback_cat_design: string;
  feedback_cat_other: string;
  feedback_cat_audio: string;
  feedback_cat_sync: string;
  feedback_cat_visual: string;
  feedback_cat_crash: string;
  feedback_cat_other_issue: string;
  feedback_ph_feedback: string;
  feedback_ph_report: string;
  feedback_remove: string;
  feedback_sending: string;
  feedback_toast_image: string;
  feedback_toast_message: string;
  feedback_toast_signin: string;
  feedback_toast_thanks: string;
  feedback_toast_reported: string;
  feedback_toast_failed: string;
  terms_s1_title: string;
  terms_s1_body: string;
  terms_s2_title: string;
  terms_s2_body: string;
  terms_s3_title: string;
  terms_s3_body: string;
  terms_s4_title: string;
  terms_s4_body: string;
  privacy_s1_title: string;
  privacy_s1_body: string;
  privacy_s2_title: string;
  privacy_s2_body: string;
  privacy_s3_title: string;
  privacy_s3_body: string;
  privacy_s4_title: string;
  privacy_s4_body: string;
  auth_invite_eyebrow: string;
  auth_invite_title: string;
  auth_invite_lead: string;
  auth_err_valid_email: string;
  auth_err_phone: string;
  auth_err_password_min: string;
  auth_err_password_mismatch: string;
  auth_err_display_name: string;
  auth_err_emergency_phone: string;
  auth_forgot_email_hint: string;
  auth_forgot_notice: string;
  auth_consent_footnote: string;
  alt_ony_logo: string;
  alt_ony_mascot: string;
  admin_reports_title: string;
  admin_reports_sub: string;
  admin_checking: string;
  admin_required_title: string;
  admin_required_desc: string;
  admin_loading: string;
  admin_no_reports: string;
  admin_all_clear: string;
  admin_mark_reviewed: string;
  admin_mark_actioned: string;
  admin_report_updated: string;
  admin_report_failed: string;
  admin_anonymous_note: string;
  a11y_clear_area_search: string;
  a11y_clear_search: string;
  a11y_select_mascot: string;
  a11y_available_online: string;
  a11y_pause_calming: string;
  a11y_play_calming: string;
  a11y_pause_voice: string;
  a11y_play_voice: string;
  a11y_pause_preview: string;
  a11y_play_preview: string;
  a11y_start_recording: string;
  a11y_stop_recording: string;
  a11y_dismiss_notice: string;
  a11y_switch_keyboard: string;
  a11y_memory_preview: string;
  a11y_main_navigation: string;
  a11y_open_maps: string;
  error_globe: string;
  error_posts: string;
  error_node: string;
  error_back_garden: string;
  journal_a11y_clear_search: string;
  journal_a11y_filters_active: string;
  journal_a11y_remove_date: string;
  journal_a11y_manage_shelf: string;
  journal_a11y_more_options: string;
  journal_reflection_vault: string;
  journal_a11y_photo: string;
  journal_a11y_remove_photo: string;
  journal_a11y_next_page: string;
  journal_a11y_turn_page: string;
  journal_a11y_bold: string;
  journal_a11y_italic: string;
  journal_a11y_heading: string;
  journal_a11y_bullet: string;
  journal_a11y_quote: string;
  journal_a11y_attach: string;
  journal_a11y_prev_page: string;
  journal_a11y_index: string;
  journal_a11y_page_next: string;
  journal_a11y_close_cal: string;
  journal_a11y_prev_month: string;
  journal_a11y_next_month: string;
  journal_a11y_has_entry: string;
  journal_a11y_close_sheet: string;
  journal_a11y_close_index: string;
  journal_a11y_close_modal: string;
  journal_a11y_enlarged: string;
  journal_a11y_close_enlarged: string;
  journal_a11y_close: string;
  app_error_partial: string;
  common_error_title: string;
  common_error_desc: string;
  root_error_clear_cache: string;
  root_error_clearing: string;
  music_a11y_player: string;
  music_a11y_prev: string;
  music_a11y_next: string;
  music_a11y_pause: string;
  music_a11y_play: string;
  music_a11y_list: string;
  music_a11y_close: string;
  music_a11y_pause_track: string;
  music_a11y_play_track: string;
  music_tag_rain: string;
  music_tag_piano: string;
  chat_a11y_reply_pages: string;
  chat_suggested_starters: string;
  chat_ony_typing: string;
  chat_a11y_dismiss: string;
  chat_a11y_keyboard: string;
  chat_a11y_speak: string;
  chat_a11y_stop_speech: string;
  chat_a11y_message_ony: string;
  chat_a11y_view_mode: string;
  chat_a11y_organize: string;
  voice_done_recording: string;
  phone_ph: string;
  logs_download_btn: string;
  logs_refresh_btn: string;
  logs_label_id: string;
  logs_label_user: string;
  logs_label_platform: string;
  menu_section_account: string;
  menu_account_sub: string;
  menu_password_sub: string;
  menu_connected_sub: string;
  menu_section_preferences: string;
  menu_appearance_sub: string;
  menu_sound_sub: string;
  menu_section_privacy: string;
  menu_applock_sub: string;
  menu_section_support: string;
  menu_feedback_sub: string;
  menu_report_sub: string;
  menu_section_about: string;
  menu_terms_sub: string;
  menu_privacy_sub: string;
  menu_section_data: string;
  menu_export_sub: string;
  menu_delete_sub: string;
  menu_logout_sub: string;
  menu_logout_title: string;
  menu_logout_desc: string;
  menu_logout_cancel: string;
  menu_logout_confirm: string;
  invite_paste_ph: string;
  invite_label_account: string;
  applock_screen_title: string;
}

export const translations: Record<AppLanguage, TranslationDictionary> = {
  English: {
    // Navigation
    nav_chat: "Chat",
    nav_memory: "Memory Vault",
    nav_community: "Community",
    nav_market: "Marketplace",
    nav_profile: "Profile",
    nav_chat_compact: "Chat",
    nav_memory_compact: "Vault",
    nav_community_compact: "Community",
    nav_market_compact: "Market",
    nav_profile_compact: "Profile",
    nav_chat_a11y: "Chat",
    nav_memory_a11y: "Memory Vault",
    nav_community_a11y: "Community",
    nav_market_a11y: "Marketplace",
    nav_profile_a11y: "Profile",

    // Common UI
    common_save: "Save",
    common_cancel: "Cancel",
    common_back: "Back",
    common_done: "Done",
    common_submit: "Submit",
    common_delete: "Delete",
    common_edit: "Edit",
    common_report: "Report",
    common_block: "Block",
    common_search: "Search...",
    common_loading: "Loading...",
    common_close: "Close",
    common_all: "All",
    common_refresh: "Refresh",
    common_copy: "Copy Link",
    common_copied: "Link copied to clipboard",
    common_share: "Share",

    // Header & Top actions
    header_language: "Language",
    header_notifications: "Notifications",

    // Chat Screen
    chat_title: "ONY Companion",
    chat_subtitle: "Gentle emotional support & reflection",
    chat_greeting_prefix: "Hello",
    chat_greeting_question: "How are you holding up today? I'm here to listen without judgment.",
    chat_input_placeholder: "Type a feeling or thought...",
    chat_send_button: "Send",
    chat_thinking: "ONY is reflecting...",
    chat_voice_start: "Tap mic to speak",
    chat_voice_stop: "Recording (Tap to send)",
    chat_voice_listening: "Listening to your voice...",
    chat_clear_chat: "Clear Chat",
    chat_suggestions_label: "Gentle prompts to begin:",
    chat_mood_prompt: "I feel overwhelmed with work today",
    chat_study_prompt: "Need a minute to calm exam anxiety",
    chat_calm_prompt: "Guide me through a quick breathing pause",
    chat_grounding_prompt: "Can you help me break down a stressful task?",

    // Mood & Check-ins
    mood_modal_title: "Daily Check-in",
    mood_modal_subtitle: "How is your heart feeling today?",
    mood_question: "Select the glow that best reflects your current space:",
    mood_great: "Great",
    mood_good: "Good",
    mood_okay: "Okay",
    mood_low: "Low",
    mood_difficult: "Difficult",
    mood_note_label: "Add a gentle note (optional)",
    mood_note_placeholder: "What contributed to how you feel right now?...",
    mood_save_btn: "Save Check-in",
    mood_saved_toast: "Today's mood check-in recorded gently",
    mood_today_badge: "Today's Mood Check-in",
    mood_trends_title: "Mood Reflections",
    mood_trends_subtitle: "Your weekly emotional journey",

    // Memory Vault
    memory_title: "Memory Vault",
    memory_subtitle: "Consented insights & safe reflections",
    memory_add_btn: "Add Memory",
    memory_empty_title: "Your vault is peaceful",
    memory_empty_desc: "Save personal boundaries, grounding anchors, or memorable moments you want ONY to remember.",
    memory_card_active: "Active memory",
    memory_card_inactive: "Paused",
    memory_add_title: "Store a Consented Memory",
    memory_input_label: "Memory reflection text",
    memory_reason_label: "Why this matters to you (optional)",
    memory_saved_toast: "Reflection saved securely in your Memory Vault",

    // Community
    community_title: "Community",
    community_subtitle: "Connected gently, across the world",
    community_create_post: "Create Post",
    community_my_node: "Your Anonymous Node",
    community_node_tab_short: "My Node",
    community_anonymous_member: "Anonymous Member",
    community_filter_all: "All",
    community_filter_thoughts: "Thoughts",
    community_filter_vent: "Safe Space",
    community_filter_encouragement: "Encouragement",
    community_like: "Support",
    community_comment: "Comment",
    community_reply: "Reply",
    community_send_support: "Send Supportive Messages",
    community_voice_greeting: "Voice Greeting",
    community_post_placeholder: "Share an honest reflection anonymously...",

    // Marketplace
    market_title: "Discover",
    market_subtitle: "Wellness & Partner Offers",
    market_claim_voucher: "View offer",
    market_voucher_validity: "Validity",
    market_save_offer: "Save offer",
    market_saved: "Saved",
    market_expired: "Expired",
    market_no_matches: "No offers match your search",
    market_clear_filters: "Clear filters",

    // Profile & Settings
    profile_title: "Profile",
    profile_subtitle: "Your ONY, your way",
    profile_settings_head: "Settings & Preferences",
    profile_menu_personalise: "Companion & Communication",
    profile_menu_personalise_sub: "Tone, companion, language & style",
    profile_menu_monthly: "Monthly Reflection",
    profile_menu_monthly_sub: "Review check-in insights and habits",
    profile_menu_trusted: "Trusted Contact",
    profile_menu_notifications: "Notifications",
    profile_menu_privacy: "Privacy & Memory",
    profile_menu_privacy_sub: "You're always in complete control",
    profile_menu_logs: "Activity & System Logs",
    profile_menu_logs_sub: "Cloud database audit trail & .log export",
    profile_menu_legal: "Legal & Safety",
    profile_menu_legal_sub: "Terms, privacy, and crisis standards",
    profile_menu_subscription: "Subscription",
    profile_menu_help: "Help & Helplines",
    profile_menu_help_sub: "Malaysian crisis resources & directories",
    profile_menu_about: "About ONY",
    profile_menu_logout: "Log out",

    // Personalise Screen
    personalise_title: "Personalise ONY",
    personalise_subtitle: "Shape how conversations feel",
    personalise_language: "App & Chat Language",
    personalise_companion: "ONY Companion",
    personalise_persona: "Tone & Voice",
    personalise_theme: "Color Theme",
    personalise_style: "Conversation Style",
    personalise_response_length: "Response Length",
    personalise_save_toast: "Personalization saved and synced to database",

    // Notifications & Quiet Hours
    notif_title: "Notifications",
    notif_subtitle: "All your activity & updates",
    notif_mark_all_read: "Mark all as read",
    notif_all_caught_up: "All caught up",
    notif_unread: "unread",
    notif_settings_title: "Notification Settings",
    notif_settings_subtitle: "Preferences & quiet hours",
    notif_quiet_hours: "🌙 Quiet Hours",
    notif_quiet_hours_desc: "Mute non-urgent notifications during sleep or focus time.",
    notif_bedtime: "Start (Bedtime)",
    notif_wakeup: "End (Wake up)",
    notif_emergency_override: "Emergency Override: Trusted contact alerts and crisis safety links always bypass quiet hours.",
    notif_categories_heading: "Choose What Updates You Receive",
    notif_save_btn: "Save Preferences",
    notif_saved_toast: "Notification preferences & quiet hours saved",

    // Safety & Crisis
    safety_title: "Immediate support",
    safety_subtitle: "Let's focus on your safety",
    safety_sorry_heading: "I'm really sorry you're going through this.",
    safety_lead: "You don't have to handle this alone. I want to help you connect with support that can respond right now.",
    safety_immediate_question: "Are you in immediate danger?",
    safety_immediate_desc: "This includes having a plan, access to means, or feeling you may act right now.",
    safety_yes_danger: "Yes, I need immediate help",
    safety_no_support: "No, but I need support",
    safety_call_999: "Call 999 (Emergency)",
    safety_emergency_services: "Malaysian Emergency Services",
    safety_healline_15555: "Talian HEAL 15555 (MOH Malaysia · 24/7 Free Helpline)",
    safety_befrienders: "Befrienders KL (03-7627 2929 · 24/7 Emotional Care)",
    safety_contact_trusted: "Contact someone I trust",
    safety_disclaimer: "ONY is an AI companion and does not replace human emergency services. If in immediate life-threatening crisis, call 999 or Talian HEAL 15555 immediately.",

    // Activity & System Logs
    logs_title: "Activity & System Logs",
    logs_subtitle: "Production database audit trail",
    logs_hero_desc: "Real-time audit log of security events, authentications, safety escalations, and system actions.",
    logs_export_log_btn: "Export .log File",
    logs_export_json_btn: "Export .json File",
    logs_diagnostic_btn: "+ Record Diagnostic Ping",
    logs_search_placeholder: "Search action, message, or user...",
    logs_total_events: "logged events",
    logs_database_instance: "Database Instance",

    // Extended screens
    report_title: "Monthly Mood Reflection",
    report_subtitle: "Your emotional patterns & self-care journey",
    trusted_title: "Trusted Contacts",
    trusted_subtitle: "Emergency circle & crisis escalations",
    privacy_title: "Privacy & Memory Control",
    privacy_subtitle: "Your data is entirely yours",
    about_title: "About ONY",
    about_subtitle: "Your private mental wellness companion",
    guidelines_title: "Community Guidelines",
    guidelines_subtitle: "Kind, private, supportive",
    sub_title: "Subscription Passes",
    sub_subtitle: "Fair pricing, student discounts & flexible passes",

    // Onboarding
    onboarding_welcome_eyebrow: "Welcome to",
    onboarding_welcome_title: "ONY",
    onboarding_welcome_lead: "A gentle place to pause, share, and feel a little less alone.",
    onboarding_meet_eyebrow: "Meet ONY",
    onboarding_meet_title: "Your low-pressure companion",
    onboarding_meet_lead: "ONY is a gentle first layer for everyday emotional support—always at your pace.",
    onboarding_companion_eyebrow: "Make ONY yours",
    onboarding_companion_title: "Choose your ONY companion",
    onboarding_companion_lead: "Choose a companion appearance that feels right. Your companion is always called ONY.",
    onboarding_theme_eyebrow: "Your calming space",
    onboarding_theme_title: "Choose a space that feels comfortable for you",
    onboarding_theme_lead: "Pick a visual theme. Your choice applies throughout the app and can be changed later.",
    onboarding_sound_eyebrow: "Optional ambience",
    onboarding_sound_title: "Add a calming sound",
    onboarding_sound_lead: "Listen to soothing ambience. You can pause or change it anytime.",
    onboarding_sound_continue_without: "Continue without sound",
    onboarding_personalise_eyebrow: "Personalise ONY",
    onboarding_personalise_title: "What would feel helpful?",
    onboarding_personalise_lead: "Choose how ONY communicates, a language, and any topics on your mind.",
    onboarding_boundaries_eyebrow: "Clear boundaries",
    onboarding_boundaries_title: "Support, not treatment",
    onboarding_boundaries_lead: "ONY offers AI-based emotional support and self-help resources. It is not a psychologist, therapist, diagnostic tool, or emergency service.",
    onboarding_boundaries_tag1: "Not therapy",
    onboarding_boundaries_tag2: "No diagnosis",
    onboarding_boundaries_tag3: "Not emergency care",
    onboarding_boundaries_ack: "I understand ONY’s role and limitations.",
    onboarding_privacy_eyebrow: "Your privacy",
    onboarding_privacy_title: "What should ONY remember?",
    onboarding_privacy_lead: "You are always in control. Review, pause, or delete memories anytime.",
    onboarding_privacy_allow_title: "Allow relevant memories",
    onboarding_privacy_allow_desc: "ONY may save helpful context you share.",
    onboarding_privacy_control_title: "Let me control memories",
    onboarding_privacy_control_desc: "Ask before anything is saved.",
    onboarding_complete_eyebrow: "You’re all set",
    onboarding_complete_title: "Enter ONY",
    onboarding_complete_lead: "Experience compassionate companion conversations, daily mood check-ins, and practical wellbeing resources.",
    onboarding_btn_continue: "Continue",
    onboarding_btn_enter: "Enter ONY",

    // Profile Language Selector
    profile_lang_selector_title: "App Language",
    profile_lang_selector_desc: "Select your preferred language across the entire application",
    profile_lang_current: "Current Language",

    // Extra Chat & Voice
    chat_safety_protocols: "Safety protocols",
    chat_resources: "Toolkit",
    chat_chats_btn: "Chats",
    chat_voice_on: "Voice on",
    chat_voice_off: "Voice off",
    chat_mood_reminder: "You haven’t checked in your mood yet today.",
    chat_mood_checkin_btn: "Check in",
    chat_memory_active_badge: "Memory is on · You’re in control",
    chat_memory_paused_badge: "Memory sharing paused · You’re in control",
    chat_view_btn: "View",
    chat_ai_notice: "AI can be inaccurate · Not diagnosis or treatment",
    chat_limit_title: "Free message allowance reached",
    chat_limit_desc: "You’ve reached the free message limit. Please choose a plan or activate your free trial to continue chatting with ONY.",
    chat_limit_unlock_btn: "View Subscription Plans & Unlock",
    chat_mode_voice: "Voice",
    chat_mode_text: "Text",
    chat_voice_tap_mic: "Tap mic to speak",
    chat_voice_listening_speak: "Listening… speak into your mic",
    chat_voice_ready_send: "Listening… tap send when ready",
    chat_voice_sent: "Message sent",
    chat_voice_processing: "Processing voice",
    chat_voice_sub_idle: "ONY listens and transcribes in real time",
    chat_voice_sub_listening: "Speak at your own pace",
    chat_voice_send_btn: "Send to ONY",

    // Extra Community
    community_zoom_in: "Zoom in",
    community_zoom_out: "Zoom out",
    community_back_world: "Back to world",
    community_tab_globe: "Globe",
    community_tab_posts: "Posts",
    community_tab_mine: "My posts",
    community_tab_saved: "Saved",
    community_empty_mine: "You haven't posted anything yet. Share something with the community.",
    community_empty_saved: "No saved posts yet. Tap the ⚑ save icon on any post to keep it here.",
    community_edit_post_title: "Edit post",
    community_edit_post_body: "Update your post — everyone will see the latest version.",
    community_edit_save: "Save changes",
    community_edit_cancel: "Cancel",
    community_edit_toast: "Post updated",
    community_discoverable_eyebrow: "Discoverable people · Anonymous",
    community_you_node: "You",
    community_your_light: "Your light on the globe",
    community_view_support_sent: "View Support Sent to Me",

    // Extra Marketplace & Voucher
    market_nearby_eyebrow: "Wellness, Nearby",
    market_hero_title: "Make a little room for you.",
    market_hero_desc: "Partner privileges, calming spaces, and local care directory.",
    market_search_placeholder: "Search providers or offers",
    market_wellness_vouchers: "Wellness Vouchers",
    market_view_all: "View all",
    market_prof_banner_title: "Find professional support nearby",
    market_prof_banner_desc: "Registered clinics, MENTARI centres, and licensed counsellors",
    voucher_details_title: "Voucher Details",
    voucher_partner_offer: "Wellness Partner Offer",
    voucher_terms_title: "Terms & conditions",
    voucher_redeem_btn: "Save Offer Reference",
    voucher_ready_title: "Offer Saved!",
    voucher_ready_subtitle: "Partner Redemption Reference",
    voucher_ready_eyebrow: "Your saved partner reference code",
    voucher_done_btn: "Done",

    // Language Preferences Screen
    profile_menu_language: "Language Preferences",
    profile_menu_language_sub: "Choose your preferred app language",
    language_screen_title: "Language Preferences",
    language_screen_subtitle: "App interface & companion language",
    language_screen_desc: "Select your preferred language",
    language_sync_notice: "Your language preference is saved to your cloud profile and restored whenever you open the app.",
    language_en_note: "Full app interface and conversational companion in English",
    language_bm_note: "Antara muka penuh dan perbualan dalam Bahasa Melayu",
    language_zh_note: "完整的简体中文应用界面与中文陪伴对话",

    // Auth Flow
    auth_welcome_eyebrow: "Welcome to ONY",
    auth_welcome_title: "A gentle space that starts with you.",
    auth_welcome_lead: "Private reflection, supportive conversation, and practical resources—at your pace.",
    auth_create_account: "Create account",
    auth_login: "Log in",
    auth_continue_guest: "Continue as guest (local only)",
    auth_guest_hint: "Sign in to safely persist your reflections, check-ins, and personal settings.",
    auth_login_title: "Log in to ONY",
    auth_login_lead: "Your private space is protected with secure encryption.",
    auth_register_title: "Create an ONY account",
    auth_register_lead: "Start your journey with private reflections and secure cloud backup.",
    auth_forgot_title: "Reset your password",
    auth_forgot_lead: "We will send a secure password reset link to your email.",
    auth_email_label: "Email address",
    auth_password_label: "Password",
    auth_confirm_password_label: "Confirm password",
    auth_email_placeholder: "you@example.com",
    auth_password_placeholder: "At least 6 characters",
    auth_phone_placeholder: "e.g. +60 12-345 6789",
    auth_confirm_password_placeholder: "Repeat your password",
    auth_continue_google: "Continue with Google",
    auth_name_placeholder: "e.g. Nadia",
    auth_bio_placeholder: "A few gentle words about yourself, things that keep you grounded, or your current focus.",
    auth_error_google_cancelled: "Google sign-in was cancelled. You can try again anytime.",
    auth_error_network: "Network error. Please check your connection.",
    auth_phone_label: "Phone number (saved for emergency contact)",
    auth_forgot_password_btn: "Forgot password?",
    auth_send_reset_btn: "Send reset link",
    auth_sending_reset: "Sending reset link...",
    auth_name_stage_title: "What should ONY call you?",
    auth_name_stage_lead: "Use a preferred display name and confirm your phone number for emergency support.",
    auth_name_label: "Display name",
    auth_consent_title: "Understand ONY's role.",
    auth_consent_lead: "ONY is an AI-based emotional-support and reflection companion. It is not a psychologist, therapist, diagnostic tool, or emergency medical service.",
    auth_consent_agree: "I have read and accept the Terms of Service and Privacy Policy, and understand ONY's role and safety boundaries.",
    auth_create_space_btn: "Accept and create space",
    auth_creating_space: "Creating space...",
    auth_disclaimer_btn: "Disclaimer & Boundaries",
    auth_terms_btn: "Terms of Service",
    auth_privacy_btn: "Privacy Policy",
    auth_crisis_btn: "Crisis Resources",
    auth_secure_badge: "Private & Encrypted",

    // Personalise Options
    personalise_style_reflective: "Reflective",
    personalise_style_practical: "Practical",
    personalise_style_mix: "A mix",
    personalise_len_short: "Short",
    personalise_len_balanced: "Balanced",
    personalise_len_detailed: "Detailed",
    personalise_memories_toggle: "Relevant memories",
    personalise_memories_desc: "Let ONY use active Vault memories.",

    // Common UI extra
    common_retry: "Retry",
    common_dismiss: "Dismiss",
    common_undo: "Undo",
    common_you: "You",
    common_edited: "edited",
    common_optional: "Optional",
    common_play: "Play",
    common_pause: "Pause",
    common_active: "Active",
    common_syncing: "Syncing…",

    // Chat action chips & Voice extra
    chat_action_get_help: "Get help now",
    chat_action_find_support: "Find professional support",
    chat_action_contact_trusted: "Contact trusted person",
    chat_action_view_resources: "Open Toolkit",
    chat_action_remember_this: "Remember this",
    chat_action_saved_vault: "Saved to your Memory Vault.",
    chat_action_try_calming: "Try something calming",
    chat_action_breathing: "Breathing activity",
    chat_action_calming_music: "Calming music",
    chat_action_study_plan: "Study plan",
    chat_action_take_break: "Take a break",
    chat_action_talk_about_it: "Talk about it",
    chat_action_find_jobs: "Find job opportunities",
    chat_action_job_prefs: "Set job preferences",
    chat_action_tell_more: "Tell me more",
    chat_action_help_reflect: "Help me reflect",
    chat_voice_quick_prompts: "Quick voice prompts to speak with ONY:",
    chat_voice_prompt_overwhelmed: "I'm feeling overwhelmed today",
    chat_voice_prompt_breathing: "Help me relax with a breathing exercise",
    chat_voice_prompt_talk: "I want to talk about how I feel",
    chat_voice_try_mic_again: "Try Mic Again",
    chat_voice_session_privacy: "Voice stays in this session",
    chat_voice_listen: "Listen to ONY",
    chat_voice_stop_speaking: "Stop speaking",

    // Mood & Check-ins extra
    mood_saved_today_title: "Check-in saved for today",
    mood_saved_today_desc: "Your mood is saved in the database for today. Come back tomorrow for your next daily check-in.",
    mood_view_history: "View mood history",
    mood_back_chat: "Back to chat",
    mood_right_now: "Right now",
    mood_scale_hint: "Choose the closest fit. Your check-in is saved once per day to your private database history.",
    mood_select_prompt: "Select a mood to continue.",
    mood_review_previous: "Review previous check-ins",
    mood_complete_banner: "Today’s check-in complete",
    mood_most_recent: "Most recent",
    mood_today_label: "Today",
    mood_empty_title: "No mood check-ins yet",
    mood_empty_desc: "Your daily mood check-ins will appear here after you record one.",
    mood_daily_checkins: "Daily check-ins",
    mood_days_saved: "days saved",
    mood_day_saved: "day saved",
    mood_recent_pattern: "Recent pattern",
    mood_pattern_disclaimer: "A simple view of your daily entries, not a clinical interpretation.",
    mood_need_three: "At least three daily check-ins are needed before ONY shows a simple trend.",
    mood_firestore_disclaimer: "Each mood check-in is saved per day. Use the switch beside an entry to include or exclude it from monthly reports.",

    // Memory Vault extra
    memory_search_placeholder: "Search memories",
    memory_vault_control: "You’re in control",
    memory_vault_heading: "What ONY remembers",
    memory_vault_desc: "Pause, edit, or remove anything. Changes affect future conversations.",
    memory_saved_section: "Saved memories",
    memory_clear_all: "Clear all",
    memory_cleared_toast: "All memories cleared",
    memory_deleted_toast: "Memory deleted",
    memory_updated_toast: "Memory updated",
    memory_added_toast: "Memory added to your Vault",
    memory_why_remembers: "ONY remembers this because…",
    memory_privacy_controls: "Memory privacy controls",
    memory_ask_before_saving: "Ask before saving",
    memory_ask_saving_desc: "When enabled, ONY will never save memories automatically without your explicit confirmation.",
    memory_ephemeral_notice: "Pure Ephemeral Mode: When disabled, ONY will not reference any saved memories during conversations.",
    memory_pause_all: "Pause All Memories",
    memory_resume_all: "Resume All Memories",
    memory_paused_all_toast: "All memories paused in conversations",
    memory_resumed_all_toast: "All memories resumed in conversations",
    memory_export_btn: "Export Vault Archive (.json)",
    memory_export_toast: "Memory Vault exported to file",
    memory_clear_confirm_title: "Clear all saved memories?",
    memory_clear_confirm_desc: "This will permanently remove all your saved reflections and preferences from both your vault and cloud storage.",
    memory_ask_saving_on_badge: "Manual Consent Required",
    memory_ask_saving_off_badge: "Auto-Assistance Allowed",
    memory_edit_title: "Edit memory",
    memory_add_sub: "Only save what feels helpful",
    memory_hero_title: "You decide what stays.",
    memory_hero_desc: "ONY can only use this memory while the switch below is on.",
    memory_kind_text: "Text Memory",
    memory_kind_image: "Image Memory",
    memory_what_should_remember: "What should ONY remember?",
    memory_caption_label: "Caption (optional)",
    memory_text_placeholder: "For example: I feel calmer when I listen to music.",
    memory_image_placeholder: "A quiet walk that made me feel grounded.",
    memory_category_label: "Category",
    memory_allow_use: "Allow ONY to use this",
    memory_allow_use_sub: "Applies to future companion conversations.",
    memory_save_btn: "Save memory",
    memory_select_image: "Select an image",
    memory_select_image_sub: "Attach a calming photo from your gallery",
    memory_change_image: "Tap to change image",

    // Community extra
    community_globe_pan_hint: "Drag to pan · Tap \"You\" to view support messages sent to your node",
    community_nodes_count: "discoverable nodes",
    community_someone_here: "Someone is here",
    community_mood_higher: "Higher mood",
    community_mood_okay: "Okay",
    community_mood_lower: "Lower mood",
    community_mood_none: "No check-in",
    community_guidelines_btn: "Guidelines",
    community_appear_globe: "Appear on the globe",
    community_appear_globe_desc: "When off, your anonymous light is hidden from the globe.",
    community_receive_support: "Receive supportive messages",
    community_receive_support_desc: "When on, other community members can send anonymous encouragement to your node.",
    community_regional_discovery: "Broad Regional Discovery",
    community_regional_desc: "ONY protects your privacy. We only use broad state or district regions, never precise GPS addresses.",
    community_enable_area: "Enable Regional Area",
    community_manual_area: "Enter Area Manually",
    community_set_area: "Set Area",
    community_area_placeholder: "e.g. Petaling Jaya, Penang, Johor Bahru",
    community_safety_note: "All members and message delivery are anonymous. Nodes never reveal real-world addresses.",
    community_posts_heading: "Shared gently, together.",
    community_back_globe: "Back to globe",
    community_search_posts: "Search posts or topics",
    community_post_live: "Your post is live",
    community_post_live_desc: "Thanks for sharing with care. It’s now visible in the community feed.",
    community_return_feed: "Return to community",
    community_create_post_title: "Create a post",
    community_create_post_sub: "Share kindly, at your pace",
    community_post_as: "Post as",
    community_my_profile: "My ONY profile",
    community_format: "Format",
    community_text: "Text",
    community_image: "Image",
    community_voice: "Voice",
    community_title_label: "Title",
    community_title_placeholder: "What would you like to share?",
    community_body_label: "Your post",
    community_body_placeholder: "Write what’s on your mind...",
    community_record_voice: "Record voice message",
    community_record_hint: "Speak into your microphone gently",
    community_voice_ready: "Voice note ready",
    community_re_record: "Re-record",
    community_quick_audio: "Quick Audio Note",
    community_mod_notice: "Community guidelines and moderation apply. Profanity or unkind content is automatically blocked.",
    community_post_detail_title: "Community post",
    community_private_identity: "Identity kept private",
    community_profile_identity: "ONY community profile",
    community_calm_image: "Shared calming image",
    community_comments_title: "Comments",
    community_no_comments: "No comments yet. Share a supportive note below.",
    community_edit_comment_placeholder: "Edit your comment…",
    community_edit_reply_placeholder: "Edit your reply…",
    community_reply_to: "Reply to",
    community_comment_as: "Comment as",
    community_support_sent_to_you: "Support Sent to You",
    community_my_node_desc: "Only messages sent by other community members to your node appear here.",
    community_current_glow: "Your Current Mood Glow",
    community_support_received: "Support Received from Others",
    community_locate_globe: "Locate My Node on Globe",
    community_msg_count: "message",

    // Subscription extra
    sub_free_tier: "Free Tier",
    sub_current_plan: "Current Plan",
    sub_free_price: "Free",
    sub_rm0: "RM0",
    sub_free_feat1: "Unlimited daily mood check-ins",
    sub_free_feat2: "Core ONY conversational support",
    sub_free_feat3: "Memory Vault self-reflections",
    sub_free_feat4: "Essential crisis & helpline resources",
    sub_free_feat5: "Full community access",
    sub_allowance_reached: "Daily conversation allowance reached. Upgrade to Premium or continue tomorrow. Safety resources remain 100% free.",
    sub_continue_free: "Continue with Free",
    sub_payg_heading: "Pay As You Go",
    sub_payg_active: "Premium Active",
    sub_payg_title: "ONY 3-Day Pass",
    sub_payg_price: "RM5 / 3 days",
    sub_payg_desc: "Flexible Premium access whenever you need deeper support.",
    sub_payg_feat1: "Instant Premium access for 3 days",
    sub_payg_feat2: "Enhanced AI personalization & depth",
    sub_payg_feat3: "Unlimited conversational continuity",
    sub_payg_feat4: "Advanced weekly mood insights",
    sub_monthly_heading: "Monthly Plan",
    sub_monthly_active: "Active Subscription",
    sub_monthly_title: "ONY Premium",
    sub_monthly_price: "RM19.90 / month",
    sub_monthly_desc: "Continuous Premium companionship with full features unlocked.",
    sub_trial_hero_title: "Choose what fits you best.",
    sub_trial_hero_desc: "The Free tier is always available. Upgrade whenever you want deeper continuity and insights.",
    sub_start_trial: "Start 3-Day Free Trial",
    sub_trial_title: "3-Day Free Trial",

    // Privacy & Account extra
    privacy_hero_title: "Your data, your control.",
    privacy_hero_desc: "Reflections, consented memories, and check-ins are securely encrypted and can be reviewed or removed anytime.",
    privacy_what_used_title: "What may be used",
    privacy_what_used_desc: "Your selected persona, language, active consented memories, and bounded recent conversation context are sent securely with your message.",
    privacy_ai_title: "AI provider",
    privacy_ai_desc: "Conversational replies are processed via private, server-side Gemini API endpoints without exposing your credentials or personal identification.",
    privacy_less_id_title: "Share less identifying data",
    privacy_less_id_desc: "Avoid unnecessary names, addresses, IDs, financial details, or private information about other people.",
    privacy_review_memories: "Review saved memories",
    privacy_view_logs: "View Database Activity & System Logs (.log)",
    privacy_export_archive: "Export my data archive",
    privacy_clear_memories: "Clear saved memories",
    privacy_delete_account: "Delete account and all data",
    privacy_confirm_delete_title: "Permanently delete account?",
    privacy_confirm_delete_desc: "This will permanently purge your user profile, mood history, saved memories, and chat records from our secure servers.",
    privacy_confirm_btn: "Confirm delete my account",

    // About & Legal extra
    about_hero_title: "A softer first step.",
    about_hero_desc: "ONY is a compassionate, low-pressure first layer for everyday emotional support, created with Malaysian young adults in mind.",
    about_not_therapy: "Not therapy",
    about_not_diagnosis: "Not diagnosis",
    about_not_emergency: "Not emergency care",
    about_built_care_title: "Built with Care in Malaysia",
    about_built_care_desc: "ONY is engineered to provide compassionate, culturally-aware companionship, privacy-first community connection, and swift escalation to professional care when you need it most.",
    legal_hero_title: "Clear information, always accessible.",
    legal_hero_desc: "Read our commitment to your privacy, ethical artificial intelligence, and safety boundaries.",

    // Trusted Contacts extra
    trusted_phone_section: "Your Account & Emergency Phone",
    trusted_saved_phone: "Saved emergency number",
    trusted_not_set: "Not set yet",
    trusted_edit_phone: "Edit Phone",
    trusted_add_phone: "Add Phone",
    trusted_invite_link_title: "Invite a Friend via Link",
    trusted_invite_link_desc: "Share this link with a friend. When your friend clicks the link, they can request to become your emergency contact, and you can accept or reject their request right here.",
    trusted_share_link_btn: "Share Invite Link",
    trusted_paste_link_toggle: "Have a friend’s invite link? Paste it here",
    trusted_requests_section: "Requests for Your Approval",
    trusted_no_pending: "No pending requests waiting for your approval right now.",
    trusted_accept_contact: "Accept as My Emergency Contact",
    trusted_reject_contact: "Reject",
    trusted_people_supported: "People You Support as an Emergency Contact",
    trusted_invite_directly: "Or Invite Directly by Email / Name",
    trusted_waiting_recipient: "Request Pending · Waiting for Recipient",
    trusted_call_btn: "Call Contact",
    trusted_send_msg_btn: "Send Message",
    trusted_remove_btn: "Remove trusted contact",
    trusted_invite_another: "Invite Another Contact",

    geo_detect_btn: "Detect My Location",
    geo_detecting: "Detecting location...",
    geo_located_success: "Location detected successfully",
    geo_permission_denied: "Location access was denied or unavailable. Please enable browser permissions.",
    geo_retry: "Retry Detection",
    geo_clear: "Clear Location",
    geo_approx_badge: "Broad Region",
    geo_accuracy_notice: "Broad regional area used for privacy. Exact address is never shared.",
    geo_denied_heading: "Location Access Denied or Disabled",
    geo_denied_help_desc: "You can easily search or select your city, town, or area in Malaysia to view accurate distances and nearby mental health facilities.",
    geo_search_area_placeholder: "Search city, town, or area (e.g. Petaling Jaya, Penang, Johor Bahru...)",
    geo_popular_areas: "Popular areas in Malaysia:",
    geo_how_to_enable: "How to enable location in your browser",
    geo_how_to_enable_steps: "Tap the lock 🔒 or settings icon in your browser address bar > Set Location to 'Allow' > Tap 'Retry Detection'.",
    geo_manual_active_badge: "Manual Area Selected",
    geo_change_area: "Change Area",
    geo_no_areas_found: "No matching area found. Try searching for a major city or state.",
    professional_nearest_tab: "Nearest to Me",
    professional_directions_btn: "Get Directions",
    professional_call_btn: "Call Now",
    professional_details_btn: "Full Details",
    professional_nationwide_badge: "Nationwide (24/7)",
    professional_emergency_tag: "24/7 Emergency",
    professional_walkin_tag: "Walk-in Welcome",
    professional_filter_state: "Filter by State / Region",
    professional_all_states: "All Malaysia",
    professional_search_prompt: "Search clinic name, hospital, area, or service...",
    professional_closest_first: "Sorted by real GPS proximity to your current location",
    community_translate_btn: "Translate",
    community_translating: "Translating…",
    community_show_original: "Show Original",
    community_show_translation: "Show Translation",
    community_translated_badge: "Translated",
    community_fetch_transcript: "View Transcript",
    community_hide_transcript: "Hide Transcript",
    community_transcribing: "Fetching voice text…",
    community_voice_transcript: "Voice Transcript",
    community_translate_transcript: "Translate Voice Text",
    profile_edit_title: "Edit Profile",
    profile_edit_sub: "Customize your personal identity & appearance",
    a11y_go_back: "Go back",
    a11y_save_profile: "Save profile changes",
    saving: "Saving...",
    alt_avatar_preview: "Avatar Preview",
    profile_upload_photo: "Upload Photo",
    profile_choose_preset: "Choose Preset",
    profile_name_placeholder: "e.g. Nadia",
    profile_pronoun_placeholder: "e.g. Lex",
    profile_name_helper: "What ONY calls you during warm reflections.",
    profile_bio_placeholder: "A few gentle words about yourself, things that keep you grounded, or your current focus...",
    profile_age_under18: "Under 18",
    profile_age_not_say: "Prefer not to say",
    profile_pronoun_she: "she / her",
    profile_pronoun_he: "he / him",
    profile_pronoun_they: "they / them",
    profile_pronoun_custom: "Custom...",
    profile_pronoun_input: "Enter your pronouns (e.g. ze/zir)",
    profile_email_row: "Registered Account Email",
    companion_preset_title: "Choose Companion Preset",
    companion_preset_sub: "Select a friendly emblem for your profile",
    profile_discard_changes: "Discard changes?",
    appearance_sub: "Theme mode, color palette & reading text size",
    section_theme_mode: "THEME MODE",
    theme_mode_daylight: "Crisp & warm daylight",
    theme_mode_contrast: "Calm & soothing contrast",
    section_chat_mode: "CHAT DISPLAY MODE",
    chat_mode_companion: "Companion View",
    chat_mode_companion_sub: "Centered plushie & speech bubble",
    chat_mode_classic: "Classic Chat",
    chat_mode_classic_sub: "Full scrolling message thread",
    section_palette: "CALMING COLOR PALETTE",
    section_text_size: "TEXT SIZE & ACCESSIBILITY",
    appearance_text_scale: "Text scale factor",
    a11y_text_slider: "Text size scale slider",
    appearance_preview_name: "ONY Companion",
    appearance_preview_time: "Just now",
    notifications_title: "Notification Settings",
    notifications_sub: "Daily check-ins, quiet hours, and alerts",
    section_daily_checkin: "DAILY WELLNESS CHECK-IN",
    notif_daily_label: "Daily Reminder",
    notif_reminder_time: "Reminder Time",
    section_quiet_hours: "QUIET HOURS & SLEEP",
    notif_quiet_label: "Quiet Hours",
    notif_sleep_from: "Sleep Time (From)",
    notif_wake_until: "Wake Time (Until)",
    notif_quiet_bypass_note: "Emergency trusted contact alerts always bypass quiet hours for safety.",
    section_notif_categories: "NOTIFICATION CATEGORIES",
    notif_cat_reminders: "Reminders & Reflections",
    notif_cat_community: "Community Interaction",
    notif_cat_market: "Marketplace & Wellness Perks",
    notif_cat_system: "System & Security",
    applock_enabled_toast: "App Lock enabled and secured with PIN hash!",
    applock_disabled_toast: "App Lock disabled",
    applock_title: "App Lock & Security",
    applock_sub: "Protect your private diary and companion chats",
    section_security: "SECURITY PROTECTION",
    applock_enable_label: "Enable App Lock",
    section_passcode: "PASSCODE PIN",
    applock_hashed_hint: "•••• (Cryptographically hashed)",
    applock_enter_pin: "Enter 4-Digit PIN",
    applock_confirm_pin: "Confirm 4-Digit PIN",
    section_biometric: "BIOMETRIC UNLOCK",
    biometric_label: "Biometric Authentication",
    section_lock_timeout: "LOCK TIMEOUT DELAY",
    sound_title: "Sound & Haptics",
    sound_sub: "Audio cues, tactile feedback, and voice volume",
    section_sound_haptics: "TACTILE & AUDIO FEEDBACK",
    sound_effects_label: "Sound Effects",
    signin_title: "Sign-in methods linked to your ONY account",
    section_signin_methods: "ACTIVE SIGN-IN METHODS",
    signin_email_pw: "Email & Password",
    signin_not_set: "Not set",
    signin_google: "Google Account",
    signin_google_active: "Sign in with Google active",
    signin_google_not_connected: "Not connected",
    signin_updating: "Updating...",
    signin_connecting: "Connecting...",
    delete_title: "Delete Account",
    delete_sub: "Irreversible and permanent removal",
    delete_warning: "Warning: This action cannot be undone",
    delete_item_journal: "All personal journal entries, photos, and private diary reflections",
    delete_item_mood: "All daily mood logs and weekly emotional trend reports",
    delete_item_memory: "All saved chatbot conversational memories and AI context vaults",
    delete_item_community: "All community light messages, anonymous posts, and hugs",
    delete_item_vouchers: "All claimed wellness vouchers and partner digital passes",
    delete_erasing: "Erasing Data...",
    delete_cta: "Permanently Delete My Account",
    delete_final_title: "Final Confirmation",
    delete_password_label: "Confirm Password (if required)",
    delete_password_placeholder: "Enter your password",
    delete_erasing2: "Erasing...",
    delete_confirm_cta: "Yes, Delete Everything",
    export_title: "Export My Data",
    export_sub: "Download your complete wellness history",
    export_cta: "Download Personal Wellness Archive",
    export_item_profile: "Profile metadata, settings & preferences",
    export_item_mood: "Daily mood check-ins & AI companion conversations",
    export_item_journal: "Digital journal shelves, books, entries & photo links",
    export_item_vouchers: "Voucher claims, toolkit completions & community posts",
    export_done: "✓ Archive downloaded to your device!",
    feedback_general: "General Experience",
    feedback_bug: "Bug or Glitch",
    feedback_send: "Send Feedback",
    feedback_report: "Report a Problem",
    feedback_ideas: "Share ideas or reflections",
    feedback_let_know: "Let us know if something isn't working or could feel better.",
    feedback_screenshot: "Optional Screenshot",
    feedback_alt_screenshot: "Attached screenshot",
    feedback_attach: "Attach Screenshot",
    feedback_submit: "Submit Feedback",
    feedback_submit_report: "Submit Report",
    legal_terms_title: "Terms of Service",
    legal_terms_sub: "Usage agreement and platform guidelines",
    legal_privacy_title: "Privacy Policy",
    legal_privacy_sub: "Malaysian PDPA & user data security",
    settings_default_name: "ONY Member",
    settings_header_default_sub: "Edit profile & personal preferences",
    settings_header_edit: "Edit",
    a11y_profile_tap_edit: "Profile: {name}. Tap to edit profile.",
    profile_initials_btn: "Initials",
    profile_label_username: "Display Username",
    profile_err_username_required: "Username is required",
    profile_err_username_min: "Username must be at least 2 characters",
    profile_err_username_max: "Username must be at most 30 characters",
    profile_username_hint: "Visible on your community light posts, journal signature, and companion greetings (2-30 chars).",
    profile_label_pref_name: "Preferred Name / Nickname (Optional)",
    profile_label_bio: "Bio & Personal Note",
    profile_label_age: "Age Range (Optional)",
    profile_label_pronouns: "Pronouns (Optional)",
    profile_age_18_24: "18 - 24 years",
    profile_age_25_34: "25 - 34 years",
    profile_age_35_44: "35 - 44 years",
    profile_age_45: "45+ years",
    profile_keep_editing: "Keep Editing",
    profile_discard_btn: "Discard Changes",
    profile_discard_desc: "You have unsaved changes in your profile. Leaving now will lose any edits you made.",
    profile_toast_image_only: "Please select an image file (PNG, JPG, WebP)",
    profile_toast_photo_selected: "Photo selected. Tap Save to upload.",
    profile_toast_signin: "Please sign in to save your profile.",
    profile_toast_saved: "Profile updated successfully!",
    profile_toast_save_failed: "Could not save profile changes. Please try again.",
    appearance_title: "Appearance",
    theme_mode_light: "Light",
    theme_mode_dark: "Dark",
    theme_mode_system: "System",
    theme_mode_matches_device: "Matches your device ({mode})",
    appearance_chat_intro: "Choose how ONY appears while chatting. You can switch anytime without losing your conversation.",
    appearance_palette_note: "Each palette features hand-tuned light and dark variants designed for comfort and accessibility.",
    appearance_scale_small: "Small (85%)",
    appearance_scale_default: "Default (100%)",
    appearance_scale_large: "Large (115%)",
    appearance_scale_xl: "XL (130%)",
    appearance_scale_name_small: "Small",
    appearance_scale_name_default: "Default",
    appearance_scale_name_large: "Large",
    appearance_scale_name_extra_large: "Extra Large",
    appearance_tick_85: "85% (Small)",
    appearance_tick_100: "100% (Default)",
    appearance_tick_115: "115% (Large)",
    appearance_tick_150: "150% (Max)",
    appearance_live_preview: "LIVE READING PREVIEW",
    appearance_preview_text: "Hello! I am here with you. Take a gentle breath—we can slow down and reflect at your own pace.",
    appearance_preview_mood: "Mood: Calm & Grounded",
    appearance_toast_mode: "Switched to {mode} mode",
    appearance_toast_companion_mode: "Chat view set to Companion mode",
    appearance_toast_classic_mode: "Chat view set to Classic chat mode",
    appearance_toast_theme: "Theme set to {name}",
    appearance_toast_text_size: "Text size set to {scale}",
    notif_daily_desc: "Receive a gentle prompt to record your daily feelings",
    notif_status_on_reminders: "On · reminders scheduled",
    notif_status_off: "Off · disabled",
    notif_quiet_desc: "Mute non-urgent sound notifications during rest",
    notif_status_on_quiet: "On · quiet hours active",
    notif_status_off_standard: "Off · standard alerts",
    notif_cat_reminders_desc: "Mindful check-ins, diary prompts, and breathing breaks",
    notif_cat_community_desc: "When others hug or comment on your anonymous posts",
    notif_cat_market_desc: "New student discounts and wellness partner vouchers",
    notif_cat_system_desc: "Account safety, new versions, and trusted requests",
    notif_status_on_active: "On · notifications active",
    notif_status_off_muted: "Off · muted",
    applock_err_pin_digits: "PIN must be exactly 4 digits",
    applock_err_pin_mismatch: "PINs do not match",
    applock_pin_active: "4-Digit Passcode Active (SHA-256 Secured)",
    applock_change_pin: "Change PIN",
    applock_enable_desc: "Require passcode or biometric verification to unlock ONY",
    applock_status_on: "On · passcode protection active",
    applock_status_off: "Off · unlocked",
    biometric_desc: "Unlock with Face ID, Touch ID, or fingerprint",
    biometric_status_on: "On · biometric unlock enabled",
    biometric_status_off: "Off · passcode only",
    applock_timeout_immediately: "Immediately",
    applock_timeout_immediately_desc: "Lock whenever switching apps",
    applock_timeout_1min: "After 1 minute",
    applock_timeout_1min_desc: "Brief grace period",
    applock_timeout_5min: "After 5 minutes",
    applock_timeout_5min_desc: "Extended grace period",
    sound_saved_toast: "Sound & haptic preferences saved",
    sound_haptic_toast: "Haptic vibration pulse triggered!",
    sound_haptic_unsupported: "Haptics not supported by this browser / hardware",
    sound_haptic_label: "Haptic Vibration",
    sound_haptic_desc: "Gentle tactile vibration when tapping key buttons",
    sound_haptic_status_on: "On · vibration enabled",
    sound_haptic_status_off: "Off · disabled",
    sound_effects_desc: "Calming chime when completing check-ins or saving journal notes",
    sound_status_on: "On · sound enabled",
    sound_status_off: "Off · muted",
    sound_test_vibration: "Test Vibration",
    sound_test_vibration_desc: "Verify device haptic motor",
    sound_vibrate_now: "Vibrate Now",
    section_voice_volume: "ONY VOICE OUTPUT VOLUME",
    sound_volume_label: "Voice Volume Level",
    a11y_volume_slider: "ONY speech volume slider",
    sound_volume_hint: "Controls the read-aloud playback volume for ONY responses and audio reflections.",
    section_ambient: "CALMING AMBIENT MUSIC",
    sound_ambient_title: "Ambient Soundscapes Player",
    sound_ambient_sub: "Listen to rain, gentle stream, lo-fi café, or Tibetan singing bowls",
    password_change_title: "Change Password",
    password_change_sub: "Update your account access credentials",
    password_err_google: "Your account uses Google sign-in. Manage your password through your Google account.",
    password_err_current_required: "Please enter your current password.",
    password_err_min: "New password must be at least 6 characters long.",
    password_err_mismatch: "New passwords do not match.",
    password_err_wrong: "Current password is incorrect.",
    password_err_weak: "New password is too weak. Use at least 6 characters.",
    password_err_relogin: "Please sign out and sign back in before changing your password.",
    password_err_generic: "Could not update password.",
    password_toast_updated: "Password updated successfully!",
    password_toast_no_email: "No email address associated with this account.",
    password_toast_reset_sent: "Password reset email sent to {email}",
    password_toast_reset_failed: "Could not send password reset email.",
    password_label_current: "Current Password",
    password_label_new: "New Password (min 6 characters)",
    password_label_confirm: "Confirm New Password",
    password_ph_current: "Enter current password",
    password_ph_new: "Enter new password",
    password_ph_confirm: "Re-type new password",
    a11y_toggle_password: "Toggle password visibility",
    password_reset_hint: "Registered for {email}. Forgot your current password?",
    password_reset_sending: "Sending reset email...",
    password_reset_send: "Send password reset email",
    password_updating: "Updating Password...",
    password_update_btn: "Update Password",
    signin_accounts_title: "Connected Accounts",
    signin_toast_google_off: "Google account disconnected",
    signin_toast_google_on: "Google account connected!",
    signin_toast_google_failed: "Could not update Google connection.",
    signin_not_registered: "Not registered",
    signin_connected: "Connected",
    signin_disconnect: "Disconnect",
    signin_connect: "Connect",
    signin_callout: "Connected accounts allow you to sign in across devices while keeping your private Firestore journal and conversations synced.",
    delete_intro: "Deleting your account will immediately and permanently erase all personal wellness records stored with ONY:",
    delete_type_confirm: "To confirm deletion, type DELETE below:",
    delete_type_placeholder: "Type \"DELETE\"",
    delete_final_desc: "Are you completely certain? Your account, private diary, and emotional history will be permanently erased right now.",
    delete_err_reauth_pw: "For security, please enter your account password to confirm deletion.",
    delete_err_reauth_popup: "Please confirm re-authentication in the popup window to delete your account.",
    delete_err_generic: "Could not delete account right now.",
    export_request_btn: "Request & Download Data",
    export_fetching: "Fetching Firestore archive...",
    export_intro: "ONY respects your digital sovereignty. Download a complete JSON archive directly from your Firestore account records.",
    export_toast_signin: "Please sign in to export your account archive.",
    export_toast_done: "Data export downloaded successfully!",
    export_toast_failed: "Could not export user data.",
    feedback_label_category: "Category",
    feedback_label_message: "Message",
    feedback_cat_companion: "Chatbot / Companion",
    feedback_cat_journal: "Digital Journal & Diary",
    feedback_cat_community_lights: "Community Lights",
    feedback_cat_design: "Design & Usability",
    feedback_cat_other: "Other Thoughts",
    feedback_cat_audio: "Audio / Music Issue",
    feedback_cat_sync: "Sync or Login Problem",
    feedback_cat_visual: "Visual / Layout Defect",
    feedback_cat_crash: "Crash or Unresponsive",
    feedback_cat_other_issue: "Other Issue",
    feedback_ph_feedback: "Tell us what you enjoy about ONY or what would make your experience even better...",
    feedback_ph_report: "Please describe what went wrong, what steps led to it, or what you expected to see...",
    feedback_remove: "Remove",
    feedback_sending: "Sending...",
    feedback_toast_image: "Please select an image file.",
    feedback_toast_message: "Please enter a short message describing your input.",
    feedback_toast_signin: "Please sign in to submit feedback or problem reports.",
    feedback_toast_thanks: "Thank you! Your feedback has been saved.",
    feedback_toast_reported: "Thank you for reporting. Your ticket has been recorded.",
    feedback_toast_failed: "Could not submit your message. Please try again.",
    terms_s1_title: "1. Purpose of the Platform",
    terms_s1_body: "ONY is an emotional wellness companion designed to support young adults in Malaysia through reflective conversational check-ins, personal diary logging, and peer encouragement. ONY is not a medical device or psychiatric healthcare provider.",
    terms_s2_title: "2. Non-Emergency Notice",
    terms_s2_body: "If you or someone you know is in acute danger, facing suicidal thoughts, or in need of immediate intervention, please contact local 24/7 crisis hotlines such as Befrienders KL (03-7627 2929) or Talian Kasih (15999) immediately.",
    terms_s3_title: "3. Community Standards",
    terms_s3_body: "All community reflections and light interactions must adhere to gentle kindness, mutual respect, and zero tolerance for harassment, doxxing, self-harm promotion, or hate speech.",
    terms_s4_title: "4. Intellectual Property & License",
    terms_s4_body: "Your private journal entries and mood reflections remain your exclusive personal property. ONY does not sell user data.",
    privacy_s1_title: "1. Data Protection Commitment",
    privacy_s1_body: "ONY adheres to the Malaysian Personal Data Protection Act (PDPA 2010). We treat your emotional check-ins, journal diary entries, and companion conversations with strict confidentiality and end-to-end security.",
    privacy_s2_title: "2. What We Collect",
    privacy_s2_body: "We collect the display name and email you choose to provide, your selected companion persona preferences, and your private diary entries stored within your isolated user subcollection.",
    privacy_s3_title: "3. Zero Data Brokering",
    privacy_s3_body: "ONY does not sell, rent, or trade your emotional history, journal reflections, or check-in trends to advertisers or data brokers.",
    privacy_s4_title: "4. Your Rights: Access & Deletion",
    privacy_s4_body: "You have the absolute right to export your data archive or request complete account erasure at any time via the Settings page.",
    auth_invite_eyebrow: "Trusted Contact Invite Link",
    auth_invite_title: "{name} invited you to be their Emergency Contact",
    auth_invite_lead: "Log in or create an ONY account to send your request to {name}.",
    auth_err_valid_email: "Enter a valid email address.",
    auth_err_phone: "Please enter a valid phone number so it can be saved for emergency contact.",
    auth_err_password_min: "Password must be at least 6 characters.",
    auth_err_password_mismatch: "Passwords do not match.",
    auth_err_display_name: "Enter a display name with at least 2 characters.",
    auth_err_emergency_phone: "Please enter a valid emergency phone number.",
    auth_forgot_email_hint: "Enter the email associated with your account.",
    auth_forgot_notice: "A password reset link has been sent to {email}. Please check your inbox.",
    auth_consent_footnote: "ONY is committed to user safety, ethical artificial intelligence, and data privacy.",
    alt_ony_logo: "Official ONY logo",
    alt_ony_mascot: "Official ONY cat mascot with green leaves",
    admin_reports_title: "Moderation Reports",
    admin_reports_sub: "Admin-only queue · open reports",
    admin_checking: "Checking admin permissions…",
    admin_required_title: "Admin access required",
    admin_required_desc: "This screen is only visible to accounts with the admin role.",
    admin_loading: "Loading reports…",
    admin_no_reports: "No open reports",
    admin_all_clear: "All clear for now.",
    admin_mark_reviewed: "Mark reviewed",
    admin_mark_actioned: "Mark actioned",
    admin_report_updated: "Report updated.",
    admin_report_failed: "Failed to update report. Check your admin permissions.",
    admin_anonymous_note: "Reporters stay anonymous to the reported user.",
    a11y_clear_area_search: "Clear area search",
    a11y_clear_search: "Clear search",
    a11y_select_mascot: "Select companion mascot",
    a11y_available_online: "Available & online",
    a11y_pause_calming: "Pause calming audio",
    a11y_play_calming: "Play calming audio",
    a11y_pause_voice: "Pause voice message",
    a11y_play_voice: "Play voice message",
    a11y_pause_preview: "Pause preview",
    a11y_play_preview: "Play preview",
    a11y_start_recording: "Start recording audio",
    a11y_stop_recording: "Stop recording audio",
    a11y_dismiss_notice: "Dismiss notice",
    a11y_switch_keyboard: "Switch to typing keyboard",
    a11y_memory_preview: "Memory preview",
    a11y_main_navigation: "Main navigation",
    a11y_open_maps: "Open live navigation in Google Maps",
    error_globe: "The community globe hit a snag",
    error_posts: "Community posts hit a snag",
    error_node: "Your node screen hit a snag",
    error_back_garden: "Back to the garden",
    journal_a11y_clear_search: "Clear search",
    journal_a11y_filters_active: "Filters active",
    journal_a11y_remove_date: "Remove date filter",
    journal_a11y_manage_shelf: "Manage shelf",
    journal_a11y_more_options: "More options",
    journal_reflection_vault: "ONY Reflection Vault",
    journal_a11y_photo: "Journal photo",
    journal_a11y_remove_photo: "Remove photo",
    journal_a11y_next_page: "Turn to next page",
    journal_a11y_turn_page: "Turn page",
    journal_a11y_bold: "Bold text",
    journal_a11y_italic: "Italic text",
    journal_a11y_heading: "Heading format",
    journal_a11y_bullet: "Bullet list",
    journal_a11y_quote: "Quote block",
    journal_a11y_attach: "Attach photo",
    journal_a11y_prev_page: "Previous page",
    journal_a11y_index: "Open page index directory",
    journal_a11y_page_next: "Next page",
    journal_a11y_close_cal: "Close calendar",
    journal_a11y_prev_month: "Previous month",
    journal_a11y_next_month: "Next month",
    journal_a11y_has_entry: "Has entry",
    journal_a11y_close_sheet: "Close sheet",
    journal_a11y_close_index: "Close page index",
    journal_a11y_close_modal: "Close modal",
    journal_a11y_enlarged: "Enlarged view",
    journal_a11y_close_enlarged: "Close enlarged photo",
    journal_a11y_close: "Close",
    app_error_partial: "This part of ONY hit an unexpected snag. Your data is safe — nothing was lost.",
    common_error_title: "ONY hit an unexpected snag",
    common_error_desc: "Something went wrong while loading the app. Your data is safe.",
    root_error_clear_cache: "Clear cache and reload",
    root_error_clearing: "Clearing…",
    music_a11y_player: "Calming audio player",
    music_a11y_prev: "Previous track",
    music_a11y_next: "Next track",
    music_a11y_pause: "Pause music",
    music_a11y_play: "Play music",
    music_a11y_list: "Soundscape list",
    music_a11y_close: "Close audio player",
    music_a11y_pause_track: "Pause this track",
    music_a11y_play_track: "Play this track",
    music_tag_rain: "Filtered Pink Noise · Thunder Pings",
    music_tag_piano: "Maj9 Rhodes Chords · Vinyl Warmth",
    chat_a11y_reply_pages: "Reply pages",
    chat_suggested_starters: "Suggested starters",
    chat_ony_typing: "ONY is typing",
    chat_a11y_dismiss: "Dismiss notice",
    chat_a11y_keyboard: "Switch to typing keyboard",
    chat_a11y_speak: "Tap to speak",
    chat_a11y_stop_speech: "Stop and send speech",
    chat_a11y_message_ony: "Message ONY",
    chat_a11y_view_mode: "Chat view mode",
    chat_a11y_organize: "Auto-organize chats",
    voice_done_recording: "Done recording",
    phone_ph: "e.g. +60 1X-XXX XXXX",
    logs_download_btn: "Download standard .log file",
    logs_refresh_btn: "Refresh log stream",
    logs_label_id: "ID:",
    logs_label_user: "User:",
    logs_label_platform: "Platform:",
    menu_section_account: "ACCOUNT",
    menu_account_sub: "Display username, avatar, bio & pronouns",
    menu_password_sub: "Update sign-in credentials",
    menu_connected_sub: "Google, Apple & registered email",
    menu_section_preferences: "PREFERENCES",
    menu_appearance_sub: "Color theme & text size slider",
    menu_sound_sub: "Audio cues, tactile vibration & voice volume",
    menu_section_privacy: "PRIVACY & SECURITY",
    menu_applock_sub: "Passcode PIN & biometric verification",
    menu_section_support: "SUPPORT",
    menu_feedback_sub: "Share ideas and reflections with ONY team",
    menu_report_sub: "Report a glitch, sync error or issue",
    menu_section_about: "ABOUT",
    menu_terms_sub: "Terms, conditions & platform rules",
    menu_privacy_sub: "Malaysian PDPA & user privacy standards",
    menu_section_data: "DATA",
    menu_export_sub: "Download complete personal wellness archive",
    menu_delete_sub: "Permanently erase your account and all data",
    menu_logout_sub: "Log out of ONY account",
    menu_logout_title: "Log Out of ONY?",
    menu_logout_desc: "Are you sure you want to log out? You will need to sign in again to access your private diary, check-ins, and companion chats.",
    menu_logout_cancel: "Cancel",
    menu_logout_confirm: "Log Out",
    invite_paste_ph: "Paste https://.../?inviteTrusted=... link here",
    invite_label_account: "ONY Account:",
    applock_screen_title: "ONY App Lock",
  },

  "Bahasa Melayu": {
    // Navigation
    nav_chat: "Sembang",
    nav_memory: "Kubah Memori",
    nav_community: "Komuniti",
    nav_market: "Pasaran",
    nav_profile: "Profil",
    nav_chat_compact: "Sembang",
    nav_memory_compact: "Memori",
    nav_community_compact: "Komuniti",
    nav_market_compact: "Pasaran",
    nav_profile_compact: "Profil",
    nav_chat_a11y: "Sembang",
    nav_memory_a11y: "Kubah Memori",
    nav_community_a11y: "Komuniti",
    nav_market_a11y: "Pasaran",
    nav_profile_a11y: "Profil",

    // Common UI
    common_save: "Simpan",
    common_cancel: "Batal",
    common_back: "Kembali",
    common_done: "Selesai",
    common_submit: "Hantar",
    common_delete: "Padam",
    common_edit: "Sunting",
    common_report: "Lapor",
    common_block: "Sekat",
    common_search: "Cari...",
    common_loading: "Memuatkan...",
    common_close: "Tutup",
    common_all: "Semua",
    common_refresh: "Muat Semula",
    common_copy: "Salin Pautan",
    common_copied: "Pautan berjaya disalin",
    common_share: "Kongsi",

    // Header & Top actions
    header_language: "Bahasa",
    header_notifications: "Pemberitahuan",

    // Chat Screen
    chat_title: "Teman ONY",
    chat_subtitle: "Sokongan emosi & refleksi yang menenangkan",
    chat_greeting_prefix: "Hai",
    chat_greeting_question: "Bagaimana keadaan hati anda hari ini? Saya di sini sedia mendengar tanpa menghakimi.",
    chat_input_placeholder: "Tuliskan luahan atau perasaan anda...",
    chat_send_button: "Hantar",
    chat_thinking: "ONY sedang berfikir...",
    chat_voice_start: "Tekan mikrofon untuk bercakap",
    chat_voice_stop: "Merakam (Tekan untuk hantar)",
    chat_voice_listening: "Mendengar suara anda...",
    chat_clear_chat: "Kosongkan Sembang",
    chat_suggestions_label: "Cadangan untuk memulakan luahan:",
    chat_mood_prompt: "Saya rasa tertekan dengan tugasan kerja hari ini",
    chat_study_prompt: "Perlukan rehat sejenak untuk tenangkan gementar peperiksaan",
    chat_calm_prompt: "Bimbing saya dalam latihan pernafasan ringkas",
    chat_grounding_prompt: "Bolehkah bantu saya pecahkan tugas yang berat ini?",

    // Mood & Check-ins
    mood_modal_title: "Daftar Masuk Emosi Harian",
    mood_modal_subtitle: "Bagaimanakah perasaan anda hari ini?",
    mood_question: "Pilih cahaya yang paling mewakili keadaan diri anda:",
    mood_great: "Sangat Baik",
    mood_good: "Baik",
    mood_okay: "Biasa",
    mood_low: "Rendah",
    mood_difficult: "Sukar",
    mood_note_label: "Tambah nota ringkas (pilihan)",
    mood_note_placeholder: "Apakah yang mempengaruhi perasaan anda sekarang?...",
    mood_save_btn: "Simpan Rekod Emosi",
    mood_saved_toast: "Daftar masuk emosi hari ini berjaya direkodkan",
    mood_today_badge: "Daftar Masuk Hari Ini",
    mood_trends_title: "Refleksi Emosi",
    mood_trends_subtitle: "Perjalanan emosi mingguan anda",

    // Memory Vault
    memory_title: "Kubah Memori",
    memory_subtitle: "Wawasan berkeizinan & refleksi selamat",
    memory_add_btn: "Tambah Memori",
    memory_empty_title: "Kubah anda tenang",
    memory_empty_desc: "Simpan sempadan peribadi, sauh ketenangan, atau detik bermakna yang anda mahu ONY ingat.",
    memory_card_active: "Memori aktif",
    memory_card_inactive: "Dijeda",
    memory_add_title: "Simpan Memori Berkeizinan",
    memory_input_label: "Teks refleksi memori",
    memory_reason_label: "Mengapa ini penting bagi anda (pilihan)",
    memory_saved_toast: "Refleksi disimpan dengan selamat di Kubah Memori",

    // Community
    community_title: "Komuniti",
    community_subtitle: "Terhubung secara harmoni dari seluruh dunia",
    community_create_post: "Cipta Siaran",
    community_my_node: "Nod Tanpa Nama Anda",
    community_node_tab_short: "Nod Saya",
    community_anonymous_member: "Ahli Tanpa Nama",
    community_filter_all: "Semua",
    community_filter_thoughts: "Luahan Fikiran",
    community_filter_vent: "Ruang Tenang",
    community_filter_encouragement: "Dorongan",
    community_like: "Sokong",
    community_comment: "Ulasan",
    community_reply: "Balas",
    community_send_support: "Hantar Mesej Sokongan",
    community_voice_greeting: "Salam Suara",
    community_post_placeholder: "Kongsi refleksi jujur secara tanpa nama...",

    // Marketplace
    market_title: "Teroka",
    market_subtitle: "Kesejahteraan & Tawaran Rakan Kongsi",
    market_claim_voucher: "Lihat tawaran",
    market_voucher_validity: "Sah Sehingga",
    market_save_offer: "Simpan tawaran",
    market_saved: "Disimpan",
    market_expired: "Tamat tempoh",
    market_no_matches: "Tiada tawaran sepadan dengan carian anda",
    market_clear_filters: "Kosongkan penapis",

    // Profile & Settings
    profile_title: "Profil",
    profile_subtitle: "ONY anda, mengikut pilihan anda",
    profile_settings_head: "Tetapan & Pilihan",
    profile_menu_personalise: "Teman & Komunikasi",
    profile_menu_personalise_sub: "Nada, teman, bahasa & gaya sembang",
    profile_menu_monthly: "Refleksi Bulanan",
    profile_menu_monthly_sub: "Semak wawasan daftar emosi dan corak tabiat",
    profile_menu_trusted: "Kenalan Dipercayai",
    profile_menu_notifications: "Pemberitahuan",
    profile_menu_privacy: "Privasi & Memori",
    profile_menu_privacy_sub: "Anda sentiasa memegang kawalan penuh",
    profile_menu_logs: "Log Aktiviti & Sistem",
    profile_menu_logs_sub: "Jejak audit pangkalan data awan & eksport .log",
    profile_menu_legal: "Undang-undang & Keselamatan",
    profile_menu_legal_sub: "Terma, privasi, dan piawaian kecemasan",
    profile_menu_subscription: "Langganan",
    profile_menu_help: "Bantuan & Talian Krisis",
    profile_menu_help_sub: "Sumber krisis & direktori pakar Malaysia",
    profile_menu_about: "Mengenai ONY",
    profile_menu_logout: "Log keluar",

    // Personalise Screen
    personalise_title: "Peribadikan ONY",
    personalise_subtitle: "Sesuaikan suasana perbualan anda",
    personalise_language: "Bahasa Aplikasi & Sembang",
    personalise_companion: "Teman ONY",
    personalise_persona: "Nada & Suara",
    personalise_theme: "Tema Warna",
    personalise_style: "Gaya Perbualan",
    personalise_response_length: "Panjang Balasan",
    personalise_save_toast: "Pilihan berjaya disimpan dan disegerakkan ke pangkalan data",

    // Notifications & Quiet Hours
    notif_title: "Pemberitahuan",
    notif_subtitle: "Semua aktiviti & makluman terkini",
    notif_mark_all_read: "Tanda semua dibaca",
    notif_all_caught_up: "Tiada makluman baharu",
    notif_unread: "belum dibaca",
    notif_settings_title: "Tetapan Pemberitahuan",
    notif_settings_subtitle: "Pilihan makluman & waktu senyap",
    notif_quiet_hours: "🌙 Waktu Senyap",
    notif_quiet_hours_desc: "Senyapkan makluman bukan segera semasa tidur atau waktu fokus.",
    notif_bedtime: "Mula (Waktu Tidur)",
    notif_wakeup: "Tamat (Waktu Bangun)",
    notif_emergency_override: "Pelepasan Kecemasan: Amaran kenalan dipercayai dan bantuan krisis sentiasa dibenarkan melalui waktu senyap.",
    notif_categories_heading: "Pilih Makluman Yang Ingin Diterima",
    notif_save_btn: "Simpan Pilihan",
    notif_saved_toast: "Pilihan pemberitahuan & waktu senyap disimpan",

    // Safety & Crisis
    safety_title: "Sokongan segera",
    safety_subtitle: "Marilah utamakan keselamatan anda",
    safety_sorry_heading: "Saya amat bersimpati dengan apa yang sedang anda lalui.",
    safety_lead: "Anda tidak perlu mengharungi ujian ini bersendirian. Saya ingin menghubungkan anda dengan bantuan yang boleh bertindak sekarang.",
    safety_immediate_question: "Adakah anda dalam bahaya serta-merta?",
    safety_immediate_desc: "Ini termasuk mempunyai rancangan, akses kepada alat berbahaya, atau rasa ingin bertindak sekarang.",
    safety_yes_danger: "Ya, saya perlukan bantuan segera",
    safety_no_support: "Tidak, tetapi saya perlukan sokongan",
    safety_call_999: "Hubungi 999 (Kecemasan)",
    safety_emergency_services: "Perkhidmatan Kecemasan Malaysia",
    safety_healline_15555: "Talian HEAL 15555 (KKM Malaysia · 24/7 Percuma & Rahsia)",
    safety_befrienders: "Befrienders KL (03-7627 2929 · 24/7 Sokongan Emosi)",
    safety_contact_trusted: "Hubungi seseorang yang saya percayai",
    safety_disclaimer: "ONY adalah pembantu AI dan tidak menggantikan perkhidmatan kecemasan manusia. Jika menghadapi krisis yang mengancam nyawa, hubungi 999 atau Talian HEAL 15555 dengan segera.",

    // Activity & System Logs
    logs_title: "Log Aktiviti & Sistem",
    logs_subtitle: "Jejak audit pangkalan data pengeluaran",
    logs_hero_desc: "Log audit masa nyata bagi peristiwa keselamatan, pengesahan, eskalasi kecemasan, dan tindakan sistem.",
    logs_export_log_btn: "Eksport Fail .log",
    logs_export_json_btn: "Eksport Fail .json",
    logs_diagnostic_btn: "+ Rakam Ujian Diagnostik",
    logs_search_placeholder: "Cari tindakan, mesej, atau pengguna...",
    logs_total_events: "peristiwa direkodkan",
    logs_database_instance: "Pangkalan Data",

    // Extended screens
    report_title: "Refleksi Emosi Bulanan",
    report_subtitle: "Corak emosi & perjalanan penjagaan diri anda",
    trusted_title: "Kenalan Dipercayai",
    trusted_subtitle: "Rangkaian kecemasan & bantuan pantas",
    privacy_title: "Kawalan Privasi & Memori",
    privacy_subtitle: "Data anda adalah hak mutlak anda",
    about_title: "Mengenai ONY",
    about_subtitle: "Teman kesejahteraan mental peribadi anda",
    guidelines_title: "Garis Panduan Komuniti",
    guidelines_subtitle: "Prihatin, selamat & saling menyokong",
    sub_title: "Pas Langganan",
    sub_subtitle: "Harga berpatutan, diskaun pelajar & pas fleksibel",

    // Onboarding
    onboarding_welcome_eyebrow: "Selamat datang ke",
    onboarding_welcome_title: "ONY",
    onboarding_welcome_lead: "Ruang tenang untuk berehat, meluahkan perasaan, dan berasa tidak keseorangan.",
    onboarding_meet_eyebrow: "Kenali ONY",
    onboarding_meet_title: "Teman tanpa tekanan anda",
    onboarding_meet_lead: "ONY ialah sokongan emosi harian yang lembut—sentiasa mengikut rentak anda.",
    onboarding_companion_eyebrow: "Jadikan ONY milik anda",
    onboarding_companion_title: "Pilih rupa teman ONY anda",
    onboarding_companion_lead: "Pilih penampilan teman yang menyenangkan anda. Nama teman anda sentiasa ONY.",
    onboarding_theme_eyebrow: "Ruang ketenangan anda",
    onboarding_theme_title: "Pilih ruang yang terasa selesa untuk anda",
    onboarding_theme_lead: "Pilih tema visual. Pilihan anda diguna pakai di seluruh aplikasi dan boleh ditukar bila-bila masa.",
    onboarding_sound_eyebrow: "Suasana audio pilihan",
    onboarding_sound_title: "Tambah bunyi menenangkan",
    onboarding_sound_lead: "Dengar suasana yang menenangkan. Anda boleh menjeda atau menukarnya bila-bila masa.",
    onboarding_sound_continue_without: "Teruskan tanpa bunyi",
    onboarding_personalise_eyebrow: "Peribadikan ONY",
    onboarding_personalise_title: "Apa yang dirasakan membantu?",
    onboarding_personalise_lead: "Pilih gaya komunikasi ONY, bahasa, dan topik yang ada di fikiran anda.",
    onboarding_boundaries_eyebrow: "Batasan yang jelas",
    onboarding_boundaries_title: "Sokongan, bukan rawatan",
    onboarding_boundaries_lead: "ONY menawarkan sokongan emosi berasaskan AI dan sumber bantuan kendiri. Ia bukan pakar psikologi, ahli terapi, alat diagnostik, atau perkhidmatan kecemasan.",
    onboarding_boundaries_tag1: "Bukan terapi",
    onboarding_boundaries_tag2: "Tiada diagnosis",
    onboarding_boundaries_tag3: "Bukan rawatan kecemasan",
    onboarding_boundaries_ack: "Saya faham peranan dan batasan ONY.",
    onboarding_privacy_eyebrow: "Privasi anda",
    onboarding_privacy_title: "Apa yang perlu diingati oleh ONY?",
    onboarding_privacy_lead: "Anda sentiasa memegang kawalan. Semak, jeda, atau padam memori pada bila-bila masa.",
    onboarding_privacy_allow_title: "Benarkan memori berkaitan",
    onboarding_privacy_allow_desc: "ONY boleh menyimpan konteks berguna yang anda kongsikan.",
    onboarding_privacy_control_title: "Biar saya kawal memori",
    onboarding_privacy_control_desc: "Minta kebenaran sebelum sesuatu disimpan.",
    onboarding_complete_eyebrow: "Semuanya sedia",
    onboarding_complete_title: "Masuk ke ONY",
    onboarding_complete_lead: "Alami perbualan teman penuh empati, daftar masuk mood harian, dan sumber kesejahteraan yang praktikal.",
    onboarding_btn_continue: "Teruskan",
    onboarding_btn_enter: "Masuk ke ONY",

    // Profile Language Selector
    profile_lang_selector_title: "Bahasa Aplikasi",
    profile_lang_selector_desc: "Pilih bahasa pilihan anda merentasi seluruh aplikasi",
    profile_lang_current: "Bahasa Semasa",

    // Extra Chat & Voice
    chat_safety_protocols: "Protokol keselamatan",
    chat_resources: "Peralatan",
    chat_chats_btn: "Perbualan",
    chat_voice_on: "Suara hidup",
    chat_voice_off: "Suara mati",
    chat_mood_reminder: "Anda belum mendaftar masuk mood anda hari ini.",
    chat_mood_checkin_btn: "Daftar masuk",
    chat_memory_active_badge: "Memori aktif · Anda memegang kawalan",
    chat_memory_paused_badge: "Perkongsian memori dijeda · Anda memegang kawalan",
    chat_view_btn: "Lihat",
    chat_ai_notice: "AI mungkin tidak tepat · Bukan diagnosis atau rawatan",
    chat_limit_title: "Had mesej percuma telah dicapai",
    chat_limit_desc: "Anda telah mencapai had mesej percuma. Sila pilih pelan atau aktifkan percubaan percuma untuk terus berbual dengan ONY.",
    chat_limit_unlock_btn: "Lihat Pelan Langganan & Buka Kunci",
    chat_mode_voice: "Suara",
    chat_mode_text: "Teks",
    chat_voice_tap_mic: "Ketik mikrofon untuk bercakap",
    chat_voice_listening_speak: "Mendengar… bercakap ke mikrofon anda",
    chat_voice_ready_send: "Mendengar… ketik hantar apabila selesai",
    chat_voice_sent: "Mesej dihantar",
    chat_voice_processing: "Memproses suara",
    chat_voice_sub_idle: "ONY mendengar dan mentranskripsi dalam masa nyata",
    chat_voice_sub_listening: "Bercakap mengikut rentak anda",
    chat_voice_send_btn: "Hantar kepada ONY",

    // Extra Community
    community_zoom_in: "Zum masuk",
    community_zoom_out: "Zum keluar",
    community_back_world: "Kembali ke dunia",
    community_tab_globe: "Glob",
    community_tab_posts: "Hantaran",
    community_tab_mine: "Hantaran saya",
    community_tab_saved: "Disimpan",
    community_empty_mine: "Anda belum menerbitkan apa-apa. Kongsi sesuatu dengan komuniti.",
    community_empty_saved: "Tiada siaran disimpan. Tekan ikon simpan pada mana-mana siaran untuk menyimpannya di sini.",
    community_edit_post_title: "Edit siaran",
    community_edit_post_body: "Kemas kini siaran anda — semua orang akan melihat versi terkini.",
    community_edit_save: "Simpan perubahan",
    community_edit_cancel: "Batal",
    community_edit_toast: "Siaran dikemas kini",
    community_discoverable_eyebrow: "Ahli boleh dilihat · Tanpa nama",
    community_you_node: "Anda",
    community_your_light: "Cahaya anda di glob",
    community_view_support_sent: "Lihat Sokongan Dihantar kepada Saya",

    // Extra Marketplace & Voucher
    market_nearby_eyebrow: "Kesejahteraan, Berhampiran",
    market_hero_title: "Beri sedikit ruang untuk diri anda.",
    market_hero_desc: "Keistimewaan rakan kongsi, ruang menenangkan, dan direktori penjagaan tempatan.",
    market_search_placeholder: "Cari rakan kongsi atau tawaran",
    market_wellness_vouchers: "Baucar Kesejahteraan",
    market_view_all: "Lihat semua",
    market_prof_banner_title: "Cari sokongan profesional berhampiran",
    market_prof_banner_desc: "Klinik berdaftar, pusat MENTARI, dan kaunselor berdaftar",
    voucher_details_title: "Butiran Baucar",
    voucher_partner_offer: "Tawaran Rakan Kesejahteraan",
    voucher_terms_title: "Terma & syarat",
    voucher_redeem_btn: "Simpan Rujukan Tawaran",
    voucher_ready_title: "Tawaran Disimpan!",
    voucher_ready_subtitle: "Rujukan Penebusan Rakan",
    voucher_ready_eyebrow: "Kod rujukan tawaran anda telah disimpan",
    voucher_done_btn: "Selesai",

    // Language Preferences Screen
    profile_menu_language: "Pilihan Bahasa",
    profile_menu_language_sub: "Pilih bahasa aplikasi pilihan anda",
    language_screen_title: "Pilihan Bahasa",
    language_screen_subtitle: "Bahasa antara muka & teman perbualan",
    language_screen_desc: "Pilih bahasa pilihan anda",
    language_sync_notice: "Pilihan bahasa anda disimpan ke profil awan anda dan dipulihkan setiap kali anda membuka aplikasi.",
    language_en_note: "Full app interface and conversational companion in English",
    language_bm_note: "Antara muka penuh dan perbualan dalam Bahasa Melayu",
    language_zh_note: "完整的简体中文应用界面与中文陪伴对话",

    // Auth Flow
    auth_welcome_eyebrow: "Selamat Datang ke ONY",
    auth_welcome_title: "Ruang tenang yang bermula daripada anda.",
    auth_welcome_lead: "Refleksi peribadi, perbualan menyokong, dan sumber berguna—mengikut rentak anda.",
    auth_create_account: "Daftar Akaun",
    auth_login: "Log Masuk",
    auth_continue_guest: "Teruskan sebagai tetamu (tempatan)",
    auth_guest_hint: "Log masuk untuk menyimpan refleksi, daftar masuk emosi, dan tetapan peribadi anda dengan selamat di awan.",
    auth_login_title: "Log Masuk ke ONY",
    auth_login_lead: "Ruang peribadi anda dilindungi dengan penyulitan selamat.",
    auth_register_title: "Cipta Akaun ONY",
    auth_register_lead: "Mulakan perjalanan anda dengan refleksi peribadi dan sandaran awan selamat.",
    auth_forgot_title: "Set Semula Kata Laluan",
    auth_forgot_lead: "Pautan set semula kata laluan yang selamat akan dihantar ke emel anda.",
    auth_email_label: "Alamat emel",
    auth_password_label: "Kata laluan",
    auth_confirm_password_label: "Sahkan kata laluan",
    auth_email_placeholder: "contoh@emel.com",
    auth_password_placeholder: "Sekurang-kurangnya 6 aksara",
    auth_phone_placeholder: "cth. +60 12-345 6789",
    auth_confirm_password_placeholder: "Ulang kata laluan anda",
    auth_continue_google: "Teruskan dengan Google",
    auth_name_placeholder: "cth. Nadia",
    auth_bio_placeholder: "Beberapa patah perkataan lembut tentang diri anda, perkara yang menenangkan anda, atau fokus semasa.",
    auth_error_google_cancelled: "Log masuk Google dibatalkan. Anda boleh cuba lagi bila-bila masa.",
    auth_error_network: "Ralat rangkaian. Sila semak sambungan anda.",
    auth_phone_label: "Nombor telefon (disimpan untuk hubungan kecemasan)",
    auth_forgot_password_btn: "Lupa kata laluan?",
    auth_send_reset_btn: "Hantar pautan set semula",
    auth_sending_reset: "Menghantar pautan...",
    auth_name_stage_title: "Apakah nama panggilan anda?",
    auth_name_stage_lead: "Gunakan nama panggilan pilihan anda dan sahkan nombor telefon untuk sokongan kecemasan.",
    auth_name_label: "Nama panggilan",
    auth_consent_title: "Fahami peranan ONY.",
    auth_consent_lead: "ONY ialah teman refleksi dan sokongan emosi berasaskan AI. Ia bukan ahli psikologi, ahli terapi, alat diagnosis klinikal, atau perkhidmatan kecemasan perubatan.",
    auth_consent_agree: "Saya telah membaca dan bersetuju dengan Terma Perkhidmatan dan Dasar Privasi, serta memahami peranan dan batasan keselamatan ONY.",
    auth_create_space_btn: "Terima dan cipta ruang",
    auth_creating_space: "Mencipta ruang...",
    auth_disclaimer_btn: "Penafian & Batasan",
    auth_terms_btn: "Terma Perkhidmatan",
    auth_privacy_btn: "Dasar Privasi",
    auth_crisis_btn: "Sumber Krisis",
    auth_secure_badge: "Selamat & Disulitkan",

    // Personalise Options
    personalise_style_reflective: "Reflektif",
    personalise_style_practical: "Praktikal",
    personalise_style_mix: "Campuran",
    personalise_len_short: "Ringkas",
    personalise_len_balanced: "Seimbang",
    personalise_len_detailed: "Terperinci",
    personalise_memories_toggle: "Memori berkaitan",
    personalise_memories_desc: "Benarkan ONY menggunakan memori aktif dari Kubah Memori.",

    // Common UI extra
    common_retry: "Cuba Semula",
    common_dismiss: "Tolak",
    common_undo: "Buat Semula",
    common_you: "Anda",
    common_edited: "disunting",
    common_optional: "Pilihan",
    common_play: "Mainkan",
    common_pause: "Jeda",
    common_active: "Aktif",
    common_syncing: "Penyegerakan…",

    // Chat action chips & Voice extra
    chat_action_get_help: "Dapatkan bantuan sekarang",
    chat_action_find_support: "Cari sokongan profesional",
    chat_action_contact_trusted: "Hubungi orang dipercayai",
    chat_action_view_resources: "Buka Peralatan",
    chat_action_remember_this: "Ingati perkara ini",
    chat_action_saved_vault: "Disimpan ke Kubah Memori anda.",
    chat_action_try_calming: "Cuba aktiviti menenangkan",
    chat_action_breathing: "Aktiviti pernafasan",
    chat_action_calming_music: "Muzik menenangkan",
    chat_action_study_plan: "Pelan belajar",
    chat_action_take_break: "Berehat sejenak",
    chat_action_talk_about_it: "Bincangkan perkara ini",
    chat_action_find_jobs: "Cari peluang kerjaya",
    chat_action_job_prefs: "Tetapkan pilihan kerjaya",
    chat_action_tell_more: "Ceritakan lebih lanjut",
    chat_action_help_reflect: "Bantu saya renungkan",
    chat_voice_quick_prompts: "Cadangan suara pantas untuk bercakap dengan ONY:",
    chat_voice_prompt_overwhelmed: "Saya berasa sangat terbeban hari ini",
    chat_voice_prompt_breathing: "Bantu saya bertenang dengan latihan pernafasan",
    chat_voice_prompt_talk: "Saya ingin berkongsi tentang apa yang saya rasa",
    chat_voice_try_mic_again: "Cuba Mikrofon Semula",
    chat_voice_session_privacy: "Suara kekal dalam sesi ini sahaja",
    chat_voice_listen: "Dengar suara ONY",
    chat_voice_stop_speaking: "Hentikan pertuturan",

    // Mood & Check-ins extra
    mood_saved_today_title: "Daftar masuk hari ini telah disimpan",
    mood_saved_today_desc: "Emosi anda telah disimpan dalam pangkalan data untuk hari ini. Kembali esok untuk daftar masuk seterusnya.",
    mood_view_history: "Lihat sejarah emosi",
    mood_back_chat: "Kembali ke sembang",
    mood_right_now: "Saat ini",
    mood_scale_hint: "Pilih yang paling menggambarkan rasa anda. Daftar masuk disimpan sekali sehari ke pangkalan data peribadi anda.",
    mood_select_prompt: "Pilih emosi untuk meneruskan.",
    mood_review_previous: "Semak daftar masuk terdahulu",
    mood_complete_banner: "Daftar masuk hari ini telah selesai",
    mood_most_recent: "Paling terkini",
    mood_today_label: "Hari ini",
    mood_empty_title: "Belum ada daftar masuk emosi",
    mood_empty_desc: "Daftar masuk harian anda akan dipaparkan di sini selepas anda merekodnya.",
    mood_daily_checkins: "Daftar masuk harian",
    mood_days_saved: "hari disimpan",
    mood_day_saved: "hari disimpan",
    mood_recent_pattern: "Corak terkini",
    mood_pattern_disclaimer: "Gambaran ringkas rekod harian anda, bukan interpretasi klinikal.",
    mood_need_three: "Sekurang-kurangnya tiga daftar masuk harian diperlukan sebelum trend dipaparkan.",
    mood_firestore_disclaimer: "Setiap daftar masuk emosi disimpan harian. Gunakan suis di sebelah entri untuk sertakan atau kecualikan daripada laporan bulanan.",

    // Memory Vault extra
    memory_search_placeholder: "Cari memori",
    memory_vault_control: "Anda memegang kawalan",
    memory_vault_heading: "Apa yang ONY ingati",
    memory_vault_desc: "Jeda, sunting, atau padam apa jua perkara. Perubahan mempengaruhi perbualan masa depan.",
    memory_saved_section: "Memori tersimpan",
    memory_clear_all: "Kosongkan semua",
    memory_cleared_toast: "Semua memori telah dikosongkan",
    memory_deleted_toast: "Memori telah dipadam",
    memory_updated_toast: "Memori telah dikemas kini",
    memory_added_toast: "Memori berjaya ditambah ke Kubah anda",
    memory_why_remembers: "ONY mengingati ini kerana…",
    memory_privacy_controls: "Kawalan privasi memori",
    memory_ask_before_saving: "Tanya sebelum menyimpan",
    memory_ask_saving_desc: "Apabila diaktifkan, ONY tidak akan menyimpan sebarang memori secara automatik tanpa persetujuan jelas anda.",
    memory_ephemeral_notice: "Mod Sementara Tulen: Apabila dilumpuhkan, ONY tidak akan merujuk sebarang memori tersimpan semasa perbualan.",
    memory_pause_all: "Jeda Semua Memori",
    memory_resume_all: "Sambung Semua Memori",
    memory_paused_all_toast: "Semua memori dijeda dalam perbualan",
    memory_resumed_all_toast: "Semua memori disambung semula dalam perbualan",
    memory_export_btn: "Eksport Arkib Kubah (.json)",
    memory_export_toast: "Kubah Memori berjaya dieksport",
    memory_clear_confirm_title: "Kosongkan semua memori tersimpan?",
    memory_clear_confirm_desc: "Ini akan memadamkan secara kekal semua refleksi dan keutamaan anda dari kubah dan storan awan selamat.",
    memory_ask_saving_on_badge: "Persetujuan Manual Diperlukan",
    memory_ask_saving_off_badge: "Bantuan Automatik Dibenarkan",
    memory_edit_title: "Sunting memori",
    memory_add_sub: "Hanya simpan apa yang dirasakan bermanfaat",
    memory_hero_title: "Anda tentukan apa yang kekal.",
    memory_hero_desc: "ONY hanya boleh menggunakan memori ini apabila suis di bawah diaktifkan.",
    memory_kind_text: "Memori Teks",
    memory_kind_image: "Memori Imej",
    memory_what_should_remember: "Apa yang patut ONY ingati?",
    memory_caption_label: "Kapsyen (pilihan)",
    memory_text_placeholder: "Contohnya: Saya rasa lebih tenang apabila mendengar muzik.",
    memory_image_placeholder: "Jalan santai yang tenang dan menenangkan fikiran.",
    memory_category_label: "Kategori",
    memory_allow_use: "Benarkan ONY menggunakan ini",
    memory_allow_use_sub: "Digunakan dalam perbualan teman akan datang.",
    memory_save_btn: "Simpan memori",
    memory_select_image: "Pilih imej",
    memory_select_image_sub: "Lampirkan foto menenangkan dari galeri anda",
    memory_change_image: "Ketik untuk tukar imej",

    // Community extra
    community_globe_pan_hint: "Seret untuk putar · Ketik \"Anda\" untuk lihat mesej sokongan",
    community_nodes_count: "nod boleh ditemui",
    community_someone_here: "Seseorang berada di sini",
    community_mood_higher: "Emosi ceria",
    community_mood_okay: "Biasa",
    community_mood_lower: "Emosi rendah",
    community_mood_none: "Tiada rekod",
    community_guidelines_btn: "Garis Panduan",
    community_appear_globe: "Tampil di glob",
    community_appear_globe_desc: "Apabila dimatikan, cahaya tanpa nama anda disembunyikan daripada glob.",
    community_receive_support: "Terima mesej sokongan",
    community_receive_support_desc: "Apabila dihidupkan, ahli komuniti lain boleh menghantar kata-kata semangat kepada nod anda.",
    community_regional_discovery: "Penemuan Wilayah Luas",
    community_regional_desc: "ONY melindungi privasi anda. Kami hanya menggunakan negeri atau daerah luas, bukan alamat GPS tepat.",
    community_enable_area: "Dayakan Wilayah Luas",
    community_manual_area: "Masukkan Kawasan Manual",
    community_set_area: "Tetapkan Kawasan",
    community_area_placeholder: "cth. Petaling Jaya, Pulau Pinang, Johor Bahru",
    community_safety_note: "Semua ahli dan penghantaran mesej adalah tanpa nama. Nod tidak pernah mendedahkan alamat sebenar.",
    community_posts_heading: "Berkongsi dengan lembut, bersama-sama.",
    community_back_globe: "Kembali ke glob",
    community_search_posts: "Cari catatan atau topik",
    community_post_live: "Catatan anda kini aktif",
    community_post_live_desc: "Terima kasih kerana berkongsi dengan berhemah. Ia kini dipaparkan dalam suapan komuniti.",
    community_return_feed: "Kembali ke komuniti",
    community_create_post_title: "Cipta catatan",
    community_create_post_sub: "Kongsi dengan baik hati, mengikut keselesaan anda",
    community_post_as: "Hantar sebagai",
    community_my_profile: "Profil ONY saya",
    community_format: "Format",
    community_text: "Teks",
    community_image: "Imej",
    community_voice: "Suara",
    community_title_label: "Tajuk",
    community_title_placeholder: "Apa yang ingin anda kongsikan?",
    community_body_label: "Catatan anda",
    community_body_placeholder: "Tulis apa yang terlintas di fikiran anda...",
    community_record_voice: "Rakam mesej suara",
    community_record_hint: "Bercakap ke mikrofon anda dengan lembut",
    community_voice_ready: "Nota suara sedia",
    community_re_record: "Rakam semula",
    community_quick_audio: "Nota Audio Pantas",
    community_mod_notice: "Garis panduan dan moderasi komuniti berkuat kuasa. Kata-kata kasar disekat secara automatik.",
    community_post_detail_title: "Catatan komuniti",
    community_private_identity: "Identiti dirahsiakan",
    community_profile_identity: "Profil komuniti ONY",
    community_calm_image: "Imej menenangkan dikongsi",
    community_comments_title: "Komen",
    community_no_comments: "Belum ada komen. Tinggalkan kata-kata sokongan di bawah.",
    community_edit_comment_placeholder: "Sunting komen anda…",
    community_edit_reply_placeholder: "Sunting balasan anda…",
    community_reply_to: "Balas kepada",
    community_comment_as: "Komen sebagai",
    community_support_sent_to_you: "Sokongan Dihantar kepada Anda",
    community_my_node_desc: "Hanya mesej yang dihantar oleh ahli komuniti lain ke nod anda dipaparkan di sini.",
    community_current_glow: "Kilauan Emosi Semasa Anda",
    community_support_received: "Sokongan Diterima daripada Orang Lain",
    community_locate_globe: "Cari Nod Saya di Glob",
    community_msg_count: "mesej",

    // Subscription extra
    sub_free_tier: "Pelan Percuma",
    sub_current_plan: "Pelan Semasa",
    sub_free_price: "Percuma",
    sub_rm0: "RM0",
    sub_free_feat1: "Daftar masuk emosi harian tanpa had",
    sub_free_feat2: "Sokongan perbualan teras ONY",
    sub_free_feat3: "Refleksi kendiri Kubah Memori",
    sub_free_feat4: "Sumber krisis & talian bantuan penting",
    sub_free_feat5: "Akses penuh komuniti",
    sub_allowance_reached: "Had perbualan harian dicapai. Naik taraf ke Premium atau sambung esok. Sumber keselamatan kekal 100% percuma.",
    sub_continue_free: "Teruskan dengan Percuma",
    sub_payg_heading: "Bayar Apabila Perlu",
    sub_payg_active: "Premium Aktif",
    sub_payg_title: "Pas 3 Hari ONY",
    sub_payg_price: "RM5 / 3 hari",
    sub_payg_desc: "Akses Premium fleksibel bila-bila masa anda perlukan sokongan mendalam.",
    sub_payg_feat1: "Akses Premium segera selama 3 hari",
    sub_payg_feat2: "Pemperibadian & kedalaman AI dipertingkat",
    sub_payg_feat3: "Kesinambungan perbualan tanpa had",
    sub_payg_feat4: "Wawasan emosi mingguan lanjutan",
    sub_monthly_heading: "Pelan Bulanan",
    sub_monthly_active: "Langganan Aktif",
    sub_monthly_title: "ONY Premium",
    sub_monthly_price: "RM19.90 / bulan",
    sub_monthly_desc: "Teman Premium berterusan dengan semua ciri dibuka sepenuhnya.",
    sub_trial_hero_title: "Pilih yang paling sesuai untuk anda.",
    sub_trial_hero_desc: "Pelan Percuma sentiasa ada. Naik taraf bila-bila masa anda inginkan kesinambungan dan wawasan lebih mendalam.",
    sub_start_trial: "Mulakan Percubaan Percuma 3 Hari",
    sub_trial_title: "Percubaan Percuma 3 Hari",

    // Privacy & Account extra
    privacy_hero_title: "Data anda, kawalan anda.",
    privacy_hero_desc: "Refleksi, memori dengan kebenaran, dan daftar masuk dilindungi dengan selamat dan boleh disemak atau dipadam pada bila-bila masa.",
    privacy_what_used_title: "Apa yang mungkin digunakan",
    privacy_what_used_desc: "Personaliti pilihan, bahasa, memori aktif yang dipersetujui, dan konteks perbualan terkini dihantar dengan selamat bersama mesej anda.",
    privacy_ai_title: "Penyedia AI",
    privacy_ai_desc: "Balasan perbualan diproses melalui titik akhir Gemini API pelayan peribadi tanpa mendedahkan bukti kelayakan atau identiti peribadi anda.",
    privacy_less_id_title: "Kongsi kurang data peribadi",
    privacy_less_id_desc: "Elakkan nama yang tidak perlu, alamat, kad pengenalan, butiran kewangan, atau maklumat peribadi orang lain.",
    privacy_review_memories: "Semak memori tersimpan",
    privacy_view_logs: "Lihat Aktiviti Pangkalan Data & Log Sistem (.log)",
    privacy_export_archive: "Eksport arkib data saya",
    privacy_clear_memories: "Kosongkan memori tersimpan",
    privacy_delete_account: "Padam akaun dan semua data",
    privacy_confirm_delete_title: "Padam akaun secara kekal?",
    privacy_confirm_delete_desc: "Ini akan memadam profil pengguna, sejarah emosi, memori tersimpan, dan rekod sembang anda secara kekal dari pelayan kami.",
    privacy_confirm_btn: "Sahkan padam akaun saya",

    // About & Legal extra
    about_hero_title: "Langkah pertama yang lebih lembut.",
    about_hero_desc: "ONY ialah lapisan pertama yang penuh belas kasihan dan bebas tekanan untuk sokongan emosi harian, dicipta khas untuk belia Malaysia.",
    about_not_therapy: "Bukan terapi",
    about_not_diagnosis: "Bukan diagnosis",
    about_not_emergency: "Bukan rawatan kecemasan",
    about_built_care_title: "Dibina dengan Penuh Kasih di Malaysia",
    about_built_care_desc: "ONY direka untuk menyediakan teman yang prihatin dan peka budaya, hubungan komuniti yang menjaga privasi, serta peningkatan pantas kepada rawatan profesional apabila paling diperlukan.",
    legal_hero_title: "Maklumat jelas, sentiasa boleh diakses.",
    legal_hero_desc: "Baca komitmen kami terhadap privasi anda, kecerdasan buatan beretika, dan batasan keselamatan.",

    // Trusted Contacts extra
    trusted_phone_section: "Akaun & Telefon Kecemasan Anda",
    trusted_saved_phone: "Nombor kecemasan tersimpan",
    trusted_not_set: "Belum ditetapkan",
    trusted_edit_phone: "Sunting Telefon",
    trusted_add_phone: "Tambah Telefon",
    trusted_invite_link_title: "Jemput Rakan melalui Pautan",
    trusted_invite_link_desc: "Kongsi pautan ini dengan rakan. Apabila rakan mengetik pautan, mereka boleh memohon untuk menjadi kenalan kecemasan anda, dan anda boleh meluluskan atau menolak di sini.",
    trusted_share_link_btn: "Kongsi Pautan Jemputan",
    trusted_paste_link_toggle: "Ada pautan rakan? Tampal di sini",
    trusted_requests_section: "Permintaan untuk Kelulusan Anda",
    trusted_no_pending: "Tiada permintaan menunggu kelulusan anda pada masa ini.",
    trusted_accept_contact: "Terima sebagai Kenalan Kecemasan Saya",
    trusted_reject_contact: "Tolak",
    trusted_people_supported: "Individu yang Anda Sokong sebagai Kenalan Kecemasan",
    trusted_invite_directly: "Atau Jemput Terus mengikut E-mel / Nama",
    trusted_waiting_recipient: "Permintaan Menunggu · Menunggu Penerima",
    trusted_call_btn: "Panggil Kenalan",
    trusted_send_msg_btn: "Hantar Mesej",
    trusted_remove_btn: "Keluarkan kenalan dipercayai",
    trusted_invite_another: "Jemput Kenalan Lain",

    geo_detect_btn: "Kesan Lokasi Saya",
    geo_detecting: "Mengesan lokasi...",
    geo_located_success: "Lokasi berjaya dikesan",
    geo_permission_denied: "Akses lokasi ditolak atau tidak tersedia. Sila benarkan dalam tetapan pelayar.",
    geo_retry: "Cuba Semula Pengesanan",
    geo_clear: "Padamkan Lokasi",
    geo_approx_badge: "Wilayah Luas",
    geo_accuracy_notice: "Kawasan wilayah luas digunakan demi privasi. Alamat tepat tidak pernah dikongsi.",
    geo_denied_heading: "Akses Lokasi Ditolak atau Dinyahaktifkan",
    geo_denied_help_desc: "Anda boleh mencari atau memilih bandar atau kawasan anda di Malaysia dengan mudah untuk melihat jarak tepat dan pusat rawatan berdekatan.",
    geo_search_area_placeholder: "Cari bandar atau daerah (cth. Petaling Jaya, Pulau Pinang, Johor Bahru...)",
    geo_popular_areas: "Kawasan popular di Malaysia:",
    geo_how_to_enable: "Cara membenarkan lokasi dalam pelayar anda",
    geo_how_to_enable_steps: "Ketik ikon kunci 🔒 pada bar alamat pelayar > Tetapkan Lokasi ke 'Benarkan' > Ketik 'Cuba Semula Pengesanan'.",
    geo_manual_active_badge: "Kawasan Dipilih Secara Manual",
    geo_change_area: "Tukar Kawasan",
    geo_no_areas_found: "Tiada kawasan padanan ditemui. Cuba cari bandar utama atau negeri.",
    professional_nearest_tab: "Terdekat dengan Saya",
    professional_directions_btn: "Panduan Arah (Peta)",
    professional_call_btn: "Hubungi Sekarang",
    professional_details_btn: "Butiran Penuh",
    professional_nationwide_badge: "Seluruh Negara (24/7)",
    professional_emergency_tag: "Kecemasan 24/7",
    professional_walkin_tag: "Kemasukan Terus",
    professional_filter_state: "Tapis mengikut Negeri / Wilayah",
    professional_all_states: "Seluruh Malaysia",
    professional_search_prompt: "Cari nama klinik, hospital, kawasan, atau perkhidmatan...",
    professional_closest_first: "Disusun mengikut jarak GPS sebenar ke lokasi semasa anda",
    community_translate_btn: "Terjemah",
    community_translating: "Menterjemah…",
    community_show_original: "Lihat Asal",
    community_show_translation: "Lihat Terjemahan",
    community_translated_badge: "Diterjemah",
    community_fetch_transcript: "Lihat Transkripsi",
    community_hide_transcript: "Tutup Transkripsi",
    community_transcribing: "Mendapatkan teks suara…",
    community_voice_transcript: "Transkripsi Suara",
    community_translate_transcript: "Terjemah Teks Suara",
    profile_edit_title: "Edit Profil",
    profile_edit_sub: "Sesuaikan identiti dan penampilan peribadi anda",
    a11y_go_back: "Kembali",
    a11y_save_profile: "Simpan perubahan profil",
    saving: "Menyimpan...",
    alt_avatar_preview: "Pratonton Avatar",
    profile_upload_photo: "Muat Naik Foto",
    profile_choose_preset: "Pilih Preset",
    profile_name_placeholder: "cth. Nadia",
    profile_pronoun_placeholder: "cth. Lex",
    profile_name_helper: "Nama yang ONY gunakan semasa refleksi yang mesra.",
    profile_bio_placeholder: "Beberapa patah perkataan lembut tentang diri anda, perkara yang menenangkan anda, atau fokus semasa...",
    profile_age_under18: "Bawah 18 tahun",
    profile_age_not_say: "Tidak mahu menyebut",
    profile_pronoun_she: "she / her",
    profile_pronoun_he: "he / him",
    profile_pronoun_they: "they / them",
    profile_pronoun_custom: "Lain-lain...",
    profile_pronoun_input: "Masukkan ganti nama anda (cth. ze/zir)",
    profile_email_row: "Emel Akaun Berdaftar",
    companion_preset_title: "Pilih Preset Teman",
    companion_preset_sub: "Pilih lambang mesra untuk profil anda",
    profile_discard_changes: "Buang perubahan?",
    appearance_sub: "Mod tema, palet warna & saiz teks bacaan",
    section_theme_mode: "MOD TEMA",
    theme_mode_daylight: "Cahaya siang yang cerah & mesra",
    theme_mode_contrast: "Kontras yang tenang & menenangkan",
    section_chat_mode: "MOD PAPARAN SEMBANG",
    chat_mode_companion: "Paparan Teman",
    chat_mode_companion_sub: "Patung di tengah & gelembung percakapan",
    chat_mode_classic: "Sembang Klasik",
    chat_mode_classic_sub: "Rentetan mesej yang boleh tatal sepenuhnya",
    section_palette: "PALET WARNA MENENANGKAN",
    section_text_size: "SAIZ TEKS & KEBOLEHAKSESAN",
    appearance_text_scale: "Faktor skala teks",
    a11y_text_slider: "Peluncur skala saiz teks",
    appearance_preview_name: "Teman ONY",
    appearance_preview_time: "Baru sebentar",
    notifications_title: "Tetapan Pemberitahuan",
    notifications_sub: "Daftar masuk harian, waktu senyap & amaran",
    section_daily_checkin: "DAFTAR KESEJAHTERAAN HARIAN",
    notif_daily_label: "Peringatan Harian",
    notif_reminder_time: "Masa Peringatan",
    section_quiet_hours: "WAKTU SENYAP & TIDUR",
    notif_quiet_label: "Waktu Senyap",
    notif_sleep_from: "Masa Tidur (Dari)",
    notif_wake_until: "Masa Bangun (Hingga)",
    notif_quiet_bypass_note: "Amaran kenalan dipercayai kecemasan sentiasa melangkau waktu senyap demi keselamatan.",
    section_notif_categories: "KATEGORI PEMBERITAHUAN",
    notif_cat_reminders: "Peringatan & Refleksi",
    notif_cat_community: "Interaksi Komuniti",
    notif_cat_market: "Pasaran & Manfaat Kesihatan",
    notif_cat_system: "Sistem & Keselamatan",
    applock_enabled_toast: "Kunci Aplikasi diaktifkan dan dijamin dengan hash PIN!",
    applock_disabled_toast: "Kunci Aplikasi dilumpuhkan",
    applock_title: "Kunci Aplikasi & Keselamatan",
    applock_sub: "Lindungi diari peribadi dan sembang teman anda",
    section_security: "PERLINDUNGAN KESELAMATAN",
    applock_enable_label: "Aktifkan Kunci Aplikasi",
    section_passcode: "PIN KOD AKSES",
    applock_hashed_hint: "•••• (Dicincang secara kriptografi)",
    applock_enter_pin: "Masukkan PIN 4 Digit",
    applock_confirm_pin: "Sahkan PIN 4 Digit",
    section_biometric: "BUKA KUNCI BIOMETRIK",
    biometric_label: "Pengesahan Biometrik",
    section_lock_timeout: "LAMPAU MASA KUNCI",
    sound_title: "Bunyi & Haptik",
    sound_sub: "Isyarat audio, maklum balas sentuhan & kelantangan suara",
    section_sound_haptics: "MAKLUM BALAS SENTUHAN & AUDIO",
    sound_effects_label: "Kesan Bunyi",
    signin_title: "Kaedah log masuk yang dipautkan ke akaun ONY anda",
    section_signin_methods: "KAEDAH LOG MASUK AKTIF",
    signin_email_pw: "Emel & Kata Laluan",
    signin_not_set: "Belum ditetapkan",
    signin_google: "Akaun Google",
    signin_google_active: "Log masuk dengan Google aktif",
    signin_google_not_connected: "Tidak disambungkan",
    signin_updating: "Mengemas kini...",
    signin_connecting: "Menyambungkan...",
    delete_title: "Padam Akaun",
    delete_sub: "Pemadaman kekal dan tidak boleh diundur",
    delete_warning: "Amaran: Tindakan ini tidak boleh diundur",
    delete_item_journal: "Semua entri jurnal peribadi, foto, dan refleksi diari sulit",
    delete_item_mood: "Semua log mood harian dan laporan trend emosi mingguan",
    delete_item_memory: "Semua ingatan perbualan chatbot dan vault konteks AI yang disimpan",
    delete_item_community: "Semua mesej cahaya komuniti, siaran tanpa nama, dan pelukan",
    delete_item_vouchers: "Semua baucar kesihatan dan pas digital rakan yang dituntut",
    delete_erasing: "Memadam Data...",
    delete_cta: "Padam Akaun Saya Secara Kekal",
    delete_final_title: "Pengesahan Akhir",
    delete_password_label: "Sahkan Kata Laluan (jika diperlukan)",
    delete_password_placeholder: "Masukkan kata laluan anda",
    delete_erasing2: "Memadam...",
    delete_confirm_cta: "Ya, Padam Semua",
    export_title: "Eksport Data Saya",
    export_sub: "Muat turun sejarah kesihatan anda sepenuhnya",
    export_cta: "Muat Turun Arkib Kesihatan Peribadi",
    export_item_profile: "Metadata profil, tetapan & keutamaan",
    export_item_mood: "Daftar masuk mood harian & perbualan teman AI",
    export_item_journal: "Rak jurnal digital, buku, entri & pautan foto",
    export_item_vouchers: "Tuntutan baucar, pelengkapan toolkit & siaran komuniti",
    export_done: "✓ Arkib dimuat turun ke peranti anda!",
    feedback_general: "Pengalaman Umum",
    feedback_bug: " pepijat atau Glitch",
    feedback_send: "Hantar Maklum Balas",
    feedback_report: "Laporkan Masalah",
    feedback_ideas: "Kongsi idea atau refleksi",
    feedback_let_know: "Beritahu kami jika ada yang tidak berfungsi atau boleh diperbaiki.",
    feedback_screenshot: "Tangkapan Skrin (pilihan)",
    feedback_alt_screenshot: "Tangkapan skrin dilampirkan",
    feedback_attach: "Lampirkan Tangkapan Skrin",
    feedback_submit: "Hantar Maklum Balas",
    feedback_submit_report: "Hantar Laporan",
    legal_terms_title: "Terma Perkhidmatan",
    legal_terms_sub: "Perjanjian penggunaan dan garis panduan platform",
    legal_privacy_title: "Dasar Privasi",
    legal_privacy_sub: "PDPA Malaysia & keselamatan data pengguna",
    settings_default_name: "Ahli ONY",
    settings_header_default_sub: "Edit profil & keutamaan peribadi",
    settings_header_edit: "Edit",
    a11y_profile_tap_edit: "Profil: {name}. Ketik untuk edit profil.",
    profile_initials_btn: "Nama Awalan",
    profile_label_username: "Nama Paparan",
    profile_err_username_required: "Nama pengguna diperlukan",
    profile_err_username_min: "Nama pengguna mestilah sekurang-kurangnya 2 aksara",
    profile_err_username_max: "Nama pengguna mestilah paling banyak 30 aksara",
    profile_username_hint: "Dipaparkan pada siaran cahaya komuniti, tandatangan jurnal, dan ucapan teman (2-30 aksara).",
    profile_label_pref_name: "Nama Pilihan / Nama Panggilan (Pilihan)",
    profile_label_bio: "Bio & Nota Peribadi",
    profile_label_age: "Julat Umur (Pilihan)",
    profile_label_pronouns: "Ganti Nama (Pilihan)",
    profile_age_18_24: "18 - 24 tahun",
    profile_age_25_34: "25 - 34 tahun",
    profile_age_35_44: "35 - 44 tahun",
    profile_age_45: "45+ tahun",
    profile_keep_editing: "Teruskan Mengedit",
    profile_discard_btn: "Buang Perubahan",
    profile_discard_desc: "Terdapat perubahan profil yang belum disimpan. Keluar sekarang akan kehilankan semua suntingan anda.",
    profile_toast_image_only: "Sila pilih fail imej (PNG, JPG, WebP)",
    profile_toast_photo_selected: "Foto dipilih. Ketik Simpan untuk muat naik.",
    profile_toast_signin: "Sila log masuk untuk menyimpan profil anda.",
    profile_toast_saved: "Profil berjaya dikemas kini!",
    profile_toast_save_failed: "Tidak dapat menyimpan perubahan profil. Sila cuba lagi.",
    appearance_title: "Penampilan",
    theme_mode_light: "Cerah",
    theme_mode_dark: "Gelap",
    theme_mode_system: "Sistem",
    theme_mode_matches_device: "Sama seperti peranti anda ({mode})",
    appearance_chat_intro: "Pilih bagaimana ONY dipaparkan semasa berbual. Anda boleh tukar pada bila-bila masa tanpa kehilangan perbualan.",
    appearance_palette_note: "Setiap palet mempunyai varian cerah dan gelap yang ditala khas untuk keselesaan dan kebolehaksesan.",
    appearance_scale_small: "Kecil (85%)",
    appearance_scale_default: "Lalai (100%)",
    appearance_scale_large: "Besar (115%)",
    appearance_scale_xl: "XL (130%)",
    appearance_scale_name_small: "Kecil",
    appearance_scale_name_default: "Lalai",
    appearance_scale_name_large: "Besar",
    appearance_scale_name_extra_large: "Sangat Besar",
    appearance_tick_85: "85% (Kecil)",
    appearance_tick_100: "100% (Lalai)",
    appearance_tick_115: "115% (Besar)",
    appearance_tick_150: "150% (Maks)",
    appearance_live_preview: "PRATONTON BACAAN LANGSUNG",
    appearance_preview_text: "Hai! Saya di sini bersama anda. Tarik nafas perlahan—kita boleh perlahankan rentak dan refleksi mengikut rentak anda sendiri.",
    appearance_preview_mood: "Mood: Tenang & Berpusat",
    appearance_toast_mode: "Ditukar ke mod {mode}",
    appearance_toast_companion_mode: "Paparan sembang ditetapkan ke mod Teman",
    appearance_toast_classic_mode: "Paparan sembang ditetapkan ke mod sembang Klasik",
    appearance_toast_theme: "Tema ditetapkan ke {name}",
    appearance_toast_text_size: "Saiz teks ditetapkan ke {scale}",
    notif_daily_desc: "Terima peringatan lembut untuk merekod perasaan harian anda",
    notif_status_on_reminders: "Buka · peringatan dijadualkan",
    notif_status_off: "Tutup · dilumpuhkan",
    notif_quiet_desc: "Bisukan pemberitahuan bunyi bukan segera semasa rehat",
    notif_status_on_quiet: "Buka · waktu senyap aktif",
    notif_status_off_standard: "Tutup · amaran standard",
    notif_cat_reminders_desc: "Daftar masuk minda, gesaan diari & rehat pernafasan",
    notif_cat_community_desc: "Apabila orang lain memeluk atau mengomen siaran tanpa nama anda",
    notif_cat_market_desc: "Diskaun pelajar baharu & baucar rakan kesihatan",
    notif_cat_system_desc: "Keselamatan akaun, versi baharu & permintaan dipercayai",
    notif_status_on_active: "Buka · pemberitahuan aktif",
    notif_status_off_muted: "Tutup · dibisukan",
    applock_err_pin_digits: "PIN mestilah tepat 4 digit",
    applock_err_pin_mismatch: "PIN tidak sepadan",
    applock_pin_active: "Kod 4 Digit Aktif (Dijamin SHA-256)",
    applock_change_pin: "Tukar PIN",
    applock_enable_desc: "Perlukan kod atau pengesahan biometrik untuk membuka ONY",
    applock_status_on: "Buka · perlindungan kod aktif",
    applock_status_off: "Tutup · tidak berkunci",
    biometric_desc: "Buka kunci dengan Face ID, Touch ID atau cap jari",
    biometric_status_on: "Buka · buka kunci biometrik diaktifkan",
    biometric_status_off: "Tutup · kod sahaja",
    applock_timeout_immediately: "Serta-merta",
    applock_timeout_immediately_desc: "Kunci setiap kali bertukar aplikasi",
    applock_timeout_1min: "Selepas 1 minit",
    applock_timeout_1min_desc: "Tempoh tangguh singkat",
    applock_timeout_5min: "Selepas 5 minit",
    applock_timeout_5min_desc: "Tempoh tangguh lanjutan",
    sound_saved_toast: "Keutamaan bunyi & haptik disimpan",
    sound_haptic_toast: "Denyutan getaran haptik diaktifkan!",
    sound_haptic_unsupported: "Haptik tidak disokong oleh pelayar / perkakasan ini",
    sound_haptic_label: "Getaran Haptik",
    sound_haptic_desc: "Getaran sentuhan lembut apabila menekan butang utama",
    sound_haptic_status_on: "Buka · getaran diaktifkan",
    sound_haptic_status_off: "Tutup · dilumpuhkan",
    sound_effects_desc: "Bunyi loceng menenangkan apabila melengkapkan daftar masuk atau menyimpan nota jurnal",
    sound_status_on: "Buka · bunyi diaktifkan",
    sound_status_off: "Tutup · dibisukan",
    sound_test_vibration: "Uji Getaran",
    sound_test_vibration_desc: "Sahkan motor haptik peranti",
    sound_vibrate_now: "Getar Sekarang",
    section_voice_volume: "KELANTANGAN SUARA ONY",
    sound_volume_label: "Tahap Kelantangan Suara",
    a11y_volume_slider: "Peluncur kelantangan suara ONY",
    sound_volume_hint: "Mengawal kelantangan main balik bacaan untuk respons ONY dan refleksi audio.",
    section_ambient: "MUZIK AMBIEN MENENANGKAN",
    sound_ambient_title: "Pemain Landskap Bunyi Ambien",
    sound_ambient_sub: "Dengar hujan, anak sungai lembut, kafe lo-fi, atau mangkuk nyanyian Tibet",
    password_change_title: "Tukar Kata Laluan",
    password_change_sub: "Kemas kini kredensial akses akaun anda",
    password_err_google: "Akaun anda menggunakan log masuk Google. Uruskan kata laluan anda melalui akaun Google anda.",
    password_err_current_required: "Sila masukkan kata laluan semasa anda.",
    password_err_min: "Kata laluan baharu mestilah sekurang-kurangnya 6 aksara.",
    password_err_mismatch: "Kata laluan baharu tidak sepadan.",
    password_err_wrong: "Kata laluan semasa tidak betul.",
    password_err_weak: "Kata laluan baharu terlalu lemah. Guna sekurang-kurangnya 6 aksara.",
    password_err_relogin: "Sila log keluar dan log masuk semula sebelum menukar kata laluan.",
    password_err_generic: "Tidak dapat mengemas kini kata laluan.",
    password_toast_updated: "Kata laluan berjaya dikemas kini!",
    password_toast_no_email: "Tiada alamat emel dikaitkan dengan akaun ini.",
    password_toast_reset_sent: "Emel tetapan semula kata laluan dihantar ke {email}",
    password_toast_reset_failed: "Tidak dapat menghantar emel tetapan semula kata laluan.",
    password_label_current: "Kata Laluan Semasa",
    password_label_new: "Kata Laluan Baharu (min 6 aksara)",
    password_label_confirm: "Sahkan Kata Laluan Baharu",
    password_ph_current: "Masukkan kata laluan semasa",
    password_ph_new: "Masukkan kata laluan baharu",
    password_ph_confirm: "Taip semula kata laluan baharu",
    a11y_toggle_password: "Togol keterlihatan kata laluan",
    password_reset_hint: "Berdaftar untuk {email}. Terlupa kata laluan semasa?",
    password_reset_sending: "Menghantar emel tetapan semula...",
    password_reset_send: "Hantar emel tetapan semula kata laluan",
    password_updating: "Mengemas Kini Kata Laluan...",
    password_update_btn: "Kemas Kini Kata Laluan",
    signin_accounts_title: "Akaun Bersambung",
    signin_toast_google_off: "Akaun Google diputuskan",
    signin_toast_google_on: "Akaun Google disambungkan!",
    signin_toast_google_failed: "Tidak dapat mengemas kini sambungan Google.",
    signin_not_registered: "Belum berdaftar",
    signin_connected: "Bersambung",
    signin_disconnect: "Putuskan",
    signin_connect: "Sambungkan",
    signin_callout: "Akaun bersambung membolehkan anda log masuk merentas peranti sambil mengekalkan jurnal dan perbualan sulit Firestore anda disegerakkan.",
    delete_intro: "Memadam akaun anda akan terus dan kekal memadamkan semua rekod kesihatan peribadi yang disimpan dengan ONY:",
    delete_type_confirm: "Untuk sahkan pemadaman, taip DELETE di bawah:",
    delete_type_placeholder: "Taip \"DELETE\"",
    delete_final_desc: "Adakah anda benar-benar pasti? Akaun, diari sulit dan sejarah emosi anda akan dipadam kekal sekarang juga.",
    delete_err_reauth_pw: "Demi keselamatan, sila masukkan kata laluan akaun anda untuk sahkan pemadaman.",
    delete_err_reauth_popup: "Sila sahkan pengesahan semula dalam tetingkap timbul untuk memadam akaun anda.",
    delete_err_generic: "Tidak dapat memadam akaun pada masa ini.",
    export_request_btn: "Permintaan & Muat Turun Data",
    export_fetching: "Mendapatkan arkib Firestore...",
    export_intro: "ONY menghormati kedaulatan digital anda. Muat turun arkib JSON lengkap terus daripada rekod akaun Firestore anda.",
    export_toast_signin: "Sila log masuk untuk mengeksport arkib akaun anda.",
    export_toast_done: "Eksport data berjaya dimuat turun!",
    export_toast_failed: "Tidak dapat mengeksport data pengguna.",
    feedback_label_category: "Kategori",
    feedback_label_message: "Mesej",
    feedback_cat_companion: "Chatbot / Teman",
    feedback_cat_journal: "Jurnal & Diari Digital",
    feedback_cat_community_lights: "Cahaya Komuniti",
    feedback_cat_design: "Reka Bentuk & Kebolehgunaan",
    feedback_cat_other: "Fikiran Lain",
    feedback_cat_audio: "Masalah Audio / Muzik",
    feedback_cat_sync: "Masalah Penyegerakan atau Log Masuk",
    feedback_cat_visual: "Kecacatan Visual / Susun Atur",
    feedback_cat_crash: "Rosak atau Tidak Bertindak Balas",
    feedback_cat_other_issue: "Masalah Lain",
    feedback_ph_feedback: "Beritahu kami apa yang anda suka tentang ONY atau apa yang boleh menjadikan pengalaman anda lebih baik...",
    feedback_ph_report: "Sila huraikan apa yang tidak kena, langkah yang menyebabkannya, atau apa yang anda jangkakan...",
    feedback_remove: "Buang",
    feedback_sending: "Menghantar...",
    feedback_toast_image: "Sila pilih fail imej.",
    feedback_toast_message: "Sila masukkan mesej ringkas yang menerangkan pandangan anda.",
    feedback_toast_signin: "Sila log masuk untuk menghantar maklum balas atau laporan masalah.",
    feedback_toast_thanks: "Terima kasih! Maklum balas anda telah disimpan.",
    feedback_toast_reported: "Terima kasih atas laporan anda. Tiket anda telah direkodkan.",
    feedback_toast_failed: "Tidak dapat menghantar mesej anda. Sila cuba lagi.",
    terms_s1_title: "1. Tujuan Platform",
    terms_s1_body: "ONY ialah teman kesihatan emosi yang direka untuk menyokong golongan muda di Malaysia melalui daftar masuk perbualan refleksi, catatan diari peribadi, dan galakan rakan sebaya. ONY bukan peranti perubatan atau pembekal penjagaan kesihatan psikiatrik.",
    terms_s2_title: "2. Notis Bukan Kecemasan",
    terms_s2_body: "Jika anda atau seseorang yang anda kenali berada dalam bahaya teruk, mengalami pemikiran untuk membunuh diri, atau memerlukan campur tangan segera, sila hubungi talian krisis 24/7 tempatan seperti Befrienders KL (03-7627 2929) atau Talian Kasih (15999) dengan segera.",
    terms_s3_title: "3. Piawaian Komuniti",
    terms_s3_body: "Semua refleksi komuniti dan interaksi cahaya mestilah berpegang pada sikap mesra, hormat-menghormati, dan toleransi sifar terhadap gangguan, pendedahan maklumat peribadi, promosi mencederakan diri, atau ucap kebencian.",
    terms_s4_title: "4. Harta Intelek & Lesen",
    terms_s4_body: "Entri diari peribadi dan refleksi mood anda kekal menjadi hak milik eksklusif anda. ONY tidak menjual data pengguna.",
    privacy_s1_title: "1. Komitmen Perlindungan Data",
    privacy_s1_body: "ONY mematuhi Akta Perlindungan Data Peribadi Malaysia (PDPA 2010). Kami mengendalikan daftar mood emosi, entri diari, dan perbualan teman anda dengan kerahsiaan ketat dan keselamatan hujung-ke-hujung.",
    privacy_s2_title: "2. Apa yang Kami Kumpulkan",
    privacy_s2_body: "Kami mengumpulkan nama paparan dan emel yang anda pilih untuk berikan, keutamaan persona teman pilihan anda, serta entri diari sulit anda yang disimpan dalam subkoleksi pengguna terasing anda.",
    privacy_s3_title: "3. Tiada Perjualan Data",
    privacy_s3_body: "ONY tidak menjual, menyewakan atau menukar sejarah emosi, refleksi diari, atau trend daftar masuk anda kepada pengiklan atau broker data.",
    privacy_s4_title: "4. Hak Anda: Akses & Pemadaman",
    privacy_s4_body: "Anda mempunyai hak mutlak untuk mengeksport arkib data anda atau memohon pemadaman akaun sepenuhnya pada bila-bila masa melalui halaman Tetapan.",
    auth_invite_eyebrow: "Pautan Jemputan Kenalan Dipercayai",
    auth_invite_title: "{name} menjemput anda menjadi Kenalan Kecemasan mereka",
    auth_invite_lead: "Log masuk atau cipta akaun ONY untuk menghantar permohonan anda kepada {name}.",
    auth_err_valid_email: "Masukkan alamat emel yang sah.",
    auth_err_phone: "Sila masukkan nombor telefon yang sah untuk disimpan sebagai kenalan kecemasan.",
    auth_err_password_min: "Kata laluan mestilah sekurang-kurangnya 6 aksara.",
    auth_err_password_mismatch: "Kata laluan tidak sepadan.",
    auth_err_display_name: "Masukkan nama paparan dengan sekurang-kurangnya 2 aksara.",
    auth_err_emergency_phone: "Sila masukkan nombor telefon kecemasan yang sah.",
    auth_forgot_email_hint: "Masukkan emel yang dikaitkan dengan akaun anda.",
    auth_forgot_notice: "Pautan tetapan semula kata laluan telah dihantar ke {email}. Sila semak peti masuk anda.",
    auth_consent_footnote: "ONY komited terhadap keselamatan pengguna, kecerdasan buatan beretika, dan privasi data.",
    alt_ony_logo: "Logo rasmi ONY",
    alt_ony_mascot: "Maskot kucing rasmi ONY bersama daun hijau",
    admin_reports_title: "Laporan Penyederhanaan",
    admin_reports_sub: "Barisan admin sahaja · laporan terbuka",
    admin_checking: "Menyemak kebenaran admin…",
    admin_required_title: "Akses admin diperlukan",
    admin_required_desc: "Skrin ini hanya kelihatan kepada akaun dengan peranan admin.",
    admin_loading: "Memuatkan laporan…",
    admin_no_reports: "Tiada laporan terbuka",
    admin_all_clear: "Semua selamat buat masa ini.",
    admin_mark_reviewed: "Tanda telah disemak",
    admin_mark_actioned: "Tanda telah bertindak",
    admin_report_updated: "Laporan dikemas kini.",
    admin_report_failed: "Gagal mengemas kini laporan. Semak kebenaran admin anda.",
    admin_anonymous_note: "Pelapor kekal tanpa nama kepada pengguna yang dilaporkan.",
    a11y_clear_area_search: "Kosongkan carian kawasan",
    a11y_clear_search: "Kosongkan carian",
    a11y_select_mascot: "Pilih maskot teman",
    a11y_available_online: "Tersedia & dalam talian",
    a11y_pause_calming: "Jeda audio menenangkan",
    a11y_play_calming: "Main audio menenangkan",
    a11y_pause_voice: "Jeda mesej suara",
    a11y_play_voice: "Main mesej suara",
    a11y_pause_preview: "Jeda pratonton",
    a11y_play_preview: "Main pratonton",
    a11y_start_recording: "Mula merakam audio",
    a11y_stop_recording: "Hentikan rakaman audio",
    a11y_dismiss_notice: "Tutup notis",
    a11y_switch_keyboard: "Tukar ke papan kekunci taipan",
    a11y_memory_preview: "Pratonton memori",
    a11y_main_navigation: "Navigasi utama",
    a11y_open_maps: "Buka navigasi langsung dalam Google Maps",
    error_globe: "Globe komuniti menghadapi masalah",
    error_posts: "Siaran komuniti menghadapi masalah",
    error_node: "Skrin nod anda menghadapi masalah",
    error_back_garden: "Kembali ke taman",
    journal_a11y_clear_search: "Kosongkan carian",
    journal_a11y_filters_active: "Penapis aktif",
    journal_a11y_remove_date: "Buang penapis tarikh",
    journal_a11y_manage_shelf: "Urus rak",
    journal_a11y_more_options: "Pilihan lain",
    journal_reflection_vault: "Kubah Refleksi ONY",
    journal_a11y_photo: "Foto jurnal",
    journal_a11y_remove_photo: "Buang foto",
    journal_a11y_next_page: "Buka halaman seterusnya",
    journal_a11y_turn_page: "Tukar halaman",
    journal_a11y_bold: "Teks tebal",
    journal_a11y_italic: "Teks condong",
    journal_a11y_heading: "Format tajuk",
    journal_a11y_bullet: "Senarai bertitik",
    journal_a11y_quote: "Blok petikan",
    journal_a11y_attach: "Lampirkan foto",
    journal_a11y_prev_page: "Halaman sebelumnya",
    journal_a11y_index: "Buka indeks halaman",
    journal_a11y_page_next: "Halaman seterusnya",
    journal_a11y_close_cal: "Tutup kalendar",
    journal_a11y_prev_month: "Bulan sebelumnya",
    journal_a11y_next_month: "Bulan seterusnya",
    journal_a11y_has_entry: "Ada entri",
    journal_a11y_close_sheet: "Tutup helaian",
    journal_a11y_close_index: "Tutup indeks halaman",
    journal_a11y_close_modal: "Tutup modal",
    journal_a11y_enlarged: "Paparan diperbesar",
    journal_a11y_close_enlarged: "Tutup foto diperbesar",
    journal_a11y_close: "Tutup",
    app_error_partial: "Bahagian ONY ini menghadapi masalah tidak dijangka. Data anda selamat — tiada apa yang hilang.",
    common_error_title: "ONY menghadapi masalah tidak dijangka",
    common_error_desc: "Sesuatu tidak kena semasa memuatkan aplikasi. Data anda selamat.",
    root_error_clear_cache: "Kosongkan cache dan muat semula",
    root_error_clearing: "Membersihkan…",
    music_a11y_player: "Pemain audio menenangkan",
    music_a11y_prev: "Trek sebelumnya",
    music_a11y_next: "Trek seterusnya",
    music_a11y_pause: "Jeda muzik",
    music_a11y_play: "Main muzik",
    music_a11y_list: "Senarai landskap bunyi",
    music_a11y_close: "Tutup pemain audio",
    music_a11y_pause_track: "Jeda trek ini",
    music_a11y_play_track: "Main trek ini",
    music_tag_rain: "Pink Noise Tersaring · Titik Guntur",
    music_tag_piano: "Kord Rhodes Maj9 · Kehangatan Vinil",
    chat_a11y_reply_pages: "Halaman balasan",
    chat_suggested_starters: "Cadangan permulaan",
    chat_ony_typing: "ONY sedang menaip",
    chat_a11y_dismiss: "Tutup notis",
    chat_a11y_keyboard: "Tukar ke papan kekunci taipan",
    chat_a11y_speak: "Ketik untuk bercakap",
    chat_a11y_stop_speech: "Hentikan dan hantar pertuturan",
    chat_a11y_message_ony: "Mesej kepada ONY",
    chat_a11y_view_mode: "Mod paparan sembang",
    chat_a11y_organize: "Susun sembang automatik",
    voice_done_recording: "Rakaman selesai",
    phone_ph: "cth. +60 1X-XXX XXXX",
    logs_download_btn: "Muat turun fail .log standard",
    logs_refresh_btn: "Muat semula aliran log",
    logs_label_id: "ID:",
    logs_label_user: "Pengguna:",
    logs_label_platform: "Platform:",
    menu_section_account: "AKAUN",
    menu_account_sub: "Nama paparan, avatar, bio & ganti nama",
    menu_password_sub: "Kemas kini kredensial log masuk",
    menu_connected_sub: "Google, Apple & emel berdaftar",
    menu_section_preferences: "KEUTAMAAN",
    menu_appearance_sub: "Tema warna & peluncur saiz teks",
    menu_sound_sub: "Isyarat audio, getaran sentuhan & kelantangan suara",
    menu_section_privacy: "PRIVASI & KESELAMATAN",
    menu_applock_sub: "Kod PIN & pengesahan biometrik",
    menu_section_support: "SOKONGAN",
    menu_feedback_sub: "Kongsi idea dan refleksi dengan pasukan ONY",
    menu_report_sub: "Laporkan kerosakan, ralat penyegerakan atau masalah",
    menu_section_about: "TENTANG",
    menu_terms_sub: "Terma, syarat & peraturan platform",
    menu_privacy_sub: "PDPA Malaysia & piawaian privasi pengguna",
    menu_section_data: "DATA",
    menu_export_sub: "Muat turun arkib kesihatan peribadi lengkap",
    menu_delete_sub: "Padam akaun dan semua data secara kekal",
    menu_logout_sub: "Log keluar akaun ONY",
    menu_logout_title: "Log Keluar dari ONY?",
    menu_logout_desc: "Adakah anda pasti mahu log keluar? Anda perlu log masuk semula untuk mengakses diari sulit, daftar masuk, dan sembang teman anda.",
    menu_logout_cancel: "Batal",
    menu_logout_confirm: "Log Keluar",
    invite_paste_ph: "Tampal pautan https://.../?inviteTrusted=... di sini",
    invite_label_account: "Akaun ONY:",
    applock_screen_title: "Kunci Aplikasi ONY",
  },

  "中文": {
    // Navigation
    nav_chat: "倾诉",
    nav_memory: "记忆库",
    nav_community: "社区",
    nav_market: "精选好物",
    nav_profile: "我的",
    nav_chat_compact: "倾诉",
    nav_memory_compact: "记忆",
    nav_community_compact: "社区",
    nav_market_compact: "好物",
    nav_profile_compact: "我的",
    nav_chat_a11y: "倾诉伙伴",
    nav_memory_a11y: "记忆库",
    nav_community_a11y: "互助社区",
    nav_market_a11y: "精选好物",
    nav_profile_a11y: "个人中心",

    // Common UI
    common_save: "保存",
    common_cancel: "取消",
    common_back: "返回",
    common_done: "完成",
    common_submit: "提交",
    common_delete: "删除",
    common_edit: "编辑",
    common_report: "举报",
    common_block: "屏蔽",
    common_search: "搜索...",
    common_loading: "加载中...",
    common_close: "关闭",
    common_all: "全部",
    common_refresh: "刷新",
    common_copy: "复制链接",
    common_copied: "链接已复制到剪贴板",
    common_share: "分享",

    // Header & Top actions
    header_language: "语言",
    header_notifications: "消息通知",

    // Chat Screen
    chat_title: "ONY 情绪伙伴",
    chat_subtitle: "温和陪伴与日常情绪反思",
    chat_greeting_prefix: "你好",
    chat_greeting_question: "今天的心情还好吗？我在这里，随时倾听你的心声，绝不带有评判。",
    chat_input_placeholder: "写下你此刻的想法或感受...",
    chat_send_button: "发送",
    chat_thinking: "ONY 正在用心思考...",
    chat_voice_start: "点击麦克风说话",
    chat_voice_stop: "正在录音（点击发送）",
    chat_voice_listening: "正在倾听您的声音...",
    chat_clear_chat: "清空对话",
    chat_suggestions_label: "您可以从这里开始倾诉：",
    chat_mood_prompt: "今天的工作压力让我感到透不过气",
    chat_study_prompt: "想要缓解考试前的焦虑不安",
    chat_calm_prompt: "带我做一次简短的深呼吸放松练习",
    chat_grounding_prompt: "能不能帮我把一件复杂棘手的事拆成小步？",

    // Mood & Check-ins
    mood_modal_title: "每日心情记录",
    mood_modal_subtitle: "今天你的内心是怎样的色彩？",
    mood_question: "选择最贴合你此刻心境的光芒：",
    mood_great: "极好",
    mood_good: "不错",
    mood_okay: "平稳",
    mood_low: "低落",
    mood_difficult: "艰难",
    mood_note_label: "写下一两句想法（选填）",
    mood_note_placeholder: "是什么影响了你此刻的心情？...",
    mood_save_btn: "记录心情",
    mood_saved_toast: "今天的心情已温柔收录",
    mood_today_badge: "今日心情记录",
    mood_trends_title: "情绪轨迹",
    mood_trends_subtitle: "您的每周心情波动与陪伴洞察",

    // Memory Vault
    memory_title: "记忆库",
    memory_subtitle: "私密手帐书架与经授权的 AI 专属记忆",
    memory_add_btn: "添加记忆",
    memory_empty_title: "宝库正静候您的心声",
    memory_empty_desc: "保存个人边界、放松锚点或难忘时刻，让 ONY 在对话中更加懂你。",
    memory_card_active: "已启用",
    memory_card_inactive: "已暂停",
    memory_add_title: "存入经授权的专属记忆",
    memory_input_label: "记忆内容与感悟",
    memory_reason_label: "为何这对你很重要（选填）",
    memory_saved_toast: "回忆已安全加密保存在您的记忆宝库中",

    // Community
    community_title: "互助社区",
    community_subtitle: "温柔相连，共度人间悲欢",
    community_create_post: "发布心声",
    community_my_node: "您的匿名光点",
    community_node_tab_short: "我的光点",
    community_anonymous_member: "匿名成员",
    community_filter_all: "全部",
    community_filter_thoughts: "随想",
    community_filter_vent: "情绪树洞",
    community_filter_encouragement: "互相打气",
    community_like: "抱抱支持",
    community_comment: "留言",
    community_reply: "回复",
    community_send_support: "发送支持留言",
    community_voice_greeting: "温馨语音问候",
    community_post_placeholder: "在温暖安全的社区里匿名分享真实心声...",

    // Marketplace
    market_title: "发现精选",
    market_subtitle: "身心健康与合作商户礼遇",
    market_claim_voucher: "查看礼遇",
    market_voucher_validity: "有效期至",
    market_save_offer: "收藏礼遇",
    market_saved: "已收藏",
    market_expired: "已过期",
    market_no_matches: "没有符合搜索条件的礼遇",
    market_clear_filters: "清除筛选",

    // Profile & Settings
    profile_title: "个人中心",
    profile_subtitle: "专属于你的 ONY 体验",
    profile_settings_head: "设置与偏好",
    profile_menu_personalise: "伙伴与沟通偏好",
    profile_menu_personalise_sub: "语气、陪伴形象、语言与风格",
    profile_menu_monthly: "月度情绪月报",
    profile_menu_monthly_sub: "查看您的情绪起伏与自我关怀轨迹",
    profile_menu_trusted: "紧急信任联络人",
    profile_menu_notifications: "消息通知",
    profile_menu_privacy: "隐私与记忆控制",
    profile_menu_privacy_sub: "随时掌控自己的全部数据",
    profile_menu_logs: "活动与系统审计日志",
    profile_menu_logs_sub: "云端数据库审计流水与 .log 导出",
    profile_menu_legal: "法律与安全准则",
    profile_menu_legal_sub: "服务条款、隐私政策与危机处置标准",
    profile_menu_subscription: "会员方案",
    profile_menu_help: "危机求助与热线",
    profile_menu_help_sub: "马来西亚官方危机热线与专业心理机构",
    profile_menu_about: "关于 ONY",
    profile_menu_logout: "退出登录",

    // Personalise Screen
    personalise_title: "个性化定制 ONY",
    personalise_subtitle: "塑造陪伴聊天的语调与氛围",
    personalise_language: "应用与聊天语言",
    personalise_companion: "选择陪伴形象",
    personalise_persona: "沟通语调与性格",
    personalise_theme: "色彩主题",
    personalise_style: "对话风格偏好",
    personalise_response_length: "回复详略程度",
    personalise_save_toast: "个性化设置已保存并同步至数据库",

    // Notifications & Quiet Hours
    notif_title: "消息通知",
    notif_subtitle: "所有互动与动态提醒",
    notif_mark_all_read: "全部标为已读",
    notif_all_caught_up: "暂无未读消息",
    notif_unread: "条未读",
    notif_settings_title: "通知与免打扰设置",
    notif_settings_subtitle: "提醒偏好与静音时间",
    notif_quiet_hours: "🌙 免打扰时段",
    notif_quiet_hours_desc: "在睡眠或专注时段静音非紧急提醒。",
    notif_bedtime: "开始（入睡时段）",
    notif_wakeup: "结束（醒来时段）",
    notif_emergency_override: "紧急穿透：紧急信任人警报和危机求助资源将始终穿透免打扰时段，确保安全。",
    notif_categories_heading: "选择您想接收的通知类别",
    notif_save_btn: "保存通知偏好",
    notif_saved_toast: "通知偏好与免打扰时段已成功保存",

    // Safety & Crisis
    safety_title: "紧急即时支持",
    safety_subtitle: "我们首先关注您的生命安全",
    safety_sorry_heading: "看到你承受着这样的痛苦，我感到非常难过。",
    safety_lead: "你不需要独自承受这一切。我想帮助你立刻联系能够及时响应并帮助你的人。",
    safety_immediate_question: "你现在是否处于即刻的危险之中？",
    safety_immediate_desc: "包括是否有伤害自己的计划、手边是否有危险工具，或感到此刻可能采取行动。",
    safety_yes_danger: "是的，我需要即刻紧急救援",
    safety_no_support: "没有生命危险，但我需要支持倾听",
    safety_call_999: "拨打 999（急救报警热线）",
    safety_emergency_services: "马来西亚紧急救援热线",
    safety_healline_15555: "Talian HEAL 15555（马来西亚卫生部 24/7 心理辅导专线）",
    safety_befrienders: "吉隆坡心灵扶助会 Befrienders（03-7627 2929 免费倾听）",
    safety_contact_trusted: "联系我信任的亲友",
    safety_disclaimer: "ONY 是 AI 情绪陪伴工具，不能代替人类医疗与紧急危机救援。如遇生命危险，请立即拨打 999 或 Talian HEAL 15555。",

    // Activity & System Logs
    logs_title: "活动与系统审计日志",
    logs_subtitle: "生产级数据库审计流水",
    logs_hero_desc: "实时展示系统安全事件、身份验证记录、危机升级和系统关键操作。",
    logs_export_log_btn: "导出 .log 文件",
    logs_export_json_btn: "导出 .json 文件",
    logs_diagnostic_btn: "+ 写入一条诊断测试日志",
    logs_search_placeholder: "搜索操作、消息或用户...",
    logs_total_events: "条日志记录",
    logs_database_instance: "数据库实例",

    // Extended screens
    report_title: "月度情绪月报",
    report_subtitle: "您的情绪起伏与自我关怀轨迹",
    trusted_title: "紧急信任联络人",
    trusted_subtitle: "紧急守护圈与危机响应",
    privacy_title: "隐私与记忆控制",
    privacy_subtitle: "数据完全由您掌控",
    about_title: "关于 ONY",
    about_subtitle: "专属于您的隐私情绪健康伙伴",
    guidelines_title: "社区公约与安全准则",
    guidelines_subtitle: "友善、私密、相互扶持",
    sub_title: "会员与通行证",
    sub_subtitle: "平价方案、学生特惠与灵活通行证",

    // Onboarding
    onboarding_welcome_eyebrow: "欢迎来到",
    onboarding_welcome_title: "ONY",
    onboarding_welcome_lead: "一个让您慢下来、倾诉心声、感受陪伴的温暖港湾。",
    onboarding_meet_eyebrow: "遇见 ONY",
    onboarding_meet_title: "您的无压力温暖伴侣",
    onboarding_meet_lead: "ONY 是您日常情绪支持的温和起点，始终贴合您的个人节奏。",
    onboarding_companion_eyebrow: "定制您的 ONY",
    onboarding_companion_title: "选择您的 ONY 伴侣外观",
    onboarding_companion_lead: "选择让您感到舒适的形象外观。伴侣的名字始终为 ONY。",
    onboarding_theme_eyebrow: "您的宁静空间",
    onboarding_theme_title: "选择一个让您感到安心舒适的界面主题",
    onboarding_theme_lead: "选择视觉色彩。此设置将应用于全局，后续可随时调整。",
    onboarding_sound_eyebrow: "可选环境白噪音",
    onboarding_sound_title: "开启宁静环境音",
    onboarding_sound_lead: "聆听舒缓的环境氛围音效。您可以随时暂停或切换。",
    onboarding_sound_continue_without: "静音直接继续",
    onboarding_personalise_eyebrow: "个性化 ONY",
    onboarding_personalise_title: "什么样的互动最能帮助您？",
    onboarding_personalise_lead: "选择 ONY 的沟通风格、常用语言与您关心的日常话题。",
    onboarding_boundaries_eyebrow: "清晰的服务边界",
    onboarding_boundaries_title: "陪伴倾诉，非医疗诊疗",
    onboarding_boundaries_lead: "ONY 提供基于人工智能的情绪陪伴与自愈资源。它不是心理学家、执业治疗师、诊断工具或紧急救援服务。",
    onboarding_boundaries_tag1: "非心理治疗",
    onboarding_boundaries_tag2: "不做医学诊断",
    onboarding_boundaries_tag3: "非紧急急救",
    onboarding_boundaries_ack: "我已理解 ONY 的定位及服务局限。",
    onboarding_privacy_eyebrow: "您的隐私安全",
    onboarding_privacy_title: "ONY 应该记住哪些对话记忆？",
    onboarding_privacy_lead: "您始终享有完全控制权。可随时查看、暂停或删除任何记忆条目。",
    onboarding_privacy_allow_title: "允许保留有益记忆",
    onboarding_privacy_allow_desc: "ONY 会妥善保存您分享的有益上下文。",
    onboarding_privacy_control_title: "由我自主确认每条记忆",
    onboarding_privacy_control_desc: "在存储任何信息前先向我询问确认。",
    onboarding_complete_eyebrow: "准备就绪",
    onboarding_complete_title: "进入 ONY",
    onboarding_complete_lead: "开启温暖共情的陪伴对话、每日心情打卡与实用的身心健康指南。",
    onboarding_btn_continue: "继续",
    onboarding_btn_enter: "开启 ONY",

    // Profile Language Selector
    profile_lang_selector_title: "应用语言",
    profile_lang_selector_desc: "切换整个应用的界面与交互语言",
    profile_lang_current: "当前语言",

    // Extra Chat & Voice
    chat_safety_protocols: "安全干预机制",
    chat_resources: "心理工具箱",
    chat_chats_btn: "对话历史",
    chat_voice_on: "语音播报开启",
    chat_voice_off: "语音播报关闭",
    chat_mood_reminder: "您今天尚未记录每日心情打卡。",
    chat_mood_checkin_btn: "去打卡",
    chat_memory_active_badge: "记忆功能开启 · 您享有完全控制",
    chat_memory_paused_badge: "记忆共享已暂停 · 您享有完全控制",
    chat_view_btn: "查看",
    chat_ai_notice: "AI 回复仅供参考 · 并非医疗诊断或专业处方",
    chat_limit_title: "已达到免费消息额度上限",
    chat_limit_desc: "您已用完当前的免费消息条数。请选择订阅计划或开启试用以继续与 ONY 畅聊。",
    chat_limit_unlock_btn: "查看订阅计划并解锁",
    chat_mode_voice: "语音",
    chat_mode_text: "文字",
    chat_voice_tap_mic: "点击麦克风开始说话",
    chat_voice_listening_speak: "正在倾听… 请对着麦克风说话",
    chat_voice_ready_send: "正在倾听… 讲完点击发送",
    chat_voice_sent: "消息已发送",
    chat_voice_processing: "正在识别处理语音",
    chat_voice_sub_idle: "ONY 会实时倾听并转写文字",
    chat_voice_sub_listening: "按您自然的语速诉说即可",
    chat_voice_send_btn: "发送给 ONY",

    // Extra Community
    community_zoom_in: "放大视图",
    community_zoom_out: "缩小视图",
    community_back_world: "重置为全球",
    community_tab_globe: "星球罗盘",
    community_tab_posts: "心情社区",
    community_tab_mine: "我的帖子",
    community_tab_saved: "已保存",
    community_empty_mine: "您还没有发布过帖子。去社区分享点什么吧。",
    community_empty_saved: "还没有保存的帖子。点击帖子上的保存图标即可收藏到这里。",
    community_edit_post_title: "编辑帖子",
    community_edit_post_body: "更新您的帖子 —— 所有人都会看到最新版本。",
    community_edit_save: "保存修改",
    community_edit_cancel: "取消",
    community_edit_toast: "帖子已更新",
    community_discoverable_eyebrow: "公开漫游星标 · 严格匿名",
    community_you_node: "您",
    community_your_light: "您在星系中的微光",
    community_view_support_sent: "查看收到的温暖祝福",

    // Extra Marketplace & Voucher
    market_nearby_eyebrow: "身心疗愈 · 触手可及",
    market_hero_title: "为自己留一刻舒展的空间。",
    market_hero_desc: "合作商户礼遇、静心疗愈空间与本地专业健康目录。",
    market_search_placeholder: "搜索合作机构或专属优惠",
    market_wellness_vouchers: "身心关爱卡券",
    market_view_all: "查看全部",
    market_prof_banner_title: "寻找附近的专业心理与医疗机构",
    market_prof_banner_desc: "注册诊所、MENTARI 心理健康中心及注册辅导咨询师",
    voucher_details_title: "卡券详情",
    voucher_partner_offer: "疗愈商户专属礼遇",
    voucher_terms_title: "使用条款与规则",
    voucher_redeem_btn: "保存礼遇编号",
    voucher_ready_title: "礼遇已保存！",
    voucher_ready_subtitle: "合作商户兑换参考凭证",
    voucher_ready_eyebrow: "您的礼遇兑换编号已保存",
    voucher_done_btn: "完成",

    // Language Preferences Screen
    profile_menu_language: "语言偏好设置",
    profile_menu_language_sub: "选择您偏好的应用语言",
    language_screen_title: "语言偏好设置",
    language_screen_subtitle: "应用界面与陪伴对话语言",
    language_screen_desc: "选择您的首选语言",
    language_sync_notice: "您的语言偏好将同步存储在云端个人资料中，下次打开应用时自动恢复。",
    language_en_note: "Full app interface and conversational companion in English",
    language_bm_note: "Antara muka penuh dan perbualan dalam Bahasa Melayu",
    language_zh_note: "完整的简体中文应用界面与中文陪伴对话",

    // Auth Flow
    auth_welcome_eyebrow: "欢迎来到 ONY",
    auth_welcome_title: "从你开始的温柔空间。",
    auth_welcome_lead: "随你节奏的私密反思、温暖倾听与实用支持。",
    auth_create_account: "创建账号",
    auth_login: "登录",
    auth_continue_guest: "以访客身份继续（仅本地）",
    auth_guest_hint: "登录后可将您的反思、心情打卡和个性化设置安全保存在云端。",
    auth_login_title: "登录 ONY",
    auth_login_lead: "您的专属空间受安全加密保护。",
    auth_register_title: "创建 ONY 账号",
    auth_register_lead: "开启属于您的旅程，享受私密反思与安全云端备份。",
    auth_forgot_title: "重置密码",
    auth_forgot_lead: "我们将向您的邮箱发送安全的密码重置链接。",
    auth_email_label: "电子邮箱",
    auth_password_label: "密码",
    auth_confirm_password_label: "确认密码",
    auth_email_placeholder: "例如：you@example.com",
    auth_password_placeholder: "至少 6 个字符",
    auth_phone_placeholder: "例如：+60 12-345 6789",
    auth_confirm_password_placeholder: "再次输入密码",
    auth_continue_google: "使用 Google 继续",
    auth_name_placeholder: "例如：Nadia",
    auth_bio_placeholder: "写几句关于自己的话、让您安心的事物，或当前的关注点。",
    auth_error_google_cancelled: "Google 登录已取消。您可以随时重试。",
    auth_error_network: "网络错误，请检查您的连接。",
    auth_phone_label: "手机号码（用于紧急联系人备份）",
    auth_forgot_password_btn: "忘记密码？",
    auth_send_reset_btn: "发送重置链接",
    auth_sending_reset: "正在发送重置链接...",
    auth_name_stage_title: "ONY 应该如何称呼您？",
    auth_name_stage_lead: "设置您喜欢的称呼，并确认您的紧急联系电话。",
    auth_name_label: "显示昵称",
    auth_consent_title: "了解 ONY 的角色与边界。",
    auth_consent_lead: "ONY 是一个基于 AI 的日常情感支持与反思伙伴。它不是心理学家、心理治疗师、临床诊断工具或紧急医疗服务。",
    auth_consent_agree: "我已阅读并接受服务条款和隐私政策，理解 ONY 的定位与安全边界。",
    auth_create_space_btn: "接受并开启空间",
    auth_creating_space: "正在为您创建专属空间...",
    auth_disclaimer_btn: "免责声明与边界",
    auth_terms_btn: "服务条款",
    auth_privacy_btn: "隐私政策",
    auth_crisis_btn: "危机救助资源",
    auth_secure_badge: "私密加密保护",

    // Personalise Options
    personalise_style_reflective: "反思启发",
    personalise_style_practical: "实用行动",
    personalise_style_mix: "两者兼顾",
    personalise_len_short: "简短精炼",
    personalise_len_balanced: "适中平衡",
    personalise_len_detailed: "详细深入",
    personalise_memories_toggle: "关联记忆使用",
    personalise_memories_desc: "允许 ONY 引用记忆库中的有效记忆。",

    // Common UI extra
    common_retry: "重试",
    common_dismiss: "忽略",
    common_undo: "撤销",
    common_you: "你",
    common_edited: "已编辑",
    common_optional: "可选",
    common_play: "播放",
    common_pause: "暂停",
    common_active: "生效中",
    common_syncing: "同步中…",

    // Chat action chips & Voice extra
    chat_action_get_help: "立即获取帮助",
    chat_action_find_support: "寻找专业支持",
    chat_action_contact_trusted: "联系紧急信任联系人",
    chat_action_view_resources: "打开心理工具箱",
    chat_action_remember_this: "记住这件事",
    chat_action_saved_vault: "已保存至您的记忆宝库。",
    chat_action_try_calming: "尝试舒缓练习",
    chat_action_breathing: "深呼吸练习",
    chat_action_calming_music: "舒缓音乐",
    chat_action_study_plan: "制定学习计划",
    chat_action_take_break: "短暂休息",
    chat_action_talk_about_it: "聊聊这件事",
    chat_action_find_jobs: "寻找适合机会",
    chat_action_job_prefs: "设置职场偏好",
    chat_action_tell_more: "多跟我说说",
    chat_action_help_reflect: "帮我梳理反思",
    chat_voice_quick_prompts: "快速语音提示词：",
    chat_voice_prompt_overwhelmed: "今天感觉有些不知所措",
    chat_voice_prompt_breathing: "带我做一次深呼吸放松",
    chat_voice_prompt_talk: "我想聊聊心里的感受",
    chat_voice_try_mic_again: "重试麦克风",
    chat_voice_session_privacy: "语音仅保留在本次会话中",
    chat_voice_listen: "收听 ONY 语音",
    chat_voice_stop_speaking: "停止朗读",

    // Mood & Check-ins extra
    mood_saved_today_title: "今日心晴已记录",
    mood_saved_today_desc: "您今天的心晴已安全保存到数据库。明天欢迎继续来进行每日记录。",
    mood_view_history: "查看心晴历史",
    mood_back_chat: "返回对话",
    mood_right_now: "此时此刻",
    mood_scale_hint: "选择最贴近当下感受的心晴。每日记录一次并安全存入您的个人历史。",
    mood_select_prompt: "选择一种心情以继续。",
    mood_review_previous: "查看过往心晴记录",
    mood_complete_banner: "今日心晴已完成",
    mood_most_recent: "最近一次记录",
    mood_today_label: "今天",
    mood_empty_title: "暂无心晴记录",
    mood_empty_desc: "完成一次每日记录后，您的心晴轨迹将显示在此处。",
    mood_daily_checkins: "每日心晴记录",
    mood_days_saved: "天已记录",
    mood_day_saved: "天已记录",
    mood_recent_pattern: "近期情绪走势",
    mood_pattern_disclaimer: "仅对您的每日记录作简明展示，非临床医学评估。",
    mood_need_three: "至少需要 3 天的心晴记录方可展示趋势图。",
    mood_firestore_disclaimer: "每日心晴记录均安全保存。您可随时切换右侧开关选择是否纳入月度回顾。",

    // Memory Vault extra
    memory_search_placeholder: "搜索记忆...",
    memory_vault_control: "掌控在您手中",
    memory_vault_heading: "ONY 记住的内容",
    memory_vault_desc: "可随时暂停、编辑或删除。更改将直接应用到未来的对话中。",
    memory_saved_section: "已保存的记忆",
    memory_clear_all: "清空全部",
    memory_cleared_toast: "已清空所有记忆",
    memory_deleted_toast: "记忆已删除",
    memory_updated_toast: "记忆已更新",
    memory_added_toast: "记忆已添加至您的宝库",
    memory_why_remembers: "ONY 记住这个是因为…",
    memory_privacy_controls: "记忆隐私控制",
    memory_ask_before_saving: "保存前询问",
    memory_ask_saving_desc: "开启后，未经您的明确确认，ONY 绝不会自动记录或沉淀任何对话记忆。",
    memory_ephemeral_notice: "纯净即时模式：关闭后，ONY 在对话中绝不读取或引用任何宝库记忆。",
    memory_pause_all: "暂停全部记忆",
    memory_resume_all: "恢复全部记忆",
    memory_paused_all_toast: "已在对话中暂停使用全部记忆",
    memory_resumed_all_toast: "已在对话中恢复使用全部记忆",
    memory_export_btn: "导出宝库归档 (.json)",
    memory_export_toast: "记忆宝库已成功导出",
    memory_clear_confirm_title: "确认清空所有已保存记忆？",
    memory_clear_confirm_desc: "这将从记忆宝库与安全云端中彻底删除您的全部偏好与反思记录，操作无法撤销。",
    memory_ask_saving_on_badge: "需手动确认",
    memory_ask_saving_off_badge: "允许适时自动辅助",
    memory_edit_title: "编辑记忆",
    memory_add_sub: "只保存对您有帮助的事项",
    memory_hero_title: "由您决定保留什么。",
    memory_hero_desc: "仅当下方开关开启时，ONY 才会在交流中使用此条记忆。",
    memory_kind_text: "文字记忆",
    memory_kind_image: "图像记忆",
    memory_what_should_remember: "希望 ONY 记住什么？",
    memory_caption_label: "说明文字（可选）",
    memory_text_placeholder: "例如：当我听舒缓音乐时会更容易平静下来。",
    memory_image_placeholder: "一次让我感到内心安宁的散步。",
    memory_category_label: "分类",
    memory_allow_use: "允许 ONY 在对话中使用",
    memory_allow_use_sub: "应用于后续与伙伴的日常对话中。",
    memory_save_btn: "保存记忆",
    memory_select_image: "选择一张图片",
    memory_select_image_sub: "从相册中附加一张舒缓心情的照片",
    memory_change_image: "点击更换图片",

    // Community extra
    community_globe_pan_hint: "拖动以旋转 · 点击“你”查看收到的温暖留言",
    community_nodes_count: "个公开闪烁节点",
    community_someone_here: "有人在这里",
    community_mood_higher: "心情舒畅",
    community_mood_okay: "平静如常",
    community_mood_lower: "情绪低落",
    community_mood_none: "未记录心晴",
    community_guidelines_btn: "社区公约",
    community_appear_globe: "在星球上显示我的光芒",
    community_appear_globe_desc: "关闭后，您的匿名光芒将从星球视图中隐去。",
    community_receive_support: "接收来自伙伴的善意留言",
    community_receive_support_desc: "开启后，其他社区成员可以向您的光芒节点发送匿名鼓励。",
    community_regional_discovery: "宽泛区域发现",
    community_regional_desc: "ONY 严密保护您的隐私。我们仅使用宽泛的省州或大区，绝不收集精准 GPS 地址。",
    community_enable_area: "启用宽泛区域",
    community_manual_area: "手动填写地区",
    community_set_area: "设置地区",
    community_area_placeholder: "例如：吉隆坡、槟城、新山",
    community_safety_note: "所有成员与留言均为匿名安全传递，光芒节点绝不暴露现实真实住址。",
    community_posts_heading: "温柔分享，彼此陪伴。",
    community_back_globe: "返回星球",
    community_search_posts: "搜索帖子或主题...",
    community_post_live: "您的分享已发布",
    community_post_live_desc: "感谢您的真诚倾诉。帖子已在社区动态中呈现。",
    community_return_feed: "返回社区",
    community_create_post_title: "发布分享",
    community_create_post_sub: "按自己的步调，传递善意与真诚",
    community_post_as: "发布身份",
    community_my_profile: "我的 ONY 资料",
    community_format: "格式",
    community_text: "文字",
    community_image: "配图",
    community_voice: "语音",
    community_title_label: "标题",
    community_title_placeholder: "想和大家分享些什么？",
    community_body_label: "正文内容",
    community_body_placeholder: "写下此刻所思所想...",
    community_record_voice: "录制语音消息",
    community_record_hint: "请对着麦克风轻声录制",
    community_voice_ready: "语音录制完成",
    community_re_record: "重录",
    community_quick_audio: "快捷录音样本",
    community_mod_notice: "社区公约与智能风控实时生效。辱骂或违规内容将被自动拦截。",
    community_post_detail_title: "社区动态详情",
    community_private_identity: "身份严格保密",
    community_profile_identity: "ONY 社区资料",
    community_calm_image: "分享舒缓心情的图片",
    community_comments_title: "评论",
    community_no_comments: "暂无评论。欢迎在下方留下暖心善意的话语。",
    community_edit_comment_placeholder: "修改您的评论…",
    community_edit_reply_placeholder: "修改您的回复…",
    community_reply_to: "回复",
    community_comment_as: "以该身份发表评论：",
    community_support_sent_to_you: "给您的善意留言",
    community_my_node_desc: "此处仅展示其他社区伙伴发送给您节点的温暖问候。",
    community_current_glow: "您当前的心情光芒",
    community_support_received: "已收到的温暖鼓励",
    community_locate_globe: "在星球上定位我的节点",
    community_msg_count: "条留言",

    // Subscription extra
    sub_free_tier: "免费基础版",
    sub_current_plan: "当前计划",
    sub_free_price: "免费",
    sub_rm0: "RM0",
    sub_free_feat1: "无限次每日心晴记录",
    sub_free_feat2: "核心 ONY 温暖倾诉支持",
    sub_free_feat3: "记忆宝库个人自我反思",
    sub_free_feat4: "核心危机救助热线与急救通道",
    sub_free_feat5: "完整无碍的互助社区接入",
    sub_allowance_reached: "今日免费对话额度已用完。升级至高级版或明日继续倾诉。急救与安全资源始终 100% 免费。",
    sub_continue_free: "继续使用免费版",
    sub_payg_heading: "按需随充随用",
    sub_payg_active: "高级特权生效中",
    sub_payg_title: "ONY 3天灵活通行证",
    sub_payg_price: "RM5 / 3天",
    sub_payg_desc: "考前或压力倍增期，随时获取深度的即时陪伴支持。",
    sub_payg_feat1: "即刻开启 3 天完整特权",
    sub_payg_feat2: "深度 AI 共情理解与长文对话",
    sub_payg_feat3: "无上限持续对话流",
    sub_payg_feat4: "高级情绪走势分析洞察",
    sub_monthly_heading: "月度订阅计划",
    sub_monthly_active: "已订阅会员",
    sub_monthly_title: "ONY 尊享会员",
    sub_monthly_price: "RM19.90 / 月",
    sub_monthly_desc: "持续无间断的心灵伴侣，畅享全套功能。",
    sub_trial_hero_title: "选择最契合您节奏的心灵陪伴。",
    sub_trial_hero_desc: "免费版始终对您敞开。无论何时需要更深度的洞察，随时轻松升级。",
    sub_start_trial: "开启 3 天免费试用",
    sub_trial_title: "3天免费试用",

    // Privacy & Account extra
    privacy_hero_title: "您的数据，全由您掌控。",
    privacy_hero_desc: "所有感悟记录、授权记忆和心晴历程均受严密加密保护，随时可查阅或删除。",
    privacy_what_used_title: "可能引用的信息",
    privacy_what_used_desc: "您所选的角色风格、语言、经过您授权的记忆片段以及短期上下文会安全附带在消息中。",
    privacy_ai_title: "AI 计算与服务边界",
    privacy_ai_desc: "对话由私密安全的服务端 Gemini API 驱动处理，绝不泄露您的凭据或现实身份识别。",
    privacy_less_id_title: "建议隐去个人敏感信息",
    privacy_less_id_desc: "请尽量避免输入真实姓名、详细住址、身份证号、银行账户等他人或个人隐私。",
    privacy_review_memories: "查看已保存的记忆",
    privacy_view_logs: "查看数据库活动与系统日志 (.log)",
    privacy_export_archive: "导出我的完整数据归档",
    privacy_clear_memories: "清空已保存的记忆",
    privacy_delete_account: "注销账号并抹除所有数据",
    privacy_confirm_delete_title: "确定永久注销此账号？",
    privacy_confirm_delete_desc: "此操作将从我们的安全服务器中永久抹除您的个人资料、心情记录、记忆宝库和全部聊天存档。",
    privacy_confirm_btn: "确认永久删除我的账号",

    // About & Legal extra
    about_hero_title: "迈出更轻柔的第一步。",
    about_hero_desc: "ONY 是专为马来西亚青年群体打造的无压力温暖伙伴，为日常情绪提供贴心倾听与第一道支持防线。",
    about_not_therapy: "非心理治疗",
    about_not_diagnosis: "非医学诊断",
    about_not_emergency: "非急救通道",
    about_built_care_title: "用心倾注 · 植根马来西亚",
    about_built_care_desc: "ONY 融合本土文化关怀与严密隐私防护，提供温暖有爱的情感倾听，并在需要时快速指引专业救助机构。",
    legal_hero_title: "清晰透明，随时可阅。",
    legal_hero_desc: "了解我们对隐私保护、负责任人工智能准则及安全边界的郑重承诺。",

    // Trusted Contacts extra
    trusted_phone_section: "您的账号与紧急联系电话",
    trusted_saved_phone: "已保存的紧急电话",
    trusted_not_set: "尚未设置",
    trusted_edit_phone: "修改号码",
    trusted_add_phone: "添加号码",
    trusted_invite_link_title: "通过链接邀请密友",
    trusted_invite_link_desc: "将此链接分享给好友。好友点击链接后可申请成为您的紧急联系人，您可以在此处随时接受或拒绝。",
    trusted_share_link_btn: "分享邀请链接",
    trusted_paste_link_toggle: "已有好友的邀请链接？点击在此粘贴",
    trusted_requests_section: "等待您审核的申请",
    trusted_no_pending: "目前没有等待您审核的申请。",
    trusted_accept_contact: "接受设为我的紧急联系人",
    trusted_reject_contact: "拒绝",
    trusted_people_supported: "您作为紧急联系人守护的朋友",
    trusted_invite_directly: "或通过账号邮箱/昵称直接邀请",
    trusted_waiting_recipient: "申请已发出 · 等待对方接受",
    trusted_call_btn: "拨打电话",
    trusted_send_msg_btn: "发送短信/信息",
    trusted_remove_btn: "解除紧急联系人关联",
    trusted_invite_another: "邀请其他紧急联系人",

    geo_detect_btn: "检测我的位置",
    geo_detecting: "正在定位中...",
    geo_located_success: "已成功定位您的区域",
    geo_permission_denied: "位置权限被拒绝或不可用。请在浏览器或设备设置中开启定位权限。",
    geo_retry: "重新检测",
    geo_clear: "清除位置",
    geo_approx_badge: "宽泛大区",
    geo_accuracy_notice: "仅使用宽泛大区以保护隐私，绝不收集或公开精确门牌地址。",
    geo_denied_heading: "定位权限被拒绝或未开启",
    geo_denied_help_desc: "您可以直接搜索或选择您所在的马来西亚城市或区域，系统将自动基于所选位置为您精确计算距离和推荐附近机构。",
    geo_search_area_placeholder: "搜索城市、城镇或区域（例如：八打灵再也、槟城、新山、怡保...）",
    geo_popular_areas: "马来西亚常用热门区域：",
    geo_how_to_enable: "如何在浏览器中开启定位权限",
    geo_how_to_enable_steps: "点击浏览器地址栏的锁头 🔒 或设置图标 > 将“位置信息”权限设为“允许” > 点击下方的“重新检测”。",
    geo_manual_active_badge: "已手动选择区域",
    geo_change_area: "更改区域",
    geo_no_areas_found: "未找到符合的区域。请尝试输入主要城市或州属名称。",
    professional_nearest_tab: "离我最近",
    professional_directions_btn: "路线导航",
    professional_call_btn: "立即拨打",
    professional_details_btn: "查看详情",
    professional_nationwide_badge: "全国覆盖 (24/7)",
    professional_emergency_tag: "24/7 急诊",
    professional_walkin_tag: "支持现场初诊",
    professional_filter_state: "按州属 / 区域筛选",
    professional_all_states: "全马来西亚",
    professional_search_prompt: "搜索诊所名称、医院、所在地区或服务项目...",
    professional_closest_first: "已根据您的当前 GPS 位置按距离由近到远排序",
    community_translate_btn: "翻译",
    community_translating: "翻译中…",
    community_show_original: "查看原文",
    community_show_translation: "查看译文",
    community_translated_badge: "已翻译",
    community_fetch_transcript: "查看文字转写",
    community_hide_transcript: "收起转写",
    community_transcribing: "正在获取语音文字…",
    community_voice_transcript: "语音文字转写",
    community_translate_transcript: "翻译语音内容",
    profile_edit_title: "编辑资料",
    profile_edit_sub: "自定义您的个人形象与外观",
    a11y_go_back: "返回",
    a11y_save_profile: "保存资料修改",
    saving: "保存中…",
    alt_avatar_preview: "头像预览",
    profile_upload_photo: "上传照片",
    profile_choose_preset: "选择预设头像",
    profile_name_placeholder: "例如：Nadia",
    profile_pronoun_placeholder: "例如：Lex",
    profile_name_helper: "ONY 在温暖对话中对您的称呼。",
    profile_bio_placeholder: "写几句关于自己的话、让您安心的事物，或当前的关注点……",
    profile_age_under18: "未满 18 岁",
    profile_age_not_say: "不便透露",
    profile_pronoun_she: "她 / 她",
    profile_pronoun_he: "他 / 他",
    profile_pronoun_they: "TA / TA",
    profile_pronoun_custom: "自定义…",
    profile_pronoun_input: "输入您的代词（例如 ze/zir）",
    profile_email_row: "注册账号邮箱",
    companion_preset_title: "选择陪伴伙伴",
    companion_preset_sub: "为您的资料选择一个友好的伙伴形象",
    profile_discard_changes: "放弃修改？",
    appearance_sub: "主题模式、配色与阅读字号",
    section_theme_mode: "主题模式",
    theme_mode_daylight: "清晰温暖的日光",
    theme_mode_contrast: "柔和安宁的对比",
    section_chat_mode: "聊天显示模式",
    chat_mode_companion: "伙伴视图",
    chat_mode_companion_sub: "居中玩偶与对话气泡",
    chat_mode_classic: "经典聊天",
    chat_mode_classic_sub: "完整滚动的消息列表",
    section_palette: "舒缓解压配色",
    section_text_size: "字号与无障碍",
    appearance_text_scale: "字号缩放比例",
    a11y_text_slider: "字号缩放滑块",
    appearance_preview_name: "ONY 伙伴",
    appearance_preview_time: "刚刚",
    notifications_title: "通知设置",
    notifications_sub: "每日打卡、静音时段与提醒",
    section_daily_checkin: "每日心情打卡",
    notif_daily_label: "每日提醒",
    notif_reminder_time: "提醒时间",
    section_quiet_hours: "静音时段与睡眠",
    notif_quiet_label: "静音时段",
    notif_sleep_from: "入睡时间（从）",
    notif_wake_until: "起床时间（至）",
    notif_quiet_bypass_note: "出于安全考虑，紧急信任联系人提醒始终不受静音时段限制。",
    section_notif_categories: "通知类别",
    notif_cat_reminders: "提醒与反思",
    notif_cat_community: "社区互动",
    notif_cat_market: "市集与健康福利",
    notif_cat_system: "系统与安全",
    applock_enabled_toast: "应用锁已启用并以 PIN 哈希保护！",
    applock_disabled_toast: "应用锁已停用",
    applock_title: "应用锁与安全",
    applock_sub: "保护您的私人日记与伙伴对话",
    section_security: "安全防护",
    applock_enable_label: "启用应用锁",
    section_passcode: "访问 PIN",
    applock_hashed_hint: "••••（已加密哈希）",
    applock_enter_pin: "输入 4 位 PIN",
    applock_confirm_pin: "确认 4 位 PIN",
    section_biometric: "生物识别解锁",
    biometric_label: "生物识别验证",
    section_lock_timeout: "自动上锁延迟",
    sound_title: "声音与触感",
    sound_sub: "音频提示、触感反馈与音量",
    section_sound_haptics: "触感与音频反馈",
    sound_effects_label: "音效",
    signin_title: "已关联到您 ONY 账号的登录方式",
    section_signin_methods: "已启用的登录方式",
    signin_email_pw: "邮箱与密码",
    signin_not_set: "未设置",
    signin_google: "Google 账号",
    signin_google_active: "Google 登录已启用",
    signin_google_not_connected: "未连接",
    signin_updating: "更新中…",
    signin_connecting: "连接中…",
    delete_title: "删除账号",
    delete_sub: "不可逆的永久删除",
    delete_warning: "警告：此操作无法撤销",
    delete_item_journal: "所有私人日记条目、照片与私密随想",
    delete_item_mood: "所有每日心情记录与每周情绪趋势报告",
    delete_item_memory: "所有已保存的聊天记忆与 AI 情境库",
    delete_item_community: "所有社区暖光消息、匿名帖子与拥抱",
    delete_item_vouchers: "所有已领取的健康礼券与合作伙伴通行证",
    delete_erasing: "正在清除数据…",
    delete_cta: "永久删除我的账号",
    delete_final_title: "最终确认",
    delete_password_label: "确认密码（如需要）",
    delete_password_placeholder: "输入您的密码",
    delete_erasing2: "正在删除…",
    delete_confirm_cta: "是的，全部删除",
    export_title: "导出我的数据",
    export_sub: "下载您完整的健康记录",
    export_cta: "下载个人健康档案",
    export_item_profile: "资料、设置与偏好",
    export_item_mood: "每日心情打卡与 AI 伙伴对话",
    export_item_journal: "数字日记书架、本册、条目与照片链接",
    export_item_vouchers: "礼券领取、工具包完成记录与社区帖子",
    export_done: "✓ 档案已下载到您的设备！",
    feedback_general: "整体体验",
    feedback_bug: "故障或异常",
    feedback_send: "发送反馈",
    feedback_report: "报告问题",
    feedback_ideas: "分享想法或感想",
    feedback_let_know: "如果哪里不对劲或体验不佳，请告诉我们。",
    feedback_screenshot: "截图（可选）",
    feedback_alt_screenshot: "已附截图",
    feedback_attach: "附加截图",
    feedback_submit: "提交反馈",
    feedback_submit_report: "提交报告",
    legal_terms_title: "服务条款",
    legal_terms_sub: "使用协议与平台规范",
    legal_privacy_title: "隐私政策",
    legal_privacy_sub: "马来西亚 PDPA 与用户数据安全",
    settings_default_name: "ONY 会员",
    settings_header_default_sub: "编辑资料与个人偏好",
    settings_header_edit: "编辑",
    a11y_profile_tap_edit: "资料：{name}。点按可编辑资料。",
    profile_initials_btn: "首字母",
    profile_label_username: "显示名称",
    profile_err_username_required: "请填写用户名",
    profile_err_username_min: "用户名至少需要 2 个字符",
    profile_err_username_max: "用户名最多 30 个字符",
    profile_username_hint: "将显示在社区暖光帖子、日记署名与伙伴问候中（2–30 个字符）。",
    profile_label_pref_name: "偏好称呼 / 昵称（可选）",
    profile_label_bio: "简介与个人笔记",
    profile_label_age: "年龄段（可选）",
    profile_label_pronouns: "代词（可选）",
    profile_age_18_24: "18 – 24 岁",
    profile_age_25_34: "25 – 34 岁",
    profile_age_35_44: "35 – 44 岁",
    profile_age_45: "45 岁及以上",
    profile_keep_editing: "继续编辑",
    profile_discard_btn: "放弃修改",
    profile_discard_desc: "您的资料还有未保存的修改。现在离开将丢失已做的编辑。",
    profile_toast_image_only: "请选择图片文件（PNG、JPG、WebP）",
    profile_toast_photo_selected: "已选择照片。点按“保存”以上传。",
    profile_toast_signin: "请先登录再保存您的资料。",
    profile_toast_saved: "资料更新成功！",
    profile_toast_save_failed: "无法保存资料修改，请重试。",
    appearance_title: "外观",
    theme_mode_light: "浅色",
    theme_mode_dark: "深色",
    theme_mode_system: "跟随系统",
    theme_mode_matches_device: "跟随您的设备设置（{mode}）",
    appearance_chat_intro: "选择聊天时 ONY 的呈现方式。您可以随时切换，不会丢失对话记录。",
    appearance_palette_note: "每套配色均精心调校了浅色与深色版本，兼顾舒适与无障碍。",
    appearance_scale_small: "小（85%）",
    appearance_scale_default: "标准（100%）",
    appearance_scale_large: "大（115%）",
    appearance_scale_xl: "特大（130%）",
    appearance_scale_name_small: "小",
    appearance_scale_name_default: "标准",
    appearance_scale_name_large: "大",
    appearance_scale_name_extra_large: "特大",
    appearance_tick_85: "85%（小）",
    appearance_tick_100: "100%（标准）",
    appearance_tick_115: "115%（大）",
    appearance_tick_150: "150%（最大）",
    appearance_live_preview: "实时阅读预览",
    appearance_preview_text: "你好！我在这里陪着你。慢慢深呼吸——我们可以按你的节奏放慢下来，一起静静回顾。",
    appearance_preview_mood: "心情：平静安定",
    appearance_toast_mode: "已切换到{mode}模式",
    appearance_toast_companion_mode: "聊天视图已切换为伙伴模式",
    appearance_toast_classic_mode: "聊天视图已切换为经典聊天模式",
    appearance_toast_theme: "主题已设为{name}",
    appearance_toast_text_size: "字号已设为{scale}",
    notif_daily_desc: "接收温柔提醒，记录每天的心情",
    notif_status_on_reminders: "开 · 提醒已排程",
    notif_status_off: "关 · 已停用",
    notif_quiet_desc: "休息时静音非紧急声音通知",
    notif_status_on_quiet: "开 · 静音时段生效",
    notif_status_off_standard: "关 · 常规提醒",
    notif_cat_reminders_desc: "正念打卡、日记提示与呼吸小憩",
    notif_cat_community_desc: "当他人拥抱或评论您的匿名帖子",
    notif_cat_market_desc: "最新学生优惠与健康伙伴礼券",
    notif_cat_system_desc: "账号安全、新版本与信任联系人请求",
    notif_status_on_active: "开 · 通知已启用",
    notif_status_off_muted: "关 · 已静音",
    applock_err_pin_digits: "PIN 必须为 4 位数字",
    applock_err_pin_mismatch: "两次输入的 PIN 不一致",
    applock_pin_active: "4 位密码已启用（SHA-256 加密）",
    applock_change_pin: "更改 PIN",
    applock_enable_desc: "解锁 ONY 需要密码或生物识别验证",
    applock_status_on: "开 · 密码保护已生效",
    applock_status_off: "关 · 未上锁",
    biometric_desc: "使用面容 ID、触控 ID 或指纹解锁",
    biometric_status_on: "开 · 生物识别解锁已启用",
    biometric_status_off: "关 · 仅使用密码",
    applock_timeout_immediately: "立即",
    applock_timeout_immediately_desc: "切换应用即上锁",
    applock_timeout_1min: "1 分钟后",
    applock_timeout_1min_desc: "短暂宽限期",
    applock_timeout_5min: "5 分钟后",
    applock_timeout_5min_desc: "较长宽限期",
    sound_saved_toast: "声音与触感偏好已保存",
    sound_haptic_toast: "触感振动已触发！",
    sound_haptic_unsupported: "此浏览器或设备不支持触感反馈",
    sound_haptic_label: "触感振动",
    sound_haptic_desc: "点按主要按钮时的轻柔触感振动",
    sound_haptic_status_on: "开 · 振动已启用",
    sound_haptic_status_off: "关 · 已停用",
    sound_effects_desc: "完成打卡或保存日记时的舒缓提示音",
    sound_status_on: "开 · 声音已启用",
    sound_status_off: "关 · 已静音",
    sound_test_vibration: "测试振动",
    sound_test_vibration_desc: "验证设备的振动马达",
    sound_vibrate_now: "立即振动",
    section_voice_volume: "ONY 语音音量",
    sound_volume_label: "语音音量级别",
    a11y_volume_slider: "ONY 语音音量滑块",
    sound_volume_hint: "控制 ONY 回复与语音反思的朗读播放音量。",
    section_ambient: "舒缓解压背景音乐",
    sound_ambient_title: "环境音播放器",
    sound_ambient_sub: "聆听雨声、潺潺溪流、lo-fi 咖啡馆或西藏颂钵",
    password_change_title: "更改密码",
    password_change_sub: "更新您的账号登录凭据",
    password_err_google: "您的账号使用 Google 登录，请通过 Google 账号管理密码。",
    password_err_current_required: "请输入当前密码。",
    password_err_min: "新密码至少需要 6 个字符。",
    password_err_mismatch: "两次输入的新密码不一致。",
    password_err_wrong: "当前密码不正确。",
    password_err_weak: "新密码过于简单，请至少使用 6 个字符。",
    password_err_relogin: "更改密码前请先退出登录并重新登录。",
    password_err_generic: "无法更新密码。",
    password_toast_updated: "密码更新成功！",
    password_toast_no_email: "此账号未关联邮箱地址。",
    password_toast_reset_sent: "重置密码邮件已发送至 {email}",
    password_toast_reset_failed: "无法发送重置密码邮件。",
    password_label_current: "当前密码",
    password_label_new: "新密码（至少 6 个字符）",
    password_label_confirm: "确认新密码",
    password_ph_current: "输入当前密码",
    password_ph_new: "输入新密码",
    password_ph_confirm: "再次输入新密码",
    a11y_toggle_password: "切换密码可见性",
    password_reset_hint: "已绑定 {email}。忘记当前密码？",
    password_reset_sending: "正在发送重置邮件…",
    password_reset_send: "发送重置密码邮件",
    password_updating: "正在更新密码…",
    password_update_btn: "更新密码",
    signin_accounts_title: "已连接账号",
    signin_toast_google_off: "已断开 Google 账号",
    signin_toast_google_on: "已连接 Google 账号！",
    signin_toast_google_failed: "无法更新 Google 连接。",
    signin_not_registered: "未注册",
    signin_connected: "已连接",
    signin_disconnect: "断开",
    signin_connect: "连接",
    signin_callout: "连接账号后，您可以跨设备登录，同时保持私人 Firestore 日记与对话同步。",
    delete_intro: "删除账号将立即且永久清除您存储在 ONY 的所有个人健康记录：",
    delete_type_confirm: "为确认删除，请在下方输入 DELETE：",
    delete_type_placeholder: "输入 “DELETE”",
    delete_final_desc: "您确定吗？您的账号、私密日记与情绪记录将从此被永久删除。",
    delete_err_reauth_pw: "出于安全考虑，请输入账号密码以确认删除。",
    delete_err_reauth_popup: "请在弹窗中完成重新验证以删除您的账号。",
    delete_err_generic: "目前无法删除账号。",
    export_request_btn: "申请并下载数据",
    export_fetching: "正在获取 Firestore 档案…",
    export_intro: "ONY 尊重您的数字自主权。可直接从您的 Firestore 账号记录下载完整的 JSON 档案。",
    export_toast_signin: "请先登录再导出您的账号档案。",
    export_toast_done: "数据导出下载成功！",
    export_toast_failed: "无法导出用户数据。",
    feedback_label_category: "类别",
    feedback_label_message: "内容",
    feedback_cat_companion: "聊天机器人 / 伙伴",
    feedback_cat_journal: "数字日记与手账",
    feedback_cat_community_lights: "社区暖光",
    feedback_cat_design: "设计与易用性",
    feedback_cat_other: "其他想法",
    feedback_cat_audio: "音频 / 音乐问题",
    feedback_cat_sync: "同步或登录问题",
    feedback_cat_visual: "视觉 / 布局缺陷",
    feedback_cat_crash: "崩溃或无响应",
    feedback_cat_other_issue: "其他问题",
    feedback_ph_feedback: "告诉我们您喜欢 ONY 的哪些地方，或怎样能让体验更好……",
    feedback_ph_report: "请描述出了什么问题、之前做了哪些操作，以及您期望看到的结果……",
    feedback_remove: "移除",
    feedback_sending: "正在发送…",
    feedback_toast_image: "请选择图片文件。",
    feedback_toast_message: "请简要描述您的反馈内容。",
    feedback_toast_signin: "请先登录再提交反馈或问题报告。",
    feedback_toast_thanks: "谢谢您！您的反馈已保存。",
    feedback_toast_reported: "感谢您的报告，工单已记录。",
    feedback_toast_failed: "无法提交您的信息，请重试。",
    terms_s1_title: "一、平台宗旨",
    terms_s1_body: "ONY 是一款情绪健康陪伴应用，通过反思性对话打卡、私人日记记录与同伴鼓励，支持马来西亚的年轻群体。ONY 并非医疗器械，也不是精神医疗服务提供者。",
    terms_s2_title: "二、非紧急提示",
    terms_s2_body: "如果您或您认识的人正处于严重危险、出现自杀念头或需要立即干预，请立刻拨打本地 24 小时危机热线，例如 Befrienders KL（03-7627 2929）或 Talian Kasih（15999）。",
    terms_s3_title: "三、社区规范",
    terms_s3_body: "所有社区分享与暖光互动必须秉持善意与相互尊重，绝不容忍骚扰、人肉搜索、宣扬自我伤害或仇恨言论。",
    terms_s4_title: "四、知识产权与许可",
    terms_s4_body: "您的私人日记条目与心情记录始终完全属于您个人所有。ONY 不会出售用户数据。",
    privacy_s1_title: "一、数据保护承诺",
    privacy_s1_body: "ONY 遵守马来西亚《个人资料保护法令》（PDPA 2010）。我们以严格保密与端到端安全的方式对待您的情绪打卡、日记条目与伙伴对话。",
    privacy_s2_title: "二、我们收集的信息",
    privacy_s2_body: "我们收集您自愿提供的显示名称与邮箱、您选择的伙伴形象偏好，以及存储在您独立用户子集合中的私人日记条目。",
    privacy_s3_title: "三、零数据交易",
    privacy_s3_body: "ONY 绝不向广告商或数据中介出售、出租或交易您的情绪记录、日记内容或打卡趋势。",
    privacy_s4_title: "四、您的权利：访问与删除",
    privacy_s4_body: "您拥有绝对权利，可随时通过“设置”页面导出数据档案或申请彻底删除账号。",
    auth_invite_eyebrow: "信任联系人邀请链接",
    auth_invite_title: "{name} 邀请您成为 TA 的紧急联系人",
    auth_invite_lead: "登录或创建 ONY 账号，向 {name} 发送您的申请。",
    auth_err_valid_email: "请输入有效的邮箱地址。",
    auth_err_phone: "请输入有效的电话号码，以便保存为紧急联系人。",
    auth_err_password_min: "密码至少需要 6 个字符。",
    auth_err_password_mismatch: "两次输入的密码不一致。",
    auth_err_display_name: "显示名称至少需要 2 个字符。",
    auth_err_emergency_phone: "请输入有效的紧急联系电话。",
    auth_forgot_email_hint: "请输入与您账号关联的邮箱。",
    auth_forgot_notice: "重置密码链接已发送至 {email}，请查收邮件。",
    auth_consent_footnote: "ONY 始终重视用户安全、合乎伦理的人工智能与数据隐私。",
    alt_ony_logo: "ONY 官方标志",
    alt_ony_mascot: "ONY 官方绿叶猫咪吉祥物",
    admin_reports_title: "内容审核报告",
    admin_reports_sub: "仅限管理员 · 待处理举报",
    admin_checking: "正在验证管理员权限…",
    admin_required_title: "需要管理员权限",
    admin_required_desc: "此页面仅对具有管理员角色的账号可见。",
    admin_loading: "正在加载举报…",
    admin_no_reports: "暂无待处理举报",
    admin_all_clear: "目前一切正常。",
    admin_mark_reviewed: "标记为已查看",
    admin_mark_actioned: "标记为已处理",
    admin_report_updated: "举报已更新。",
    admin_report_failed: "更新举报失败，请检查您的管理员权限。",
    admin_anonymous_note: "举报者对被举报用户保持匿名。",
    a11y_clear_area_search: "清除地区搜索",
    a11y_clear_search: "清除搜索",
    a11y_select_mascot: "选择伙伴吉祥物",
    a11y_available_online: "在线",
    a11y_pause_calming: "暂停舒缓音频",
    a11y_play_calming: "播放舒缓音频",
    a11y_pause_voice: "暂停语音消息",
    a11y_play_voice: "播放语音消息",
    a11y_pause_preview: "暂停预览",
    a11y_play_preview: "播放预览",
    a11y_start_recording: "开始录音",
    a11y_stop_recording: "停止录音",
    a11y_dismiss_notice: "关闭通知",
    a11y_switch_keyboard: "切换到文字键盘",
    a11y_memory_preview: "记忆预览",
    a11y_main_navigation: "主导航",
    a11y_open_maps: "在 Google Maps 中打开实时导航",
    error_globe: "社区星球出现问题",
    error_posts: "社区帖子出现问题",
    error_node: "您的节点页面出现问题",
    error_back_garden: "返回心灵花园",
    journal_a11y_clear_search: "清除搜索",
    journal_a11y_filters_active: "筛选已启用",
    journal_a11y_remove_date: "移除日期筛选",
    journal_a11y_manage_shelf: "管理书架",
    journal_a11y_more_options: "更多选项",
    journal_reflection_vault: "ONY 回忆宝库",
    journal_a11y_photo: "日记照片",
    journal_a11y_remove_photo: "移除照片",
    journal_a11y_next_page: "翻到下一页",
    journal_a11y_turn_page: "翻页",
    journal_a11y_bold: "加粗",
    journal_a11y_italic: "斜体",
    journal_a11y_heading: "标题格式",
    journal_a11y_bullet: "项目符号列表",
    journal_a11y_quote: "引用块",
    journal_a11y_attach: "附加照片",
    journal_a11y_prev_page: "上一页",
    journal_a11y_index: "打开页面目录",
    journal_a11y_page_next: "下一页",
    journal_a11y_close_cal: "关闭日历",
    journal_a11y_prev_month: "上个月",
    journal_a11y_next_month: "下个月",
    journal_a11y_has_entry: "有记录",
    journal_a11y_close_sheet: "关闭面板",
    journal_a11y_close_index: "关闭页面目录",
    journal_a11y_close_modal: "关闭弹窗",
    journal_a11y_enlarged: "放大查看",
    journal_a11y_close_enlarged: "关闭放大照片",
    journal_a11y_close: "关闭",
    app_error_partial: "ONY 的这个部分遇到意外问题。您的数据是安全的——没有任何丢失。",
    common_error_title: "ONY 遇到意外问题",
    common_error_desc: "加载应用时出现问题。您的数据是安全的。",
    root_error_clear_cache: "清除缓存并重载",
    root_error_clearing: "正在清理…",
    music_a11y_player: "舒缓音频播放器",
    music_a11y_prev: "上一首",
    music_a11y_next: "下一首",
    music_a11y_pause: "暂停音乐",
    music_a11y_play: "播放音乐",
    music_a11y_list: "音景列表",
    music_a11y_close: "关闭音频播放器",
    music_a11y_pause_track: "暂停此曲目",
    music_a11y_play_track: "播放此曲目",
    music_tag_rain: "过滤粉红噪声 · 雷雨点滴",
    music_tag_piano: "Maj9 Rhodes 和弦 · 黑胶暖音",
    chat_a11y_reply_pages: "回复页面",
    chat_suggested_starters: "推荐开场",
    chat_ony_typing: "ONY 正在输入",
    chat_a11y_dismiss: "关闭通知",
    chat_a11y_keyboard: "切换到文字键盘",
    chat_a11y_speak: "点按开始说话",
    chat_a11y_stop_speech: "停止并发送语音",
    chat_a11y_message_ony: "给 ONY 发消息",
    chat_a11y_view_mode: "聊天视图模式",
    chat_a11y_organize: "自动整理对话",
    voice_done_recording: "录音完成",
    phone_ph: "例如：+60 1X-XXX XXXX",
    logs_download_btn: "下载标准 .log 文件",
    logs_refresh_btn: "刷新日志流",
    logs_label_id: "ID：",
    logs_label_user: "用户：",
    logs_label_platform: "平台：",
    menu_section_account: "账号",
    menu_account_sub: "显示名称、头像、简介与代词",
    menu_password_sub: "更新登录凭据",
    menu_connected_sub: "Google、Apple 与注册邮箱",
    menu_section_preferences: "偏好设置",
    menu_appearance_sub: "主题配色与字号滑块",
    menu_sound_sub: "音频提示、触感振动与语音音量",
    menu_section_privacy: "隐私与安全",
    menu_applock_sub: "密码 PIN 与生物识别验证",
    menu_section_support: "支持",
    menu_feedback_sub: "与 ONY 团队分享想法与反馈",
    menu_report_sub: "报告故障、同步错误或其他问题",
    menu_section_about: "关于",
    menu_terms_sub: "条款、条件与平台规范",
    menu_privacy_sub: "马来西亚 PDPA 与用户隐私标准",
    menu_section_data: "数据",
    menu_export_sub: "下载完整的个人健康档案",
    menu_delete_sub: "永久删除您的账号及全部数据",
    menu_logout_sub: "退出 ONY 账号",
    menu_logout_title: "退出 ONY？",
    menu_logout_desc: "确定要退出登录吗？退出后需重新登录才能访问您的私密日记、打卡记录与伙伴对话。",
    menu_logout_cancel: "取消",
    menu_logout_confirm: "退出登录",
    invite_paste_ph: "在此粘贴 https://.../?inviteTrusted=... 链接",
    invite_label_account: "ONY 账号：",
    applock_screen_title: "ONY 应用锁",
  },
};

/**
 * Locale for Intl APIs per app language: ms-MY, zh-CN, en-MY.
 * Used for dates, times, relative time, numbers and currency (RM).
 */
export function localeFor(lang?: string): string {
  if (lang === "Bahasa Melayu" || lang === "ms") return "ms-MY";
  if (lang === "中文" || lang === "zh") return "zh-CN";
  return "en-MY";
}

/** Locale-aware date formatting. */
export function formatDateLocalized(date: Date, lang?: string, opts?: Intl.DateTimeFormatOptions): string {
  try {
    return new Intl.DateTimeFormat(localeFor(lang), opts ?? { day: "numeric", month: "short", year: "numeric" }).format(date);
  } catch {
    return date.toDateString();
  }
}

/** Locale-aware date+time formatting. */
export function formatDateTimeLocalized(date: Date, lang?: string, opts?: Intl.DateTimeFormatOptions): string {
  try {
    return new Intl.DateTimeFormat(localeFor(lang), opts ?? { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(date);
  } catch {
    return date.toLocaleString();
  }
}

/** Locale-aware number formatting. */
export function formatNumberLocalized(n: number, lang?: string, opts?: Intl.NumberFormatOptions): string {
  try {
    return new Intl.NumberFormat(localeFor(lang), opts).format(n);
  } catch {
    return String(n);
  }
}

/** MYR currency formatting for the app locale. */
export function formatMyrLocalized(amountSen: number, lang?: string): string {
  try {
    return new Intl.NumberFormat(localeFor(lang), { style: "currency", currency: "MYR" }).format(amountSen / 100);
  } catch {
    return `RM ${(amountSen / 100).toFixed(2)}`;
  }
}

/**
 * Correct plurals per language: Chinese has no plural forms; Malay and
 * English use the standard Intl.PluralRules-aware phrase builders.
 */
export function pluralizedCount(count: number, lang: string, forms: { en: [string, string]; bm: [string, string]; zh: string }): string {
  if (lang === "中文") return `${count} ${forms.zh}`;
  if (lang === "Bahasa Melayu") return `${count} ${count === 1 ? forms.bm[0] : forms.bm[1]}`;
  return `${count} ${count === 1 ? forms.en[0] : forms.en[1]}`;
}

export function getTranslation(lang: string): TranslationDictionary {
  if (lang === "Bahasa Melayu" || lang === "ms") {
    return translations["Bahasa Melayu"];
  }
  if (lang === "中文" || lang === "zh") {
    return translations["中文"];
  }
  return translations.English;
}

/**
 * en-XA pseudo-locale transform: vowels gain diacritics and every string is
 * padded ~40% longer so untranslated English shows up as obviously accented
 * text and tight layouts break visibly during dev testing.
 */
function pseudoLocalizeString(value: string): string {
  if (!value || !/[A-Za-z]/.test(value)) return value;
  const map: Record<string, string> = { a: "å", e: "ë", i: "ï", o: "ö", u: "ü", A: "Å", E: "Ë", I: "Ï", O: "Ö", U: "Ü" };
  const accented = value.replace(/[aeiouAEIOU]/g, (c) => map[c] ?? c);
  return accented + " " + accented.slice(0, Math.ceil(accented.length * 0.4));
}

/**
 * Dev-only pseudo-locale dictionary. Enable with ?pseudo=1 in dev/mock —
 * never active in production builds.
 */
export function getPseudoLocaleDictionary(): TranslationDictionary {
  const out = {} as TranslationDictionary;
  const en = translations.English;
  for (const key of Object.keys(en) as (keyof TranslationDictionary)[]) {
    const value = en[key];
    out[key] = typeof value === "string" ? pseudoLocalizeString(value) : value;
  }
  return out;
}

export function formatFriendlyTime(isoString: string, lang?: AppLanguage): string {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) {
      if (lang === "Bahasa Melayu") return "Baru-baru ini";
      if (lang === "中文") return "最近";
      return "Recently";
    }
    const now = Date.now();
    const diff = (now - d.getTime()) / 1000;
    if (diff < 60) {
      if (lang === "Bahasa Melayu") return "Sebentar tadi";
      if (lang === "中文") return "刚刚";
      return "Just now";
    }
    if (diff < 3600) {
      const m = Math.floor(diff / 60);
      if (lang === "Bahasa Melayu") return `${m} minit lalu`;
      if (lang === "中文") return `${m}分钟前`;
      return `${m}m ago`;
    }
    if (diff < 86400) {
      const h = Math.floor(diff / 3600);
      if (lang === "Bahasa Melayu") return `${h} jam lalu`;
      if (lang === "中文") return `${h}小时前`;
      return `${h}h ago`;
    }
    const locale = localeFor(lang);
    return d.toLocaleDateString(locale, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch {
    if (lang === "Bahasa Melayu") return "Baru-baru ini";
    if (lang === "中文") return "最近";
    return "Recently";
  }
}

export function getCategoryLabel(category: string, lang?: AppLanguage): string {
  const map: Record<string, { bm: string; zh: string }> = {
    All: { bm: "Semua", zh: "全部" },
    Study: { bm: "Pelajaran", zh: "学习" },
    Work: { bm: "Kerjaya", zh: "工作" },
    Relationships: { bm: "Hubungan", zh: "人际" },
    Motivation: { bm: "Motivasi", zh: "动力" },
    "Self-care": { bm: "Penjagaan Diri", zh: "自愈" },
    General: { bm: "Umum", zh: "随笔" },
    "About Me": { bm: "Tentang Saya", zh: "关于我" },
    Preferences: { bm: "Keutamaan", zh: "偏好习惯" },
    "Important People": { bm: "Orang Penting", zh: "重要的人" },
    Goals: { bm: "Matlamat", zh: "目标" },
    "Things That Help Me": { bm: "Perkara Yang Membantu", zh: "对我有帮助的事" },
    "Special Memories": { bm: "Memori Istimewa", zh: "特别记忆" },
    "Emotional Wellbeing": { bm: "Kesejahteraan Emosi", zh: "情绪关怀" },
    Wellbeing: { bm: "Kesejahteraan", zh: "身心健康" },
    Career: { bm: "Kerjaya", zh: "职场" },
    Stress: { bm: "Tekanan", zh: "减压排解" },
    Loneliness: { bm: "Kesunyian", zh: "告别孤单" },
    "Self-confidence": { bm: "Keyakinan Diri", zh: "自信建立" },
    "General emotional support": { bm: "Sokongan Emosi Umum", zh: "日常情感陪伴" },
    Café: { bm: "Kafe", zh: "静心咖啡" },
    "Art / creative": { bm: "Seni / Kreatif", zh: "艺术与手工" },
    "Yoga / meditation": { bm: "Yoga / Meditasi", zh: "瑜伽与冥想" },
    Music: { bm: "Muzik", zh: "疗愈音乐" },
    Relaxation: { bm: "Relaksasi", zh: "舒缓放松" },
    "Wellness products": { bm: "Produk Kesejahteraan", zh: "健康好物" },
    "Professional support": { bm: "Sokongan Profesional", zh: "专业心理服务" },
  };

  if (!lang || lang === "English") return category;
  const entry = map[category];
  if (!entry) return category;
  return lang === "Bahasa Melayu" ? entry.bm : entry.zh;
}

export function getCompanionLabel(companion: string, lang?: AppLanguage): string {
  const map: Record<string, { bm: string; zh: string }> = {
    Cat: { bm: "Kucing", zh: "小猫" },
    Dog: { bm: "Anjing", zh: "小狗" },
    Bunny: { bm: "Arnab", zh: "小兔" },
    Bear: { bm: "Beruang", zh: "小熊" },
    Fox: { bm: "Musang", zh: "小狐狸" },
    Panda: { bm: "Panda", zh: "熊猫" },
  };
  if (!lang || lang === "English") return companion;
  return map[companion]?.[lang === "Bahasa Melayu" ? "bm" : "zh"] || companion;
}

export function getThemeDetails(id: string, name: string, note: string, lang?: AppLanguage): { name: string; note: string } {
  if (!lang || lang === "English") return { name, note };
  const map: Record<string, { bm: { name: string; note: string }; zh: { name: string; note: string } }> = {
    ocean: {
      bm: { name: "Lautan / Laut", note: "Jernih dan tenang" },
      zh: { name: "海洋", note: "清澈稳静" },
    },
    sunset: {
      bm: { name: "Senja", note: "Cahaya amber ke mawar" },
      zh: { name: "日落", note: "琥珀至玫瑰暮色" },
    },
    forest: {
      bm: { name: "Hutan / Alam", note: "Tenang dan membumi" },
      zh: { name: "森林自然", note: "平和安定" },
    },
    lavender: {
      bm: { name: "Lavender", note: "Hening dan lembut" },
      zh: { name: "薰衣草", note: "宁静温和" },
    },
    peach: {
      bm: { name: "Pic Hangat", note: "Kehangatan mesra ONY" },
      zh: { name: "暖桃", note: "熟悉的 ONY 温暖" },
    },
    neutral: {
      bm: { name: "Minimalis / Neutral", note: "Ringkas dan fokus" },
      zh: { name: "极简中性", note: "简约专注" },
    },
  };
  return map[id]?.[lang === "Bahasa Melayu" ? "bm" : "zh"] || { name, note };
}

export function getPersonaDetails(id: string, name: string, note: string, preview: string, lang?: AppLanguage): { name: string; note: string; preview: string } {
  if (!lang || lang === "English") return { name, note, preview };
  const map: Record<string, { bm: { name: string; note: string; preview: string }; zh: { name: string; note: string; preview: string } }> = {
    gentle: {
      bm: {
        name: "Lembut & Menenangkan",
        note: "Hangat, empati, dan meyakinkan",
        preview: "Beban itu terasa berat untuk dipikul sendirian. Kita boleh lalui ini secara perlahan, langkah demi langkah.",
      },
      zh: {
        name: "温柔抚慰",
        note: "温暖、富有同理心且令人安心",
        preview: "听起来今天经历了很多不容易的事。我们慢慢来，一次只理清一小步就好。",
      },
    },
    friendly: {
      bm: {
        name: "Mesra & Santai",
        note: "Santai, mudah didekati, dan santai berbual",
        preview: "Banyak perkara untuk satu hari. Nak kita sembang bahagian yang paling mencabar dahulu?",
      },
      zh: {
        name: "亲切日常",
        note: "轻松、随和、像朋友般畅聊",
        preview: "今天真是辛苦了！想先和我聊聊最让你头疼的那部分吗？",
      },
    },
    calm: {
      bm: {
        name: "Tenang & Penuh Pertimbangan",
        note: "Reflektif, sabar, dan teratur",
        preview: "Mari kita berhenti sejenak dengan apa yang anda rasa. Bahagian manakah yang memerlukan perhatian anda dahulu?",
      },
      zh: {
        name: "沉静深思",
        note: "注重反思、耐心沉稳、条理清晰",
        preview: "让我们先停下来感受此刻的心绪。哪一个念头现在最需要被好好安顿？",
      },
    },
  };
  return map[id]?.[lang === "Bahasa Melayu" ? "bm" : "zh"] || { name, note, preview };
}
