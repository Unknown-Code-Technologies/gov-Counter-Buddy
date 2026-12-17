import type { Language, ScanIssueType } from "./types";

export const LANGUAGE_OPTIONS: {
  code: Language;
  label: string;
  speechLang: string;
}[] = [
  { code: "si", label: "සිංහල", speechLang: "si-LK" },
  { code: "ta", label: "தமிழ்", speechLang: "ta-LK" },
  { code: "en", label: "English", speechLang: "en-US" },
];

export interface UiStrings {
  appName: string;
  appSubtitle: string;
  tagline: string;
  liveBadge: string;
  mockBadge: string;
  checkingBadge: string;
  confirmAtCounter: string;
  disclaimer: string;
  nav: {
    home: string;
    scan: string;
    rehearse: string;
    pass: string;
  };
  home: {
    activeServiceLabel: string;
    mustHeading: string;
    shouldHeading: string;
    scanTitle: string;
    scanDesc: string;
    rehearseTitle: string;
    rehearseDesc: string;
    passTitle: string;
    passDesc: string;
    decodeTitle: string;
    decodeDesc: string;
    gazetteTitle: string;
    gazetteDesc: string;
    readyBadge: string;
    nextUpBadge: string;
    packMetaTitle: string;
    docsNeededLabel: string;
    feeLabel: string;
    counterLabel: string;
    verifiedLabel: string;
    sourceLabel: string;
    modeToggleToMock: string;
    modeToggleToLive: string;
  };
  scan: {
    title: string;
    subtitle: string;
    backHome: string;
    takePhotoBtn: string;
    chooseGalleryBtn: string;
    slotsHint: string;
    photosSelected: string;
    needMorePhotos: string;
    maxReached: string;
    removePhoto: string;
    clearAll: string;
    privacyNote: string;
    runLiveScan: string;
    runMockScan: string;
    scanning: string;
    statusReady: string;
    statusFix: string;
    readAloud: string;
    stopReading: string;
    issuesHeading: string;
    noIssues: string;
    blockingBadge: string;
    warningBadge: string;
    maskedPreviewHeading: string;
    fallbackAction: string;
    invalidTypeError: string;
    fileTooLargeError: string;
    openPassCta: string;
    issueTypes: Record<ScanIssueType, string>;
  };
  pass: {
    title: string;
    subtitle: string;
    backHome: string;
    offlineReadyBadge: string;
    airplaneActiveBadge: string;
    insecureOriginBadge: string;
    insecureOriginHint: string;
    progressLabel: string;
    allPackedBadge: string;
    resetChecklist: string;
    docsSectionTitle: string;
    optionalBadge: string;
    scanRemindersTitle: string;
    clearReminders: string;
    phrasesSectionTitle: string;
    phrasesHint: string;
    listenBtn: string;
    stopBtn: string;
    stepsSectionTitle: string;
    tipsSectionTitle: string;
    rejectionsSectionTitle: string;
    syncedNote: string;
    checkLabels: Record<string, string>;
  };
  decode: {
    title: string;
    subtitle: string;
    backHome: string;
    takePhotoBtn: string;
    chooseGalleryBtn: string;
    replacePhotoBtn: string;
    clearPhotoBtn: string;
    fileHint: string;
    privacyNote: string;
    decodeLiveBtn: string;
    decodeMockBtn: string;
    decoding: string;
    fallbackAction: string;
    needPhotoError: string;
    invalidTypeError: string;
    fileTooLargeError: string;
    cardHeading: string;
    readAloud: string;
    stopReading: string;
    point1Label: string;
    point2Label: string;
    point3Label: string;
    noDeadline: string;
    refLabel: string;
    noRef: string;
    verifyHeading: string;
    scanDocsCta: string;
  };
  gazette: {
    title: string;
    subtitle: string;
    backHome: string;
    profileLabel: string;
    profilePlaceholder: string;
    sampleChipsHeading: string;
    samples: { label: string; text: string }[];
    maxResultsLabel: string;
    findMatchesBtn: string;
    previewMockBtn: string;
    matching: string;
    clearBtn: string;
    emptyProfileError: string;
    fallbackAction: string;
    privacyNote: string;
    issueBadgeLabel: string;
    readAloud: string;
    stopReading: string;
    matchesHeading: string;
    noMatchesTitle: string;
    departmentLabel: string;
    districtLabel: string;
    closingDateLabel: string;
    pageRefLabel: string;
    whyFitsLabel: string;
    rehearseApplicationBtn: string;
    openPassChecklistBtn: string;
  };
  rehearse: {
    audioUnavailable: string;
    audioOfflineNoVoice: string;
    audioAutoplayPaused: string;
    title: string;
    subtitle: string;
    backHome: string;
    backGazette: string;
    gazetteBannerTitle: string;
    startGazetteRehearsalBtn: string;
    clerkModeLabel: string;
    clerkModeSub: string;
    coachModeLabel: string;
    coachModeSub: string;
    autoSpeakLabel: string;
    emptyChatHint: string;
    quickRepliesLabel: string;
    dmtStarters: string[];
    gazetteStarters: string[];
    recordBtn: string;
    stopRecordBtn: string;
    recordingHint: string;
    micDeniedError: string;
    textPlaceholder: string;
    sendBtn: string;
    sending: string;
    listenReply: string;
    stopAudio: string;
    suggestCoachBanner: string;
    suggestCoachBtn: string;
    suggestReportBanner: string;
    getReportBtn: string;
    previewMockReportBtn: string;
    generatingReport: string;
    resetSessionBtn: string;
    fallbackAction: string;
    reportHeading: string;
    readinessReady: string;
    readinessNeedsFixes: string;
    readinessNotReady: string;
    rejectedHeading: string;
    noRejections: string;
    bringHeading: string;
    sayHeading: string;
    openPassCta: string;
    userLabel: string;
    clerkLabel: string;
    coachLabel: string;
  };
  comingSoon: {
    badge: string;
    backHome: string;
    tryScanInstead: string;
    note: string;
  };
}

export const UI_COPY: Record<Language, UiStrings> = {
  en: {
    appName: "Counter Buddy",
    appSubtitle: "Sri Lanka Counter Coach",
    tagline: "Your pocket Aiya / Akka for Sri Lankan government counters",
    liveBadge: "Live API",
    mockBadge: "Mock Mode",
    checkingBadge: "Checking...",
    confirmAtCounter: "Please confirm at the information counter",
    disclaimer:
      "Readiness coach only — not an official government decision. Photos and audio are processed in memory only and sent to the Gemini API.",
    nav: {
      home: "Home",
      scan: "Scan",
      rehearse: "Rehearse",
      pass: "Pass",
    },
    home: {
      activeServiceLabel: "Selected Government Service",
      mustHeading: "Prepare Before You Queue",
      shouldHeading: "Extra Counter Helpers",
      scanTitle: "Scan Before You Go",
      scanDesc:
        "Snap 2–4 photos of your forms & NIC to catch missing seals, signatures, or mismatches.",
      rehearseTitle: "Rehearse the Counter",
      rehearseDesc:
        "Practice answering counter clerk questions by voice in Sinhala, Tamil, or Singlish.",
      passTitle: "Counter Pass (Offline)",
      passDesc:
        "Your offline checklist, queue steps, and polite phrases to use inside the office.",
      decodeTitle: "Decode Official Letter",
      decodeDesc: "Snap a government letter for plain steps, deadlines & read-aloud.",
      gazetteTitle: "Gazette Radar",
      gazetteDesc: "Match your qualifications against verified Government Gazette notices.",
      readyBadge: "Live",
      nextUpBadge: "Next Sprint",
      packMetaTitle: "Verified Service Pack Rules",
      docsNeededLabel: "Documents checked",
      feeLabel: "Official fee",
      counterLabel: "Counter number",
      verifiedLabel: "Last verified",
      sourceLabel: "Official source",
      modeToggleToMock: "Switch to Mock Data",
      modeToggleToLive: "Use Live Backend",
    },
    scan: {
      title: "Scan Before You Go",
      subtitle:
        "Take or upload 2 to 4 photos of your documents so we can flag common rejection issues before you leave home.",
      backHome: "Back to Home",
      takePhotoBtn: "Take Photo with Camera",
      chooseGalleryBtn: "Choose Photos from Phone",
      slotsHint: "Add 2 to 4 clear photos (JPG, PNG, or WEBP • max 10 MB each)",
      photosSelected: "photos added",
      needMorePhotos: "Add at least 2 photos to run a full cross-document check.",
      maxReached: "Maximum 4 photos reached. Remove one to replace it.",
      removePhoto: "Remove",
      clearAll: "Clear all",
      privacyNote:
        "Privacy: Photos stay in memory only (never saved to disk) and NIC numbers / street addresses are masked in results.",
      runLiveScan: "Check My Documents",
      runMockScan: "Preview Sample Result (Mock)",
      scanning: "Checking your documents...",
      statusReady: "Ready for the Counter",
      statusFix: "Fix Before You Go",
      readAloud: "Read Aloud",
      stopReading: "Stop Audio",
      issuesHeading: "Issues Found",
      noIssues: "No blocking issues or mismatches detected in these photos.",
      blockingBadge: "Blocking",
      warningBadge: "Warning",
      maskedPreviewHeading: "Masked Fields Detected",
      fallbackAction: "Load Mock Scan Result Instead",
      invalidTypeError: "Only JPG, PNG, and WEBP images are supported.",
      fileTooLargeError: "Each photo must be under 10 MB.",
      openPassCta: "Open Counter Pass (Works Offline) →",
      issueTypes: {
        name_match: "Name Mismatch",
        nic_match: "NIC Mismatch",
        signature_present: "Signature / Seal",
        image_clarity: "Image Clarity",
        expired_or_missing: "Expired / Missing",
      },
    },
    pass: {
      title: "Counter Pass",
      subtitle:
        "Cached on your phone so you can check your folder, queue steps, and counter phrases even with zero signal.",
      backHome: "Back to Home",
      offlineReadyBadge: "Saved Offline • Airplane Mode Ready",
      airplaneActiveBadge: "Airplane Mode / Offline • Loaded from Phone",
      insecureOriginBadge: "Checklist Saved • HTTPS Needed for Airplane Reload",
      insecureOriginHint:
        "Note: Mobile browsers only register offline Service Workers on HTTPS or localhost. For full Airplane Mode reload on a phone, open via an HTTPS tunnel (or localhost) with npm run build && npm start.",
      progressLabel: "required documents packed",
      allPackedBadge: "Folder Ready",
      resetChecklist: "Reset ticks",
      docsSectionTitle: "1. Folder Checklist (Tap as you pack)",
      optionalBadge: "If applicable",
      scanRemindersTitle: "Saved Reminders from Your Last Scan",
      clearReminders: "Clear saved notes",
      phrasesSectionTitle: "2. What to Say at the Counter",
      phrasesHint: "Tap to hear aloud or show this card at the information counter.",
      listenBtn: "Listen",
      stopBtn: "Stop",
      stepsSectionTitle: "3. Queue & Submission Steps",
      tipsSectionTitle: "4. Pocket Coach Tips",
      rejectionsSectionTitle: "Common Rejection Traps to Avoid",
      syncedNote: "Rules cached locally from verified Service Pack",
      checkLabels: {
        signed: "Signed",
        attested_gn_or_jp: "GN / JP Seal",
        name_match: "Exact Name Match",
        nic_match: "NIC Match",
        dated_within_14_days: "Dated ≤ 14 Days",
        legible: "Clear & Legible",
        original_present: "Bring Original",
        not_expired: "Not Expired",
        present: "Included",
        certified_if_required: "Certified if Required",
        exact_post_name_and_code: "Exact Post & Code",
        submitted_before_closing_date: "Before Closing Date",
        matches_notice_qualifications: "Matches Notice Criteria",
      },
    },
    decode: {
      title: "Decode Official Letter",
      subtitle:
        "Snap or upload a photo of a government letter to turn formal wording into a clear 3-point action card you can listen to.",
      backHome: "Back to Home",
      takePhotoBtn: "Take Photo of Letter",
      chooseGalleryBtn: "Choose Letter from Phone",
      replacePhotoBtn: "Choose Another Photo",
      clearPhotoBtn: "Clear",
      fileHint: "1 clear photo of the letter (JPG, PNG, or WEBP • max 10 MB)",
      privacyNote:
        "Privacy: Your letter photo is processed in memory only (never saved to disk) and NIC numbers / street addresses are masked.",
      decodeLiveBtn: "Decode This Letter",
      decodeMockBtn: "Preview Sample Action Card (Mock)",
      decoding: "Reading your letter...",
      fallbackAction: "Load Mock Action Card Instead",
      needPhotoError: "Please take or choose 1 photo of the official letter first.",
      invalidTypeError: "Only JPG, PNG, and WEBP images are supported.",
      fileTooLargeError: "Letter photo must be under 10 MB.",
      cardHeading: "3-Point Action Card",
      readAloud: "Read Aloud",
      stopReading: "Stop Audio",
      point1Label: "What This Letter Is",
      point2Label: "What You Need to Do",
      point3Label: "Deadline & Reference",
      noDeadline: "No deadline printed on letter — check original",
      refLabel: "Reference No.",
      noRef: "Not printed on letter",
      verifyHeading: "Check Against Original Letter",
      scanDocsCta: "Scan My Documents Before Going →",
    },
    gazette: {
      title: "Gazette Radar",
      subtitle:
        "Describe your age, education, skills, and district in English, Sinhala, Tamil, or Singlish/Tanglish to match verified Gazette notices.",
      backHome: "Back to Home",
      profileLabel: "Your Qualifications & District",
      profilePlaceholder:
        "e.g., 24 years old, A/L passed with 3 subjects, Diploma in ICT, looking for government IT or clerical jobs in Colombo...",
      sampleChipsHeading: "Quick sample profiles",
      samples: [
        {
          label: "A/L + ICT Diploma (Colombo)",
          text: "24 years old, G.C.E. O/L and A/L 3 passes, 1-year Diploma in ICT, looking for government IT or clerical posts in Colombo.",
        },
        {
          label: "University Graduate (All Island)",
          text: "26 years old, BSc degree from a recognised university, fluent in Sinhala and English, looking for SLAS or Development Officer exams.",
        },
        {
          label: "Civil NCT / NDT (Western)",
          text: "27 years old, NDT in Civil Engineering with 2 years site experience, looking for Technical Officer posts in Gampaha or Colombo.",
        },
      ],
      maxResultsLabel: "Max matches",
      findMatchesBtn: "Find Matching Gazette Notices",
      previewMockBtn: "Preview Sample Matches (Mock)",
      matching: "Scanning Gazette notices...",
      clearBtn: "Clear",
      emptyProfileError:
        "Please enter your qualifications, skills, or preferred district first.",
      fallbackAction: "Load Sample Gazette Matches (Mock)",
      privacyNote:
        "Privacy: Do not enter your real NIC or home address — any NIC digits or street addresses are automatically masked.",
      issueBadgeLabel: "Gazette Issue",
      readAloud: "Read Summary Aloud",
      stopReading: "Stop Audio",
      matchesHeading: "Ranked Gazette Matches",
      noMatchesTitle: "No direct matches found in this Gazette issue.",
      departmentLabel: "Department",
      districtLabel: "District",
      closingDateLabel: "Closing Date",
      pageRefLabel: "Gazette Page",
      whyFitsLabel: "Why it fits you",
      rehearseApplicationBtn: "Rehearse This Application →",
      openPassChecklistBtn: "View Application Checklist (Offline)",
    },
    rehearse: {
      audioUnavailable:
        "Voice playback is unavailable on this browser right now. You can read the full text below.",
      audioOfflineNoVoice:
        "Neural Sinhala/Tamil audio is unavailable offline and this device has no local native voice installed.",
      audioAutoplayPaused:
        "Browser paused auto-play — tap the Listen button on the reply to play audio.",
      title: "Rehearse the Counter",
      subtitle:
        "Practice by voice or text with a strict counter clerk and switch to your friendly pocket coach whenever you get stuck.",
      backHome: "Back to Home",
      backGazette: "Back to Gazette Radar",
      gazetteBannerTitle: "Rehearsing Selected Gazette Application",
      startGazetteRehearsalBtn: "Start Rehearsing This Gazette Notice",
      clerkModeLabel: "Strict Clerk",
      clerkModeSub: "Tests your folder",
      coachModeLabel: "Pocket Coach",
      coachModeSub: "Explains how to fix",
      autoSpeakLabel: "Auto-read replies aloud",
      emptyChatHint:
        "Tap a starter answer below, hold/tap the microphone to speak, or type in English, Sinhala, Tamil, or Singlish/Tanglish.",
      quickRepliesLabel: "Quick starter answers",
      dmtStarters: [
        "I brought Form MTA 6 and my NIC copy, but I didn't get the Grama Niladhari seal yet.",
        "Both seller and buyer signed MTA 6, and I have the original CR book and Revenue Licence.",
        "How much is the exact transfer fee and which counter should I go to?",
      ],
      gazetteStarters: [
        "I want to apply for this Gazette post. I have my NIC and degree/diploma certificates ready.",
        "Do I need certified copies and where do I check the exam fee for this Gazette notice?",
      ],
      recordBtn: "Tap to Speak (Push-to-Talk)",
      stopRecordBtn: "Stop & Send Voice",
      recordingHint: "Recording in memory... tap Stop when finished.",
      micDeniedError:
        "Microphone access is unavailable. You can type your reply or use a starter chip below.",
      textPlaceholder: "Type in English, Sinhala, Tamil, or Singlish...",
      sendBtn: "Send",
      sending: "Replying...",
      listenReply: "Listen",
      stopAudio: "Stop",
      suggestCoachBanner:
        "The clerk spotted a potential rejection issue. Switch to Pocket Coach for the fix?",
      suggestCoachBtn: "Ask Pocket Coach How to Fix →",
      suggestReportBanner:
        "You have covered the key counter checks. Generate your readiness report?",
      getReportBtn: "Finish & Get Readiness Report",
      previewMockReportBtn: "Preview Sample Report (Mock)",
      generatingReport: "Building your readiness report...",
      resetSessionBtn: "New Session",
      fallbackAction: "Simulate Turn with Mock Reply",
      reportHeading: "Counter Readiness Report",
      readinessReady: "Ready for Counter",
      readinessNeedsFixes: "Needs Fixes First",
      readinessNotReady: "Would Be Turned Away",
      rejectedHeading: "What Would Be Rejected",
      noRejections: "No rejection risks flagged in this session.",
      bringHeading: "What to Bring",
      sayHeading: "What to Say at the Counter",
      openPassCta: "Open Offline Counter Pass Checklist →",
      userLabel: "You",
      clerkLabel: "Counter Clerk",
      coachLabel: "Pocket Coach",
    },
    comingSoon: {
      badge: "Next Milestone",
      backHome: "Back to Home",
      tryScanInstead: "Open Scan Before You Go",
      note: "This screen is scheduled next in the sprint plan and is already wired to your selected language and Service Pack.",
    },
  },
  si: {
    appName: "කවුන්ටර් බඩී",
    appSubtitle: "ශ්‍රී ලංකා කවුන්ටර සහායක",
    tagline: "රජයේ කවුන්ටරයට යන්න කලින් සූදානම් වෙන්න ඔබේ සාක්කු සහායකයා",
    liveBadge: "සජීවී API",
    mockBadge: "ආදර්ශ දත්ත",
    checkingBadge: "පරීක්ෂා කරමින්...",
    confirmAtCounter: "කරුණාකර තොරතුරු කවුන්ටරයෙන් තහවුරු කරගන්න",
    disclaimer:
      "මෙය පෙර සූදානම් උපදේශකයෙකු පමණි — නිල රජයේ තීරණයක් නොවේ. ඡායාරූප සහ හඬ මතකයේ පමණක් සකසා Gemini API වෙත යවනු ලැබේ.",
    nav: {
      home: "මුල් පිටුව",
      scan: "ස්කෑන්",
      rehearse: "පුහුණුව",
      pass: "පාස්",
    },
    home: {
      activeServiceLabel: "තෝරාගත් රජයේ සේවාව",
      mustHeading: "පෝලිමට යන්න කලින් සූදානම් වෙන්න",
      shouldHeading: "අමතර සහායක සේවා",
      scanTitle: "යන්න කලින් ලේඛන පරීක්ෂාව",
      scanDesc:
        "පෝරම සහ හැඳුනුම්පතේ ඡායාරූප 2–4ක් ගෙන අඩු අත්සන්, මුද්‍රා හෝ අක්ෂර වෙනස්කම් හොයාගන්න.",
      rehearseTitle: "කවුන්ටරය පුහුණු වෙන්න",
      rehearseDesc:
        "සිංහල, දෙමළ හෝ සිංග්ලිෂ් වලින් කවුන්ටර් ප්‍රශ්නවලට කතා කරලා පුහුණු වෙන්න.",
      passTitle: "කවුන්ටර් පාස් (ඕෆ්ලයින්)",
      passDesc:
        "කාර්යාලය ඇතුළේ අන්තර්ජාලය නැතුව බලන්න පුළුවන් ලේඛන ලැයිස්තුව සහ වැදගත් වාක්‍ය.",
      decodeTitle: "නිල ලිපි තේරුම් ගන්න",
      decodeDesc: "රජයේ ලිපියක ඡායාරූපයක් ගෙන කළ යුතු දේ සහ දින සරලව අහන්න.",
      gazetteTitle: "ගැසට් රේඩාර්",
      gazetteDesc: "ඔබේ සුදුසුකම්වලට ගැළපෙන රජයේ ගැසට් නිවේදන ඉක්මනින් සොයාගන්න.",
      readyBadge: "සූදානම්",
      nextUpBadge: "ඊළඟ පියවර",
      packMetaTitle: "සත්‍යාපිත සේවා නීති (Service Pack)",
      docsNeededLabel: "පරීක්ෂා කරන ලේඛන",
      feeLabel: "නිල ගාස්තුව",
      counterLabel: "කවුන්ටර් අංකය",
      verifiedLabel: "අවසන් තහවුරු දිනය",
      sourceLabel: "නිල මූලාශ්‍රය",
      modeToggleToMock: "ආදර්ශ දත්ත වෙත මාරු වන්න",
      modeToggleToLive: "සජීවී සේවාව භාවිතා කරන්න",
    },
    scan: {
      title: "යන්න කලින් ලේඛන පරීක්ෂාව",
      subtitle:
        "ගෙදරින් පිටත් වෙන්න කලින් අඩුපාඩු හඳුනාගන්න ඔබේ ලේඛනවල ඡායාරූප 2 සිට 4 දක්වා ගන්න හෝ තෝරන්න.",
      backHome: "මුල් පිටුවට",
      takePhotoBtn: "කැමරාවෙන් ඡායාරූපයක් ගන්න",
      chooseGalleryBtn: "දුරකථනයෙන් ඡායාරූප තෝරන්න",
      slotsHint: "පැහැදිලි ඡායාරූප 2–4ක් එක් කරන්න (JPG, PNG, WEBP • 10 MB දක්වා)",
      photosSelected: "ඡායාරූප එක් කළා",
      needMorePhotos: "ලේඛන සංසන්දනය කිරීමට අවම වශයෙන් ඡායාරූප 2ක් එක් කරන්න.",
      maxReached: "උපරිම ඡායාරූප 4ක් එක් කර ඇත. අලුත් එකක් දැමීමට එකක් ඉවත් කරන්න.",
      removePhoto: "ඉවත් කරන්න",
      clearAll: "සියල්ල මකන්න",
      privacyNote:
        "පෞද්ගලිකත්වය: ඡායාරූප මතකයේ පමණක් සකසයි (සුරකින්නේ නැත). හැඳුනුම්පත් අංක සහ ලිපින ආවරණය කෙරේ.",
      runLiveScan: "මගේ ලේඛන පරීක්ෂා කරන්න",
      runMockScan: "ආදර්ශ ප්‍රතිඵලයක් බලන්න (Mock)",
      scanning: "ඔබේ ලේඛන පරීක්ෂා කරමින්...",
      statusReady: "කවුන්ටරයට සූදානම්",
      statusFix: "යන්න කලින් හදාගන්න",
      readAloud: "හඬින් අහන්න",
      stopReading: "හඬ නවත්වන්න",
      issuesHeading: "හමුවූ අඩුපාඩු",
      noIssues: "මෙම ඡායාරූපවල බාධාකාරී අඩුපාඩු හමු නොවීය.",
      blockingBadge: "අනිවාර්යයි",
      warningBadge: "අවවාදයයි",
      maskedPreviewHeading: "ආවරණය කළ දත්ත",
      fallbackAction: "ආදර්ශ ප්‍රතිඵලය පෙන්වන්න (Mock)",
      invalidTypeError: "JPG, PNG හෝ WEBP ඡායාරූප පමණක් භාවිතා කරන්න.",
      fileTooLargeError: "එක් ඡායාරූපයක් 10 MB ට වඩා අඩු විය යුතුය.",
      openPassCta: "කවුන්ටර් පාස් විවෘත කරන්න (ඕෆ්ලයින්) →",
      issueTypes: {
        name_match: "නමේ වෙනසක්",
        nic_match: "හැඳුනුම්පත් අංකය",
        signature_present: "අත්සන / මුද්‍රාව",
        image_clarity: "පැහැදිලි බව",
        expired_or_missing: "කල් ඉකුත් / අඩුයි",
      },
    },
    pass: {
      title: "කවුන්ටර් පාස් (Counter Pass)",
      subtitle:
        "සිග්නල් නැති වුණත් කාර්යාලය ඇතුළේදී ඔබේ ලේඛන ලැයිස්තුව, පියවර සහ වාක්‍ය බලාගන්න දුරකථනයේ සුරැකී ඇත.",
      backHome: "මුල් පිටුවට",
      offlineReadyBadge: "ඕෆ්ලයින් සුරැකී ඇත • Airplane Mode සූදානම්",
      airplaneActiveBadge: "Airplane Mode ක්‍රියාත්මකයි • දුරකථනයෙන් පූරණය විය",
      insecureOriginBadge: "ලැයිස්තුව සුරැකී ඇත • Airplane Mode සඳහා HTTPS අවශ්‍යයි",
      insecureOriginHint:
        "සටහන: ජංගම බ්‍රව්සර්වල ඕෆ්ලයින් Service Worker ක්‍රියාත්මක වන්නේ HTTPS හෝ localhost මත පමණි. දුරකථනයේ Airplane Mode පරීක්ෂාව සඳහා HTTPS tunnel එකක් (සහ npm run build && npm start) භාවිතා කරන්න.",
      progressLabel: "අත්‍යවශ්‍ය ලේඛන සූදානම්",
      allPackedBadge: "ෆයිල් එක සූදානම්",
      resetChecklist: "ලකුණු මකන්න",
      docsSectionTitle: "1. ලේඛන පිරික්සුම් ලැයිස්තුව (එකතු කරන විට ලකුණු කරන්න)",
      optionalBadge: "අදාළ නම් පමණි",
      scanRemindersTitle: "ඔබේ අවසන් ස්කෑන් පරීක්ෂාවේ සටහන්",
      clearReminders: "සටහන් මකන්න",
      phrasesSectionTitle: "2. කවුන්ටරයේදී කියන්න ඕන දේ",
      phrasesHint: "හඬින් ඇසීමට ඔබන්න, නැත්නම් තොරතුරු කවුන්ටරයට පෙන්වන්න.",
      listenBtn: "අහන්න",
      stopBtn: "නවත්වන්න",
      stepsSectionTitle: "3. කවුන්ටර් පියවර",
      tipsSectionTitle: "4. ඉක්මන් උපදෙස්",
      rejectionsSectionTitle: "බහුලව ප්‍රතික්ෂේප වන හේතු",
      syncedNote: "සත්‍යාපිත සේවා පැකේජය දුරකථනයේ සුරැකී ඇත",
      checkLabels: {
        signed: "අත්සන් කර ඇත",
        attested_gn_or_jp: "ග්‍රාම නිලධාරී / JP මුද්‍රාව",
        name_match: "නම හරියටම ගැළපේ",
        nic_match: "NIC අංකය ගැළපේ",
        dated_within_14_days: "දින 14ක් ඇතුළත",
        legible: "පැහැදිලිව පෙනේ",
        original_present: "මුල් පිටපත (Original)",
        not_expired: "කල් ඉකුත් වී නැත",
        present: "ඇතුළත්",
        certified_if_required: "සහතික කළ පිටපත",
        exact_post_name_and_code: "නිවැරදි තනතුර සහ කේතය",
        submitted_before_closing_date: "අවසන් දිනට පෙර",
        matches_notice_qualifications: "සුදුසුකම් ගැළපේ",
      },
    },
    decode: {
      title: "නිල ලිපි තේරුම් ගන්න",
      subtitle:
        "රජයේ ලිපියක ඡායාරූපයක් ගෙන එහි ඇති කරුණු සරල ක්‍රියාකාරී කරුණු 3ක කාඩ්පතක් ලෙස බලා හඬින් අහන්න.",
      backHome: "මුල් පිටුවට",
      takePhotoBtn: "ලිපියේ ඡායාරූපයක් ගන්න",
      chooseGalleryBtn: "දුරකථනයෙන් ලිපිය තෝරන්න",
      replacePhotoBtn: "වෙනත් ඡායාරූපයක් තෝරන්න",
      clearPhotoBtn: "ඉවත් කරන්න",
      fileHint: "ලිපියේ පැහැදිලි ඡායාරූප 1ක් (JPG, PNG, WEBP • උපරිම 10 MB)",
      privacyNote:
        "පෞද්ගලිකත්වය: ලිපියේ ඡායාරූපය මතකයේ පමණක් සකසයි (සුරකින්නේ නැත). හැඳුනුම්පත් අංක සහ ලිපින ආවරණය කෙරේ.",
      decodeLiveBtn: "ලිපිය පැහැදිලි කරන්න",
      decodeMockBtn: "ආදර්ශ කාඩ්පතක් බලන්න (Mock)",
      decoding: "ලිපිය කියවමින් පවතී...",
      fallbackAction: "ආදර්ශ කාඩ්පත පෙන්වන්න (Mock)",
      needPhotoError: "කරුණාකර පළමුව නිල ලිපියේ ඡායාරූපයක් ගන්න හෝ තෝරන්න.",
      invalidTypeError: "JPG, PNG හෝ WEBP ඡායාරූප පමණක් භාවිතා කරන්න.",
      fileTooLargeError: "ඡායාරූපය 10 MB ට වඩා අඩු විය යුතුය.",
      cardHeading: "කරුණු 3ක ක්‍රියාකාරී කාඩ්පත",
      readAloud: "හඬින් අහන්න",
      stopReading: "හඬ නවත්වන්න",
      point1Label: "මේ කුමන ලිපියක්ද?",
      point2Label: "ඔබ කළ යුතු දේ",
      point3Label: "අවසන් දිනය සහ යොමු අංකය",
      noDeadline: "ලිපියේ අවසන් දිනයක් සඳහන්ව නැත — මුල් ලිපිය බලන්න",
      refLabel: "යොමු අංකය",
      noRef: "ලිපියේ සඳහන්ව නැත",
      verifyHeading: "මුල් ලිපිය සමඟ තහවුරු කරගන්න",
      scanDocsCta: "යන්න කලින් ලේඛන පරීක්ෂා කරන්න →",
    },
    gazette: {
      title: "ගැසට් රේඩාර් (Gazette Radar)",
      subtitle:
        "ඔබේ වයස, අධ්‍යාපන සුදුසුකම්, කුසලතා සහ දිස්ත්‍රික්කය සිංහල, ඉංග්‍රීසි හෝ සිංග්ලිෂ් වලින් ලියා ගැළපෙන ගැසට් නිවේදන සොයාගන්න.",
      backHome: "මුල් පිටුවට",
      profileLabel: "ඔබේ සුදුසුකම් සහ දිස්ත්‍රික්කය",
      profilePlaceholder:
        "උදා: වයස 24යි, A/L විෂයන් 3ක් සමත්, ICT ඩිප්ලෝමාවක් තියෙනවා, කොළඹ අවට රජයේ IT හෝ ලිපිකරු රැකියා බලනවා...",
      sampleChipsHeading: "ඉක්මන් ආදර්ශ විස්තර",
      samples: [
        {
          label: "A/L + ICT ඩිප්ලෝමා (කොළඹ)",
          text: "වයස 24යි, O/L සහ A/L විෂයන් 3ක් සමත්, ICT ඩිප්ලෝමා එකක් තියෙනවා, කොළඹ රජයේ IT හෝ ලිපිකරු රැකියාවක් හොයනවා.",
        },
        {
          label: "විශ්වවිද්‍යාල උපාධිධාරී",
          text: "වයස 26යි, පිළිගත් විශ්වවිද්‍යාලයක උපාධියක් තියෙනවා, SLAS හෝ සංවර්ධන නිලධාරී තරග විභාග බලනවා.",
        },
        {
          label: "සිවිල් ඉංජිනේරු NDT (බස්නාහිර)",
          text: "වයස 27යි, සිවිල් ඉංජිනේරු NDT සහ වසර 2ක පළපුරුද්ද තියෙනවා, කොළඹ හෝ ගම්පහ කාර්මික නිලධාරී ඇබෑර්තු බලනවා.",
        },
      ],
      maxResultsLabel: "උපරිම ප්‍රතිඵල",
      findMatchesBtn: "ගැළපෙන ගැසට් නිවේදන සොයන්න",
      previewMockBtn: "ආදර්ශ ප්‍රතිඵල බලන්න (Mock)",
      matching: "ගැසට් නිවේදන පරීක්ෂා කරමින්...",
      clearBtn: "මකන්න",
      emptyProfileError:
        "කරුණාකර පළමුව ඔබේ අධ්‍යාපන සුදුසුකම් හෝ දිස්ත්‍රික්කය ඇතුළත් කරන්න.",
      fallbackAction: "ආදර්ශ ගැසට් ප්‍රතිඵල පෙන්වන්න (Mock)",
      privacyNote:
        "පෞද්ගලිකත්වය: සැබෑ හැඳුනුම්පත් අංක හෝ නිවසේ ලිපිනය ඇතුළත් නොකරන්න — ඒවා ස්වයංක්‍රීයව ආවරණය කෙරේ.",
      issueBadgeLabel: "ගැසට් කලාපය",
      readAloud: "හඬින් අහන්න",
      stopReading: "හඬ නවත්වන්න",
      matchesHeading: "ගැළපෙන ගැසට් නිවේදන",
      noMatchesTitle: "මෙම ගැසට් කලාපයේ සෘජුව ගැළපෙන නිවේදන හමු නොවීය.",
      departmentLabel: "දෙපාර්තමේන්තුව",
      districtLabel: "දිස්ත්‍රික්කය",
      closingDateLabel: "අවසන් දිනය",
      pageRefLabel: "ගැසට් පිටුව",
      whyFitsLabel: "ඔබට ගැළපෙන්නේ ඇයි",
      rehearseApplicationBtn: "මෙම අයදුම්පත පුහුණු වෙන්න →",
      openPassChecklistBtn: "අයදුම්පත් ලේඛන ලැයිස්තුව (ඕෆ්ලයින්)",
    },
    rehearse: {
      audioUnavailable:
        "මෙම බ්‍රව්සරයේ හඬ වාදනය දැනට ලබා ගත නොහැක. පහතින් සම්පූර්ණ පෙළ කියවන්න.",
      audioOfflineNoVoice:
        "නොබැඳිව (offline) සිංහල/දෙමළ හඬ ලබා ගත නොහැකි අතර මෙම උපාංගයේ දේශීය හඬ ස්ථාපනය කර නැත.",
      audioAutoplayPaused:
        "බ්‍රව්සරය ස්වයංක්‍රීය හඬ නතර කළේය — හඬ ඇසීමට පිළිතුරේ අසන්න බොත්තම ඔබන්න.",
      title: "කවුන්ටරය පුහුණු වෙන්න",
      subtitle:
        "කවුන්ටර් නිලධාරියාගේ ප්‍රශ්නවලට හඬින් හෝ ලියා පිළිතුරු දී පුහුණු වෙන්න; ගැටලුවක් ආවොත් පුහුණුකරු (Coach) වෙත මාරු වෙන්න.",
      backHome: "මුල් පිටුවට",
      backGazette: "ගැසට් රේඩාර් වෙත",
      gazetteBannerTitle: "තෝරාගත් ගැසට් අයදුම්පත පුහුණු වීම",
      startGazetteRehearsalBtn: "මෙම ගැසට් අයදුම්පත පුහුණු වීම අරඹන්න",
      clerkModeLabel: "කවුන්ටර් නිලධාරී",
      clerkModeSub: "ලේඛන පරීක්ෂා කරයි",
      coachModeLabel: "සහායක පුහුණුකරු",
      coachModeSub: "විසඳුම් කියා දෙයි",
      autoSpeakLabel: "පිළිතුරු ස්වයංක්‍රීයව හඬින් කියවන්න",
      emptyChatHint:
        "පහත ආරම්භක පිළිතුරක් තෝරන්න, මයික් බොත්තම ඔබා කතා කරන්න, නැත්නම් සිංහල හෝ සිංග්ලිෂ් වලින් ලියන්න.",
      quickRepliesLabel: "ඉක්මන් ආරම්භක පිළිතුරු",
      dmtStarters: [
        "මම MTA 6 පෝරමයයි NIC පිටපතයි ගෙනාවා, හැබැයි ග්‍රාම නිලධාරී මුද්‍රාව තවම ගත්තේ නැහැ.",
        "විකුණුම්කරු සහ ගැනුම්කරු දෙන්නම අත්සන් කරලා මුල් CR පොතයි ආදායම් බලපත්‍රයයි ගෙනාවා.",
        "මේකට ගෙවන්න ඕන ගාස්තුව කීයද, මොන කවුන්ටරයටද යන්න ඕන?",
      ],
      gazetteStarters: [
        "මම මේ ගැසට් තනතුරට අයදුම් කරන්න කැමතියි. හැඳුනුම්පතයි සහතිකයි ලෑස්ති කරගත්තා.",
        "මේ ගැසට් දැන්වීමට සහතික කළ පිටපත් සහ විභාග ගාස්තුව බලන්නේ කොහොමද?",
      ],
      recordBtn: "කතා කිරීමට ඔබන්න (Push-to-Talk)",
      stopRecordBtn: "නවතා හඬ යවන්න",
      recordingHint: "හඬ පටිගත වෙමින් පවතී (මතකයේ පමණි)... අවසන් වූ විට ඔබන්න.",
      micDeniedError:
        "මයික්‍රෆෝනයට ප්‍රවේශ විය නොහැක. පහතින් පිළිතුර ලියා හෝ ඉක්මන් පිළිතුරක් තෝරා යවන්න.",
      textPlaceholder: "සිංහලෙන්, සිංග්ලිෂ් හෝ ඉංග්‍රීසියෙන් ලියන්න...",
      sendBtn: "යවන්න",
      sending: "පිළිතුරු සකසමින්...",
      listenReply: "අහන්න",
      stopAudio: "නවත්වන්න",
      suggestCoachBanner:
        "නිලධාරියා අඩුපාඩුවක් පෙන්වා දුන්නා. එය හදාගන්නා හැටි පුහුණුකරුගෙන් අහමුද?",
      suggestCoachBtn: "පුහුණුකරුගෙන් විසඳුම අහන්න →",
      suggestReportBanner:
        "මූලික කරුණු පරීක්ෂා කර අවසන්. ඔබේ සූදානම් වාර්තාව ලබාගන්නද?",
      getReportBtn: "අවසන් කර සූදානම් වාර්තාව ගන්න",
      previewMockReportBtn: "ආදර්ශ වාර්තාවක් බලන්න (Mock)",
      generatingReport: "සූදානම් වාර්තාව සකසමින්...",
      resetSessionBtn: "අලුත් වටයක්",
      fallbackAction: "ආදර්ශ පිළිතුරක් ලබාගන්න (Mock)",
      reportHeading: "කවුන්ටර් සූදානම් වාර්තාව",
      readinessReady: "කවුන්ටරයට සූදානම්",
      readinessNeedsFixes: "මුලින් අඩුපාඩු සකසන්න",
      readinessNotReady: "හරවා යැවීමට ඉඩ ඇත",
      rejectedHeading: "ප්‍රතික්ෂේප විය හැකි හේතු",
      noRejections: "ප්‍රතික්ෂේප වීමේ අවදානමක් හමු නොවීය.",
      bringHeading: "රැගෙන යා යුතු දේවල්",
      sayHeading: "කවුන්ටරයේදී කියන්න ඕන දේ",
      openPassCta: "ඕෆ්ලයින් කවුන්ටර් පාස් විවෘත කරන්න →",
      userLabel: "ඔබ",
      clerkLabel: "කවුන්ටර් නිලධාරී",
      coachLabel: "සහායක පුහුණුකරු",
    },
    comingSoon: {
      badge: "ඊළඟ පියවර",
      backHome: "මුල් පිටුවට",
      tryScanInstead: "ලේඛන පරීක්ෂාව විවෘත කරන්න",
      note: "මෙම තිරය ඊළඟට සැකසීමට නියමිත අතර ඔබ තෝරාගත් භාෂාව සහ සේවා පැකේජය සමඟ සම්බන්ධ කර ඇත.",
    },
  },
  ta: {
    appName: "கவுண்டர் படி",
    appSubtitle: "இலங்கை கவுண்டர் உதவியாளர்",
    tagline: "இலங்கை அரச கவுண்டர்களுக்குச் செல்லும் முன் உதவும் உங்கள் வழிகாட்டி",
    liveBadge: "நேரடி API",
    mockBadge: "மாதிரி தரவு",
    checkingBadge: "சோதிக்கிறது...",
    confirmAtCounter: "தயவுசெய்து தகவல் கவுண்டரில் உறுதிப்படுத்தவும்",
    disclaimer:
      "இது முன்னாயத்த வழிகாட்டி மட்டுமே — அதிகாரப்பூர்வ அரச முடிவல்ல. புகைப்படங்களும் குரலும் நினைவகத்தில் மட்டுமே செயலாக்கப்பட்டு Gemini API-க்கு அனுப்பப்படும்.",
    nav: {
      home: "முகப்பு",
      scan: "ஸ்கேன்",
      rehearse: "பயிற்சி",
      pass: "பாஸ்",
    },
    home: {
      activeServiceLabel: "தேர்ந்தெடுக்கப்பட்ட அரச சேவை",
      mustHeading: "வரிசையில் நிற்கும் முன் தயாராகுங்கள்",
      shouldHeading: "கூடுதல் உதவிகள்",
      scanTitle: "செல்லும் முன் ஆவண சரிபார்ப்பு",
      scanDesc:
        "படிவங்கள் மற்றும் NIC-இன் 2–4 புகைப்படங்களை எடுத்து கையொப்பம், முத்திரை குறைகளைக் கண்டறியவும்.",
      rehearseTitle: "கவுண்டர் பயிற்சி",
      rehearseDesc:
        "தமிழ், சிங்களம் அல்லது தங்கிலீஷில் கவுண்டர் கேள்விகளுக்குப் பதிலளிக்கப் பயிற்சி செய்யுங்கள்.",
      passTitle: "கவுண்டர் பாஸ் (ஆஃப்லைன்)",
      passDesc:
        "அலுவலகத்திற்குள் இணையம் இல்லாமல் பார்க்கக் கூடிய ஆவணப் பட்டியல் மற்றும் வாக்கியங்கள்.",
      decodeTitle: "அரச கடித விளக்கம்",
      decodeDesc: "கடிதத்தைப் புகைப்படம் எடுத்து செய்ய வேண்டியவற்றையும் இறுதித் தேதியையும் அறியவும்.",
      gazetteTitle: "வர்த்தமானி ரேடார்",
      gazetteDesc: "உங்கள் தகுதிகளுக்குப் பொருந்தும் அரச வர்த்தமானி அறிவிப்புகளைக் காணுங்கள்.",
      readyBadge: "தயார்",
      nextUpBadge: "அடுத்த கட்டம்",
      packMetaTitle: "சரிபார்க்கப்பட்ட சேவை விதிகள்",
      docsNeededLabel: "சரிபார்க்கும் ஆவணங்கள்",
      feeLabel: "அதிகாரப்பூர்வ கட்டணம்",
      counterLabel: "கவுண்டர் எண்",
      verifiedLabel: "கடைசியாக சரிபார்த்த தேதி",
      sourceLabel: "அதிகாரப்பூர்வ மூலம்",
      modeToggleToMock: "மாதிரி தரவுக்கு மாற்று",
      modeToggleToLive: "நேரடி சேவையைப் பயன்படுத்து",
    },
    scan: {
      title: "செல்லும் முன் ஆவண சரிபார்ப்பு",
      subtitle:
        "வீட்டை விட்டு புறப்படும் முன் குறைகளைக் கண்டறிய உங்கள் ஆவணங்களின் 2 முதல் 4 புகைப்படங்களை எடுக்கவும் அல்லது தேர்ந்தெடுக்கவும்.",
      backHome: "முகப்புக்குச் செல்லவும்",
      takePhotoBtn: "கேமராவில் புகைப்படம் எடு",
      chooseGalleryBtn: "தொலைபேசியிலிருந்து தேர்ந்தெடு",
      slotsHint: "2–4 தெளிவான புகைப்படங்களைச் சேர்க்கவும் (JPG, PNG, WEBP • அதிகபட்சம் 10 MB)",
      photosSelected: "புகைப்படங்கள் சேர்க்கப்பட்டன",
      needMorePhotos: "முழு சரிபார்ப்புக்கு குறைந்தது 2 புகைப்படங்களைச் சேர்க்கவும்.",
      maxReached: "அதிகபட்சம் 4 புகைப்படங்கள் சேர்க்கப்பட்டன. மாற்ற ஒன்றை நீக்கவும்.",
      removePhoto: "நீக்கு",
      clearAll: "அனைத்தையும் அழி",
      privacyNote:
        "தனியுரிமை: புகைப்படங்கள் நினைவகத்தில் மட்டுமே செயலாக்கப்படும் (சேமிக்கப்படாது). NIC எண்கள் மற்றும் முகவரிகள் மறைக்கப்படும்.",
      runLiveScan: "எனது ஆவணங்களைச் சரிபார்",
      runMockScan: "மாதிரி முடிவைப் பார் (Mock)",
      scanning: "உங்கள் ஆவணங்கள் சரிபார்க்கப்படுகின்றன...",
      statusReady: "கவுண்டருக்குத் தயார்",
      statusFix: "செல்லும் முன் சரிசெய்யவும்",
      readAloud: "சத்தமாக வாசி",
      stopReading: "நிறுத்து",
      issuesHeading: "கண்டறியப்பட்ட குறைகள்",
      noIssues: "இந்தப் புகைப்படங்களில் தடுக்கும் குறைகள் எதுவும் காணப்படவில்லை.",
      blockingBadge: "அவசியம்",
      warningBadge: "எச்சரிக்கை",
      maskedPreviewHeading: "மறைக்கப்பட்ட விவரங்கள்",
      fallbackAction: "மாதிரி முடிவைக் காட்டு (Mock)",
      invalidTypeError: "JPG, PNG அல்லது WEBP படங்கள் மட்டுமே ஆதரிக்கப்படுகின்றன.",
      fileTooLargeError: "ஒவ்வொரு புகைப்படமும் 10 MB-க்கு குறைவாக இருக்க வேண்டும்.",
      openPassCta: "கவுண்டர் பாஸைத் திற (ஆஃப்லைன்) →",
      issueTypes: {
        name_match: "பெயர் வேறுபாடு",
        nic_match: "NIC வேறுபாடு",
        signature_present: "கையொப்பம் / முத்திரை",
        image_clarity: "படத் தெளிவு",
        expired_or_missing: "காலாவதி / இல்லை",
      },
    },
    pass: {
      title: "கவுண்டர் பாஸ் (Counter Pass)",
      subtitle:
        "சிக்னல் இல்லாவிட்டாலும் அலுவலகத்திற்குள் ஆவணப் பட்டியல், படிகள் மற்றும் வாக்கியங்களைப் பார்க்க உங்கள் தொலைபேசியில் சேமிக்கப்பட்டுள்ளது.",
      backHome: "முகப்புக்குச் செல்லவும்",
      offlineReadyBadge: "ஆஃப்லைனில் சேமிக்கப்பட்டது • Airplane Mode தயார்",
      airplaneActiveBadge: "Airplane Mode செயலில் • தொலைபேசியிலிருந்து ஏற்றப்பட்டது",
      insecureOriginBadge: "பட்டியல் சேமிக்கப்பட்டது • Airplane Mode-க்கு HTTPS தேவை",
      insecureOriginHint:
        "குறிப்பு: மொபைல் உலாவிகளில் ஆஃப்லைன் Service Worker HTTPS அல்லது localhost-இல் மட்டுமே இயங்கும். தொலைபேசியில் Airplane Mode சோதனைக்கு HTTPS tunnel (மற்றும் npm run build && npm start) பயன்படுத்தவும்.",
      progressLabel: "அவசியமான ஆவணங்கள் தயார்",
      allPackedBadge: "கோப்பு தயார்",
      resetChecklist: "குறிகளை அழி",
      docsSectionTitle: "1. ஆவண சரிபார்ப்புப் பட்டியல் (எடுக்கும்போது குறியிடவும்)",
      optionalBadge: "பொருந்தினால் மட்டும்",
      scanRemindersTitle: "உங்கள் கடைசி ஸ்கேன் குறிப்புகள்",
      clearReminders: "குறிப்புகளை அழி",
      phrasesSectionTitle: "2. கவுண்டரில் கூற வேண்டியவை",
      phrasesHint: "கேட்க அழுத்தவும் அல்லது தகவல் கவுண்டரில் இதைக் காட்டவும்.",
      listenBtn: "கேள்",
      stopBtn: "நிறுத்து",
      stepsSectionTitle: "3. கவுண்டர் படிகள்",
      tipsSectionTitle: "4. முக்கிய குறிப்புகள்",
      rejectionsSectionTitle: "அடிக்கடி நிராகரிக்கப்படும் காரணங்கள்",
      syncedNote: "சரிபார்க்கப்பட்ட சேவை விதிகள் தொலைபேசியில் சேமிக்கப்பட்டுள்ளன",
      checkLabels: {
        signed: "கையொப்பமிடப்பட்டது",
        attested_gn_or_jp: "கிராம அலுவலர் / JP முத்திரை",
        name_match: "பெயர் பொருத்தம்",
        nic_match: "NIC எண் பொருத்தம்",
        dated_within_14_days: "14 நாட்களுக்குள்",
        legible: "தெளிவாக உள்ளது",
        original_present: "மூலப் பிரதி (Original)",
        not_expired: "காலாவதியாகவில்லை",
        present: "இணைக்கப்பட்டுள்ளது",
        certified_if_required: "சான்றுரைக்கப்பட்ட பிரதி",
        exact_post_name_and_code: "சரியான பதவி & குறியீடு",
        submitted_before_closing_date: "இறுதித் திகதிக்கு முன்",
        matches_notice_qualifications: "தகுதிகள் பொருத்தம்",
      },
    },
    decode: {
      title: "அரச கடித விளக்கம்",
      subtitle:
        "அரச கடிதத்தைப் புகைப்படம் எடுத்து எளிய 3-அம்ச செயல் அட்டையாகப் பார்த்து குரலில் கேளுங்கள்.",
      backHome: "முகப்புக்குச் செல்லவும்",
      takePhotoBtn: "கடிதத்தைப் புகைப்படம் எடு",
      chooseGalleryBtn: "தொலைபேசியிலிருந்து தேர்ந்தெடு",
      replacePhotoBtn: "வேறு படத்தைத் தேர்ந்தெடு",
      clearPhotoBtn: "நீக்கு",
      fileHint: "கடிதத்தின் 1 தெளிவான படம் (JPG, PNG, WEBP • அதிகபட்சம் 10 MB)",
      privacyNote:
        "தனியுரிமை: கடிதப் படம் நினைவகத்தில் மட்டுமே செயலாக்கப்படும் (சேமிக்கப்படாது). NIC எண்கள் மற்றும் முகவரிகள் மறைக்கப்படும்.",
      decodeLiveBtn: "கடிதத்தை விளக்கு",
      decodeMockBtn: "மாதிரி அட்டையைப் பார் (Mock)",
      decoding: "கடிதம் வாசிக்கப்படுகிறது...",
      fallbackAction: "மாதிரி அட்டையைக் காட்டு (Mock)",
      needPhotoError: "முதலில் அரச கடிதத்தின் புகைப்படத்தை எடுக்கவும் அல்லது தேர்ந்தெடுக்கவும்.",
      invalidTypeError: "JPG, PNG அல்லது WEBP படங்கள் மட்டுமே ஆதரிக்கப்படுகின்றன.",
      fileTooLargeError: "புகைப்படம் 10 MB-க்கு குறைவாக இருக்க வேண்டும்.",
      cardHeading: "3-அம்ச செயல் அட்டை",
      readAloud: "சத்தமாக வாசி",
      stopReading: "நிறுத்து",
      point1Label: "இது என்ன கடிதம்?",
      point2Label: "நீங்கள் செய்ய வேண்டியது",
      point3Label: "இறுதித் திகதி & குறிப்பு எண்",
      noDeadline: "கடிதத்தில் இறுதித் திகதி இல்லை — அசல் கடிதத்தைப் பார்க்கவும்",
      refLabel: "குறிப்பு எண்",
      noRef: "கடிதத்தில் இல்லை",
      verifyHeading: "அசல் கடிதத்துடன் சரிபார்க்கவும்",
      scanDocsCta: "செல்லும் முன் ஆவணங்களைச் சரிபார்க்கவும் →",
    },
    gazette: {
      title: "வர்த்தமானி ரேடார் (Gazette Radar)",
      subtitle:
        "உங்கள் வயது, கல்வித் தகுதி, திறன்கள் மற்றும் மாவட்டத்தை தமிழ், ஆங்கிலம் அல்லது தங்கிலீஷில் உள்ளிட்டு பொருத்தமான வர்த்தமானி அறிவிப்புகளைக் காணுங்கள்.",
      backHome: "முகப்புக்குச் செல்லவும்",
      profileLabel: "உங்கள் தகுதிகள் & மாவட்டம்",
      profilePlaceholder:
        "உதா: வயது 24, A/L 3 பாடங்களில் சித்தி, ICT டிப்ளோமா உள்ளது, கொழும்பில் அரச IT அல்லது எழுதுவினைஞர் வேலை தேடுகிறேன்...",
      sampleChipsHeading: "மாதிரி விவரங்கள்",
      samples: [
        {
          label: "A/L + ICT டிப்ளோமா (கொழும்பு)",
          text: "வயது 24, O/L மற்றும் A/L 3 பாடங்களில் சித்தி, ICT டிப்ளோமா உள்ளது, கொழும்பில் அரச IT அல்லது அலுவலக வேலை தேடுகிறேன்.",
        },
        {
          label: "பல்கலைக்கழக பட்டதாரி",
          text: "வயது 26, அங்கீகரிக்கப்பட்ட பல்கலைக்கழகப் பட்டம் உள்ளது, SLAS அல்லது அபிவிருத்தி உத்தியோகத்தர் பரீட்சைகளைத் தேடுகிறேன்.",
        },
        {
          label: "சிவில் NDT (மேல் மாகாணம்)",
          text: "வயது 27, சிவில் பொறியியல் NDT மற்றும் 2 வருட அனுபவம் உள்ளது, கொழும்பு அல்லது கம்பஹாவில் தொழில்நுட்ப உத்தியோகத்தர் வேலை தேடுகிறேன்.",
        },
      ],
      maxResultsLabel: "அதிகபட்ச முடிவுகள்",
      findMatchesBtn: "பொருத்தமான அறிவிப்புகளைத் தேடு",
      previewMockBtn: "மாதிரி முடிவுகளைப் பார் (Mock)",
      matching: "வர்த்தமானி அறிவிப்புகள் தேடப்படுகின்றன...",
      clearBtn: "அழி",
      emptyProfileError:
        "தயவுசெய்து முதலில் உங்கள் கல்வித் தகுதி அல்லது மாவட்டத்தை உள்ளிடவும்.",
      fallbackAction: "மாதிரி வர்த்தமானி முடிவுகளைக் காட்டு (Mock)",
      privacyNote:
        "தனியுரிமை: உண்மையான NIC எண் அல்லது வீட்டு முகவரியை உள்ளிட வேண்டாம் — அவை தானாகவே மறைக்கப்படும்.",
      issueBadgeLabel: "வர்த்தமானி இதழ்",
      readAloud: "சத்தமாக வாசி",
      stopReading: "நிறுத்து",
      matchesHeading: "தரவரிசைப்படுத்தப்பட்ட அறிவிப்புகள்",
      noMatchesTitle: "இந்த வர்த்தமானி இதழில் நேரடிப் பொருத்தங்கள் எதுவும் இல்லை.",
      departmentLabel: "திணைக்களம்",
      districtLabel: "மாவட்டம்",
      closingDateLabel: "இறுதித் திகதி",
      pageRefLabel: "வர்த்தமானி பக்கம்",
      whyFitsLabel: "உங்களுக்கு ஏன் பொருந்துகிறது",
      rehearseApplicationBtn: "இந்த விண்ணப்பத்தைப் பயிற்சி செய் →",
      openPassChecklistBtn: "விண்ணப்ப ஆவணப் பட்டியல் (ஆஃப்லைன்)",
    },
    rehearse: {
      audioUnavailable:
        "இந்த உலாவியில் குரல் இயக்கம் தற்போது கிடைக்கவில்லை. கீழே முழு உரையைப் படிக்கவும்.",
      audioOfflineNoVoice:
        "ஆஃப்லைனில் சிங்களம்/தமிழ் குரல் கிடைக்கவில்லை; இந்த சாதனத்தில் உள்ளூர் குரலும் இல்லை.",
      audioAutoplayPaused:
        "உலாவி தானியங்கி ஒலியை நிறுத்தியது — கேட்க பதிலில் உள்ள கேளுங்கள் பொத்தானைத் தட்டவும்.",
      title: "கவுண்டர் பயிற்சி",
      subtitle:
        "கண்டிப்பான கவுண்டர் அதிகாரியுடன் குரல் அல்லது எழுத்து மூலம் பயிற்சி செய்யுங்கள்; உதவி தேவைப்பட்டால் பயிற்சியாளருக்கு மாறுங்கள்.",
      backHome: "முகப்புக்குச் செல்லவும்",
      backGazette: "வர்த்தமானி ரேடார்",
      gazetteBannerTitle: "தேர்ந்தெடுக்கப்பட்ட வர்த்தமானி விண்ணப்பப் பயிற்சி",
      startGazetteRehearsalBtn: "இந்த வர்த்தமானி விண்ணப்பப் பயிற்சியைத் தொடங்கு",
      clerkModeLabel: "கவுண்டர் அதிகாரி",
      clerkModeSub: "ஆவணங்களைச் சோதிப்பார்",
      coachModeLabel: "உதவிப் பயிற்சியாளர்",
      coachModeSub: "தீர்வுகளைக் கூறுவார்",
      autoSpeakLabel: "பதில்களைத் தானாக வாசிக்கவும்",
      emptyChatHint:
        "கீழே உள்ள தொடக்கப் பதிலைத் தேர்ந்தெடுக்கவும், மைக்கை அழுத்திப் பேசவும், அல்லது தமிழ் / தங்கிலீஷில் தட்டச்சு செய்யவும்.",
      quickRepliesLabel: "விரைவுத் தொடக்கப் பதில்கள்",
      dmtStarters: [
        "நான் MTA 6 படிவமும் NIC பிரதியும் கொண்டு வந்தேன், ஆனால் கிராம அலுவலர் முத்திரை இன்னும் பெறவில்லை.",
        "இரு தரப்பினரும் கையொப்பமிட்டு அசல் CR புத்தகமும் வருமானவரி அனுமதிப்பத்திரமும் வைத்துள்ளேன்.",
        "இதற்கான சரியான கட்டணம் எவ்வளவு, எந்த கவுண்டருக்குச் செல்ல வேண்டும்?",
      ],
      gazetteStarters: [
        "நான் இந்த வர்த்தமானிப் பதவிக்கு விண்ணப்பிக்க விரும்புகிறேன். NIC மற்றும் சான்றிதழ்கள் தயாராக உள்ளன.",
        "இந்த அறிவிப்புக்கு சான்றுரைக்கப்பட்ட பிரதிகள் மற்றும் பரீட்சைக் கட்டணத்தை எப்படிச் சரிபார்ப்பது?",
      ],
      recordBtn: "பேச அழுத்தவும் (Push-to-Talk)",
      stopRecordBtn: "நிறுத்தி குரலை அனுப்பு",
      recordingHint: "நினைவகத்தில் குரல் பதிவாகிறது... முடிந்ததும் நிறுத்தவும்.",
      micDeniedError:
        "மைக்ரோஃபோன் அனுமதி இல்லை. கீழே தட்டச்சு செய்து அல்லது மாதிரி பதிலைத் தேர்ந்தெடுத்து அனுப்பலாம்.",
      textPlaceholder: "தமிழ், தங்கிலீஷ் அல்லது ஆங்கிலத்தில் எழுதுங்கள்...",
      sendBtn: "அனுப்பு",
      sending: "பதிலளிக்கிறது...",
      listenReply: "கேள்",
      stopAudio: "நிறுத்து",
      suggestCoachBanner:
        "அதிகாரி ஒரு குறையைக் கண்டறிந்துள்ளார். அதைச் சரிசெய்ய பயிற்சியாளரிடம் கேட்கலாமா?",
      suggestCoachBtn: "பயிற்சியாளரிடம் தீர்வைக் கேள் →",
      suggestReportBanner:
        "முக்கிய சரிபார்ப்புகள் முடிந்தன. உங்கள் முன்னாயத்த அறிக்கையைப் பெறலாமா?",
      getReportBtn: "முடித்து முன்னாயத்த அறிக்கையைப் பெறு",
      previewMockReportBtn: "மாதிரி அறிக்கையைப் பார் (Mock)",
      generatingReport: "முன்னாயத்த அறிக்கை தயாராகிறது...",
      resetSessionBtn: "புதிய சுற்று",
      fallbackAction: "மாதிரி பதிலைப் பெறு (Mock)",
      reportHeading: "கவுண்டர் முன்னாயத்த அறிக்கை",
      readinessReady: "கவுண்டருக்குத் தயார்",
      readinessNeedsFixes: "முதலில் சரிசெய்யவும்",
      readinessNotReady: "திருப்பி அனுப்பப்படலாம்",
      rejectedHeading: "நிராகரிக்கப்படக் கூடிய காரணங்கள்",
      noRejections: "நிராகரிப்பு அபாயம் எதுவும் கண்டறியப்படவில்லை.",
      bringHeading: "கொண்டு செல்ல வேண்டியவை",
      sayHeading: "கவுண்டரில் கூற வேண்டியவை",
      openPassCta: "ஆஃப்லைன் கவுண்டர் பாஸ் திறக்கவும் →",
      userLabel: "நீங்கள்",
      clerkLabel: "கவுண்டர் அதிகாரி",
      coachLabel: "பயிற்சியாளர்",
    },
    comingSoon: {
      badge: "அடுத்த கட்டம்",
      backHome: "முகப்புக்குச் செல்லவும்",
      tryScanInstead: "ஆவண சரிபார்ப்பைத் திறக்கவும்",
      note: "இந்தத் திரை அடுத்த கட்டத்தில் உருவாக்கப்படும்; உங்கள் தேர்ந்தெடுக்கப்பட்ட மொழி மற்றும் சேவைத் தொகுப்புடன் ஏற்கனவே இணைக்கப்பட்டுள்ளது.",
    },
  },
};
