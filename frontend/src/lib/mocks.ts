import type {
  DecodeResponse,
  GazetteMatchResponse,
  Language,
  RehearseMode,
  RehearseReportResponse,
  RehearseTurnResponse,
  ScanResponse,
  ServicePack,
  ServicePackSummary,
} from "./types";

export const MOCK_PACK_SUMMARIES: ServicePackSummary[] = [
  {
    id: "dmt-vehicle-transfer",
    titles: {
      en: "Vehicle Ownership Transfer (DMT)",
      si: "වාහන හිමිකම් පැවරීම (මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තුව)",
      ta: "வாகன உரிமை மாற்றம் (மோட்டார் போக்குவரத்துத் திணைக்களம்)",
    },
  },
  {
    id: "ds-business-registration",
    titles: {
      en: "Business Registration — Sole Proprietorship (Divisional Secretariat)",
      si: "ව්‍යාපාර නාම ලියාපදිංචිය — තනි පුද්ගල (ප්‍රාදේශීය ලේකම් කාර්යාලය)",
      ta: "வணிகப் பெயர் பதிவு — தனிநபர் உரிமையாளர் (பிரதேச செயலகம்)",
    },
  },
  {
    id: "gazette-job-application",
    titles: {
      en: "Government Gazette Job Application",
      si: "රජයේ ගැසට් රැකියා අයදුම්පත",
      ta: "அரச வர்த்தமானி வேலை விண்ணப்பம்",
    },
  },
];

export const MOCK_DMT_PACK: ServicePack = {
  id: "dmt-vehicle-transfer",
  titles: {
    en: "Vehicle Ownership Transfer (DMT)",
    si: "වාහන හිමිකම් පැවරීම (මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තුව)",
    ta: "வாகன உரிமை மாற்றம் (மோட்டார் போக்குவரத்துத் திணைக்களம்)",
  },
  source_url: "https://dmt.gov.lk",
  last_verified: "2026-12-04",
  required_documents: [
    {
      id: "form_mta6",
      name: "Form MTA 6 (Statement of Change of Possession — Transfer of Ownership)",
      checks: [
        "signed",
        "attested_gn_or_jp",
        "name_match",
        "nic_match",
        "dated_within_14_days",
        "legible",
      ],
    },
    {
      id: "form_mta8",
      name: "Form MTA 8 (Notice of Transfer / Application for Registration on Transfer)",
      checks: ["signed", "name_match", "nic_match", "legible"],
    },
    {
      id: "certificate_of_registration",
      name: "Original Certificate of Registration (CR / Vehicle Book)",
      checks: ["original_present", "name_match", "legible"],
    },
    {
      id: "nic_copy",
      name: "National Identity Card (Original & Clear Photocopies of Current Owner and New Owner)",
      checks: ["legible", "name_match", "nic_match"],
    },
    {
      id: "revenue_licence",
      name: "Current Annual Revenue Licence (Original & Photocopy)",
      checks: ["not_expired", "name_match", "legible"],
    },
    {
      id: "emission_cert",
      name: "Valid Vehicle Emission Test Certificate",
      checks: ["not_expired", "legible"],
    },
    {
      id: "buyer_photographs",
      name: "Passport-Sized Photographs of New Owner (Certified by Grama Niladhari where required)",
      checks: ["present", "certified_if_required"],
    },
  ],
  counter_steps: [
    "Fill Form MTA 6 and Form MTA 8 neatly in English capital letters with no alterations or correction fluid, and ensure both seller and buyer sign and date the transfer.",
    "Get Form MTA 6 attested by a Grama Niladhari or Justice of the Peace (JP) before going to the DMT office.",
    "Bring the original Certificate of Registration (CR), valid Revenue Licence, valid Emission Certificate, and clear NIC copies of both parties.",
    "Collect a queue token at the DMT Head Office or District/Divisional Secretariat office and confirm the exact counter number at the information counter.",
    "Submit your complete transfer set within 14 days of the transfer date to avoid statutory late fees.",
  ],
  key_phrases: {
    en: [
      "Good morning, I am here to submit a vehicle ownership transfer.",
      "Could you please confirm which counter handles Form MTA 6 and MTA 8 submissions?",
    ],
    si: [
      "ආයුබෝවන්, මම වාහන අයිතිය මාරු කිරීමේ අයදුම්පත භාර දෙන්න ආවේ.",
      "කරුණාකරලා MTA 6 සහ MTA 8 භාර දෙන කවුන්ටරය කොහෙද කියලා කියන්න පුළුවන්ද?",
    ],
    ta: [
      "வணக்கம், வாகன உரிமை மாற்ற விண்ணப்பத்தை சமர்ப்பிக்க வந்துள்ளேன்.",
      "MTA 6 மற்றும் MTA 8 படிவங்களை எந்த கவுண்டரில் சமர்ப்பிக்க வேண்டும் எனக் கூற முடியுமா?",
    ],
  },
  common_rejection_reasons: [
    "Form MTA 6 or MTA 8 is missing the current owner (seller) or new owner (buyer) signature",
    "Form MTA 6 is missing the Grama Niladhari or Justice of the Peace (JP) attestation seal",
    "Owner name spelling or NIC number does not match across the NIC, CR book, and transfer form",
    "Vehicle Revenue Licence or Emission Test Certificate is expired",
  ],
  clerk_questions: [
    "Are both the current owner and new owner sections on Form MTA 6 and MTA 8 completely filled in capital letters and signed?",
    "Has a Grama Niladhari or Justice of the Peace attested Form MTA 6 with an official seal?",
    "Do you have the original Certificate of Registration (CR book) with you today?",
  ],
  coach_tips: [
    "Keep Form MTA 6, Form MTA 8, and the original CR book on top of your folder so the clerk can check them quickly.",
    "Double-check name spellings and NIC digits across every document before you leave home.",
  ],
  fee_note: null,
  counter_number: null,
};

export const MOCK_GAZETTE_PACK: ServicePack = {
  id: "gazette-job-application",
  titles: {
    en: "Government Gazette Job Application",
    si: "රජයේ ගැසට් රැකියා අයදුම්පත",
    ta: "அரச வர்த்தமானி வேலை விண்ணப்பம்",
  },
  source_url: null,
  reference_urls: [],
  last_verified: "2026-12-07",
  required_documents: [
    {
      id: "gazette_specimen_form",
      name: "Completed Application Form (per the specimen in the referenced Gazette notice)",
      checks: [
        "legible",
        "signed",
        "exact_post_name_and_code",
        "submitted_before_closing_date",
      ],
      optional: false,
      notes:
        "Verify whether the specific Gazette notice requires an online portal submission or registered post.",
    },
    {
      id: "nic_copy",
      name: "National Identity Card (Original & Certified Copy if requested)",
      checks: ["legible", "name_match", "nic_match"],
      optional: false,
      notes: null,
    },
    {
      id: "education_certificates",
      name: "Educational & Professional Certificates (O/L, A/L, Degree, or Diploma listed in the notice)",
      checks: ["legible", "name_match", "matches_notice_qualifications"],
      optional: false,
      notes:
        "Confirm on the cited Gazette page whether certified copies or originals are needed at application vs. interview stage.",
    },
    {
      id: "birth_certificate",
      name: "Birth Certificate (for age verification)",
      checks: ["legible", "name_match"],
      optional: false,
      notes: null,
    },
    {
      id: "grama_niladhari_cert",
      name: "Grama Niladhari / Residence or Character Certificate (only if specified in the notice)",
      checks: ["signed", "not_expired", "name_match"],
      optional: true,
      notes:
        "Check the referenced Gazette page to confirm if attestation or a residence certificate is required.",
    },
  ],
  counter_steps: [
    "Check the exact Gazette issue, section, and page reference returned by Gazette Radar before filling your form.",
    "Verify the closing date, age limit, exam fee, and submission method (registered post, online portal, or counter) directly on that Gazette page.",
    "Prepare the specimen application neatly, keep certified copies of your NIC, birth certificate, and qualification certificates ready, and confirm any unclear instruction at the information counter or department hotline.",
  ],
  key_phrases: {
    en: [
      "Good morning, I am submitting an application for a post advertised in the Government Gazette.",
      "Could you please confirm the exact closing date, exam fee, and submission counter for this notice?",
    ],
    si: [
      "ආයුබෝවන්, මම රජයේ ගැසට් පත්‍රයේ පළ වූ රැකියා දැන්වීමකට අයදුම්පතක් භාර දෙන්න ආවේ.",
      "කරුණාකරලා මේ දැන්වීමේ අවසන් දිනය, විභාග ගාස්තුව සහ භාර දෙන කවුන්ටරය කොහෙද කියලා තහවුරු කරන්න පුළුවන්ද?",
    ],
    ta: [
      "வணக்கம், அரச வர்த்தமானியில் வெளியான வேலை அறிவிப்பிற்கு விண்ணப்பம் சமர்ப்பிக்க வந்துள்ளேன்.",
      "இந்த அறிவிப்பிற்கான இறுதித் திகதி, பரீட்சைக் கட்டணம் மற்றும் சமர்ப்பிக்கும் கவுண்டரை உறுதிப்படுத்த முடியுமா?",
    ],
  },
  common_rejection_reasons: [
    "Application submitted after the closing date listed in the Gazette notice",
    "Missing signature or applicant declaration on the specimen application form",
    "Qualifications or age on certificates do not meet the notice criteria on the closing date",
    "Name spelling or NIC number mismatch between the application form, NIC, and certificates",
    "Missing exam fee receipt or required certified copies when specified by the notice",
  ],
  clerk_questions: [
    "Which specific Gazette notice and post title are you applying for, and have you checked the closing date?",
    "Do your educational qualifications and age meet the requirements printed on the referenced Gazette page?",
    "Does your full name and NIC number match exactly across the application form, NIC, and certificates?",
    "Have you signed the declaration and attached any required certified copies or fee receipt mentioned in the notice?",
  ],
  coach_tips: [
    "Mention the exact Gazette post title, department, and page reference right away so you can confirm notice-specific requirements quickly.",
    "Double-check the closing date and whether the notice asks for registered post or counter hand-delivery.",
    "For any notice-specific exam fee, bank code, or counter number not listed here, confirm at the department's information counter or directly on the cited Gazette page.",
  ],
  fee_note: null,
  counter_number: null,
};

export const MOCK_BR_PACK: ServicePack = {
  id: "ds-business-registration",
  titles: {
    en: "Business Registration — Sole Proprietorship (Divisional Secretariat)",
    si: "ව්‍යාපාර නාම ලියාපදිංචිය — තනි පුද්ගල (ප්‍රාදේශීය ලේකම් කාර්යාලය)",
    ta: "வணிகப் பெயர் பதிவு — தனிநபர் உரிமையாளர் (பிரதேச செயலகம்)",
  },
  source_url: "https://www.moha.gov.lk",
  last_verified: "2026-12-18",
  required_documents: [
    {
      id: "br_application_form",
      name: "Application for Registration of a Business Name (Sole Proprietorship Form from Divisional Secretariat)",
      checks: ["signed", "name_match", "nic_match", "legible"],
      notes:
        "Fill clearly without alterations; ensure the proposed business name, nature of business, and business address are complete.",
    },
    {
      id: "gn_report",
      name: "Grama Niladhari (GN) Report & Recommendation for the Business Location",
      checks: ["attested_gn_or_jp", "signed", "name_match", "legible"],
      notes:
        "Must carry the Grama Niladhari's signature, official seal, and confirmation of the business address.",
    },
    {
      id: "owner_nic",
      name: "National Identity Card (NIC) of Proprietor (Original & Clear Photocopy)",
      checks: ["original_present", "name_match", "nic_match", "legible"],
    },
    {
      id: "premises_proof",
      name: "Proof of Business Premises Ownership (Deed Copy) or Lease / Consent Letter from Property Owner",
      checks: ["signed", "legible"],
      notes:
        "If the premises are rented or belong to a family member, bring a signed consent letter or valid lease agreement plus a copy of the owner's NIC.",
    },
    {
      id: "local_authority_approval",
      name: "Local Authority / Trade Licence or Environmental Clearance (if applicable to your business type)",
      checks: ["legible"],
      optional: true,
      notes:
        "Required for regulated trades (e.g., food handling, workshops, pharmacies). Confirm with your Divisional Secretariat.",
    },
  ],
  counter_steps: [
    "Obtain the Sole Proprietorship Business Name Registration application form from your area Divisional Secretariat (DS) office or Provincial Business Registrar.",
    "Fill out the application neatly and verify that your full name, NIC number, and business address match your NIC and premises documents.",
    "Visit your area Grama Niladhari (GN) with the filled form, NIC, and premises proof to obtain the signed and sealed GN Report.",
    "Submit the complete file (application, GN report, NIC original + copy, and premises proof/consent letter) at the Business Registration counter of your Divisional Secretariat.",
    "Pay the prescribed Provincial Council registration fee at the shroff counter and keep the official payment receipt to collect your Business Registration (BR) Certificate.",
  ],
  key_phrases: {
    en: [
      "Good morning, I am here to register a new sole proprietorship business name.",
      "I have my filled application form, Grama Niladhari report, NIC copy, and premises proof ready.",
      "Could you please confirm the exact registration fee and which counter handles Business Registration?",
    ],
    si: [
      "ආයුබෝවන්, මම අලුත් තනි පුද්ගල ව්‍යාපාර නාමයක් ලියාපදිංචි කරන්න ආවේ.",
      "මගේ අයදුම්පත, ග්‍රාම නිලධාරී වාර්තාව, හැඳුනුම්පත් පිටපත සහ ස්ථාන ඔප්පුව ලෑස්තියි.",
      "කරුණාකරලා ව්‍යාපාර ලියාපදිංචි ගාස්තුව කීයද සහ භාර දෙන කවුන්ටරය කොහෙද කියලා කියන්න පුළුවන්ද?",
    ],
    ta: [
      "வணக்கம், புதிய தனிநபர் வணிகப் பெயரைப் பதிவு செய்ய வந்துள்ளேன்.",
      "எனது விண்ணப்பம், கிராம சேவகர் அறிக்கை, அடையாள அட்டை நகல் மற்றும் இட ஆவணங்கள் தயாராக உள்ளன.",
      "சரியான பதிவு கட்டணம் எவ்வளவு மற்றும் எந்த கவுண்டரில் சமர்ப்பிக்க வேண்டும் எனக் கூற முடியுமா?",
    ],
  },
  common_rejection_reasons: [
    "Application form is missing the proprietor's signature or has uncorrected alterations",
    "Grama Niladhari (GN) report is missing the official GN seal or signature",
    "Proprietor's name or NIC number does not match between the application form, GN report, and NIC copy",
    "Missing signed consent letter or lease agreement when the business premises are not owned by the applicant",
    "Blurry or illegible NIC photocopy or premises document",
    "Proposed business name conflicts with an existing registered name or uses restricted words without approval",
  ],
  clerk_questions: [
    "Is your Business Name Registration application completely filled and signed by you as the proprietor?",
    "Do you have the signed and sealed Grama Niladhari (GN) report for the business location?",
    "Does your full name and NIC number match exactly across the application form, GN report, and your NIC?",
    "Are the business premises in your own name, or do you have a signed consent letter or lease agreement from the owner?",
    "Does your business type require any special approval such as a Local Authority trade licence or PHI clearance?",
  ],
  coach_tips: [
    "Get your Grama Niladhari (GN) report sealed first — without it, the Divisional Secretariat counter will not accept the file.",
    "If you are running the business from a family member's or rented property, bring a short signed consent letter plus a copy of the property owner's NIC.",
    "Check that your name spelling and NIC digits match identically across the application, GN report, and NIC copy.",
    "Registration fees and counter numbers vary by Provincial Council — confirm the exact amount at the information counter before queuing at the shroff.",
  ],
  fee_note: null,
  counter_number: null,
};

export function getMockPackById(packId: string): ServicePack {
  if (packId === "gazette-job-application") {
    return MOCK_GAZETTE_PACK;
  }
  if (packId === "ds-business-registration") {
    return MOCK_BR_PACK;
  }
  return MOCK_DMT_PACK;
}

export function getMockScanResponse(
  packId: string,
  language: Language,
): ScanResponse {
  if (language === "si") {
    return {
      pack_id: packId,
      language: "si",
      overall_status: "fix_before_you_go",
      issues: [
        {
          type: "signature_present",
          severity: "blocking",
          document: "MTA 6 පෝරමය",
          message:
            "MTA 6 පෝරමයේ වත්මන් හිමිකරුගේ සහ නව හිමිකරුගේ අත්සන් හා ග්‍රාම නිලධාරී / සාම විනිසුරු සහතික මුද්‍රාව හිස්ව ඇත.",
        },
        {
          type: "name_match",
          severity: "warning",
          document: "හැඳුනුම්පත සහ MTA 6 පෝරමය",
          message:
            "නමේ අක්ෂර වෙනසක් පෙනේ: හැඳුනුම්පතේ 'Perera' ලෙසත් පෝරමයේ 'Parera' ලෙසත් සටහන් වී ඇත. භාර දීමට පෙර පරීක්ෂා කරන්න.",
        },
      ],
      spoken_summary:
        "ගෙදරින් පිටත් වෙන්න කලින් මේක හදාගන්න. ඔයාගේ MTA 6 පෝරමයේ අත්සන් සහ ග්‍රාම නිලධාරී සහතිකය අඩුයි, ඒ වගේම නමේ අක්ෂර වෙනසකුත් තියෙනවා.",
      source_url: "https://dmt.gov.lk",
      last_verified: "2026-12-04",
      disclaimer:
        "මෙය පෙර සූදානම් පරීක්ෂාවක් පමණි — නිල රජයේ තීරණයක් නොවේ. සැක සහිත කරුණු තොරතුරු කවුන්ටරයෙන් තහවුරු කරගන්න.",
      masked_preview: {
        detected_nic: "1995****5678",
        detected_address: "[REDACTED ADDRESS]",
      },
    };
  }

  if (language === "ta") {
    return {
      pack_id: packId,
      language: "ta",
      overall_status: "fix_before_you_go",
      issues: [
        {
          type: "signature_present",
          severity: "blocking",
          document: "படிவம் MTA 6",
          message:
            "MTA 6 படிவத்தில் தற்போதைய உரிமையாளர், புதிய உரிமையாளர் கையொப்பங்கள் மற்றும் கிராம அலுவலர் / சமாதான நீதவான் சான்றொப்ப முத்திரை இல்லை.",
        },
        {
          type: "name_match",
          severity: "warning",
          document: "NIC மற்றும் படிவம் MTA 6",
          message:
            "பெயர் எழுத்துப்பிழை வேறுபாடு தெரிகிறது: NIC-இல் 'Perera' என்றும் படிவத்தில் 'Parera' என்றும் உள்ளது. சமர்ப்பிக்கும் முன் சரிபார்க்கவும்.",
        },
      ],
      spoken_summary:
        "வீட்டை விட்டு புறப்படுவதற்கு முன் இதைச் சரிசெய்யவும். உங்கள் MTA 6 படிவத்தில் கையொப்பங்களும் கிராம அலுவலர் சான்றொப்பமும் இல்லை, மேலும் பெயர் எழுத்துப்பிழை வேறுபாடும் உள்ளது.",
      source_url: "https://dmt.gov.lk",
      last_verified: "2026-12-04",
      disclaimer:
        "இது முன்னாயத்த சரிபார்ப்பு மட்டுமே — அதிகாரப்பூர்வ அரச முடிவல்ல. சந்தேகங்களை தகவல் கவுண்டரில் உறுதிப்படுத்தவும்.",
      masked_preview: {
        detected_nic: "1995****5678",
        detected_address: "[REDACTED ADDRESS]",
      },
    };
  }

  return {
    pack_id: packId,
    language: "en",
    overall_status: "fix_before_you_go",
    issues: [
      {
        type: "signature_present",
        severity: "blocking",
        document: "Form MTA 6",
        message:
          "The current owner signature, new owner signature, and Grama Niladhari / JP attestation seal are blank on Form MTA 6.",
      },
      {
        type: "name_match",
        severity: "warning",
        document: "NIC vs Form MTA 6",
        message:
          "Possible spelling difference detected: 'Perera' on the NIC appears as 'Parera' on the transfer form. Double-check before submitting.",
      },
    ],
    spoken_summary:
      "Stop before you leave home. Your Form MTA 6 is missing signatures and attestation, and there is a possible Perera versus Parera spelling difference.",
    source_url: "https://dmt.gov.lk",
    last_verified: "2026-12-04",
    disclaimer:
      "Readiness check only, not an official government decision. Please confirm edge cases at the information counter.",
    masked_preview: {
      detected_nic: "1995****5678",
      detected_address: "[REDACTED ADDRESS]",
    },
  };
}

export function getMockDecodeResponse(language: Language): DecodeResponse {
  if (language === "si") {
    return {
      language: "si",
      what_it_is:
        "MTA 6 පෝරමයේ ග්‍රාම නිලධාරී හෝ සාම විනිසුරු සහතික මුද්‍රාව නොමැති නිසා WP CAA-9876 වාහනයේ හිමිකම් පැවරීම තාවකාලිකව අත්හිටුවා ඇති බව දන්වන මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තුවේ ලිපියකි.",
      what_to_do:
        "MTA 6 පෝරමය ග්‍රාම නිලධාරී හෝ සාම විනිසුරුවරයෙකු ලවා නිසි ලෙස සහතික කරවාගෙන වේරහැර කාර්යාලයේ 04 වන කවුන්ටරයට භාර දෙන්න.",
      deadline: "2026-12-18",
      reference_number: "DMT/WP/TRF/2026/402",
      spoken_text:
        "මේ ලිපිය එවා තියෙන්නේ මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තුවෙන්. MTA 6 පෝරමයේ සහතික මුද්‍රාව අඩු නිසා WP CAA-9876 වාහනයේ අයිතිය පැවරීම තාවකාලිකව නවත්වලා තියෙනවා. 2026 දෙසැම්බර් 18 හෝ ඊට පෙර සහතික කළ පෝරමය වේරහැර කාර්යාලයේ 4 වෙනි කවුන්ටරයට භාර දෙන්න. දින සහ යොමු අංක මුල් ලිපියෙන් නැවත පරීක්ෂා කරගන්න.",
      verification_note:
        "දින, යොමු අංක සහ මුදල් ප්‍රමාණ සෑම විටම මුල් ලිපිය සමඟ සසඳා තහවුරු කරගන්න.",
    };
  }

  if (language === "ta") {
    return {
      language: "ta",
      what_it_is:
        "MTA 6 படிவத்தில் சான்றொப்ப முத்திரை இல்லாததால் WP CAA-9876 வாகன உரிமை மாற்றம் தற்காலிகமாக நிறுத்தி வைக்கப்பட்டுள்ளதாக மோட்டார் போக்குவரத்துத் திணைக்களம் அனுப்பிய அறிவிப்புக் கடிதம்.",
      what_to_do:
        "MTA 6 படிவத்தை கிராம அலுவலர் அல்லது சமாதான நீதவானிடம் முறையாகச் சான்றுரைத்து வேரஹெர அலுவலகத்தின் கவுண்டர் 04-இல் சமர்ப்பிக்கவும்.",
      deadline: "2026-12-18",
      reference_number: "DMT/WP/TRF/2026/402",
      spoken_text:
        "மோட்டார் போக்குவரத்துத் திணைக்களத்திலிருந்து வந்த இந்தக் கடிதத்தில், MTA 6 படிவத்தில் சான்றொப்பம் இல்லாததால் WP CAA-9876 வாகன உரிமை மாற்றம் நிறுத்தி வைக்கப்பட்டுள்ளதாகக் கூறப்பட்டுள்ளது. சான்றுரைக்கப்பட்ட படிவத்தை 2026 டிசம்பர் 18 அல்லது அதற்கு முன் வேரஹெர அலுவலக கவுண்டர் 4-இல் சமர்ப்பிக்கவும். அனைத்து திகதிகளையும் எண்களையும் அசல் கடிதத்துடன் சரிபார்க்கவும்.",
      verification_note:
        "திகதிகள், குறிப்பு எண்கள் மற்றும் தொகைகளை எப்போதும் அசல் கடிதத்துடன் சரிபார்த்து உறுதிப்படுத்தவும்.",
    };
  }

  return {
    language: "en",
    what_it_is:
      "Notice from the Department of Motor Traffic suspending vehicle ownership transfer for WP CAA-9876 due to missing attestation on Form MTA 6.",
    what_to_do:
      "Get Form MTA 6 properly attested by a Grama Niladhari or Justice of the Peace and submit it to Counter 04, Werahera Office.",
    deadline: "2026-12-18",
    reference_number: "DMT/WP/TRF/2026/402",
    spoken_text:
      "This letter from the Department of Motor Traffic says your vehicle transfer for WP CAA-9876 is on hold because Form MTA 6 is missing attestation. Submit the attested form to Counter 04 at Werahera on or before December 18, 2026. Please check all dates and amounts against your original letter.",
    verification_note:
      "Always verify all dates, reference numbers, and amounts against the original physical letter.",
  };
}

export function getMockGazetteResponse(
  language: Language,
): GazetteMatchResponse {
  if (language === "si") {
    return {
      language: "si",
      gazette_issue: "SAMPLE-2026-11-27",
      matches: [
        {
          notice_id: "GAZ-003",
          rank: 1,
          title: "Information & Communication Technology Assistant (ICTA)",
          department: "Department of Motor Traffic",
          district: "Colombo",
          closing_date: "2026-12-22",
          page_reference: "Part I: Sec (IIA), Page 23",
          reason:
            "ඔයාගේ උසස් පෙළ සමත්වීම, තොරතුරු තාක්ෂණ ඩිප්ලෝමාව සහ කොළඹ ප්‍රදේශයේ රජයේ රැකියා අපේක්ෂාවට මේ තනතුර හොඳින්ම ගැළපෙනවා.",
          rehearse_pack_id: "gazette-job-application",
        },
        {
          notice_id: "GAZ-004",
          rank: 2,
          title:
            "Management Service Officer (MSO) — Limited & Open Recruitment",
          department: "Ministry of Finance",
          district: "All Island",
          closing_date: "2027-01-05",
          page_reference: "Part I: Sec (IIA), Page 27",
          reason:
            "සාමාන්‍ය පෙළ සහ උසස් පෙළ සුදුසුකම් සපුරා ඇති නිසා දිවයින පුරා බඳවාගන්නා මෙම කළමනාකරණ සේවා නිලධාරී විභාගයටත් ඔයාට අයදුම් කරන්න පුළුවන්.",
          rehearse_pack_id: "gazette-job-application",
        },
      ],
      spoken_summary:
        "ඔයාගේ සුදුසුකම්වලට හොඳින්ම ගැළපෙන ගැසට් නිවේදන 2ක් හමු වුණා. පළමුවැන්න මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තුවේ තොරතුරු තාක්ෂණ සහකාර තනතුර — අවසන් දිනය 2026 දෙසැම්බර් 22, පළමු කොටසේ 2A වගන්තියේ 23 වන පිටුව බලන්න.",
      disclaimer:
        "අයදුම් කිරීමට පෙර සුදුසුකම් සහ අවසන් දිනයන් සඳහන් ගැසට් පිටුවෙන් සෘජුවම තහවුරු කරගන්න.",
    };
  }

  if (language === "ta") {
    return {
      language: "ta",
      gazette_issue: "SAMPLE-2026-11-27",
      matches: [
        {
          notice_id: "GAZ-003",
          rank: 1,
          title: "Information & Communication Technology Assistant (ICTA)",
          department: "Department of Motor Traffic",
          district: "Colombo",
          closing_date: "2026-12-22",
          page_reference: "Part I: Sec (IIA), Page 23",
          reason:
            "உங்கள் உயர்தர சித்தி, தகவல் தொழில்நுட்ப டிப்ளோமா மற்றும் கொழும்பு மாவட்ட விருப்பத்திற்கு இந்தப் பதவி மிகவும் பொருந்துகிறது.",
          rehearse_pack_id: "gazette-job-application",
        },
        {
          notice_id: "GAZ-004",
          rank: 2,
          title:
            "Management Service Officer (MSO) — Limited & Open Recruitment",
          department: "Ministry of Finance",
          district: "All Island",
          closing_date: "2027-01-05",
          page_reference: "Part I: Sec (IIA), Page 27",
          reason:
            "சாதாரண தர மற்றும் உயர்தர தகுதிகளைக் கொண்டுள்ளதால் நாடளாவிய முகாமைத்துவ சேவை உத்தியோகத்தர் பதவிக்கும் விண்ணப்பிக்கலாம்.",
          rehearse_pack_id: "gazette-job-application",
        },
      ],
      spoken_summary:
        "உங்கள் தகுதிகளுக்குப் பொருந்தும் 2 வர்த்தமானி அறிவிப்புகள் கிடைத்துள்ளன. முதலாவது மோட்டார் போக்குவரத்துத் திணைக்களத்தின் தகவல் தொழில்நுட்ப உதவியாளர் பதவி — இறுதித் திகதி 2026 டிசம்பர் 22, பகுதி 1 பிரிவு 2A பக்கம் 23-ஐப் பார்க்கவும்.",
      disclaimer:
        "விண்ணப்பிப்பதற்கு முன் தகுதி மற்றும் இறுதித் திகதிகளை குறிப்பிடப்பட்ட வர்த்தமானிப் பக்கத்தில் நேரடியாக உறுதிப்படுத்தவும்.",
    };
  }

  return {
    language: "en",
    gazette_issue: "SAMPLE-2026-11-27",
    matches: [
      {
        notice_id: "GAZ-003",
        rank: 1,
        title: "Information & Communication Technology Assistant (ICTA)",
        department: "Department of Motor Traffic",
        district: "Colombo",
        closing_date: "2026-12-22",
        page_reference: "Part I: Sec (IIA), Page 23",
        reason:
          "Directly fits your G.C.E. A/L passes, ICT Diploma, and preference for government IT/clerical posts in Colombo.",
        rehearse_pack_id: "gazette-job-application",
      },
      {
        notice_id: "GAZ-004",
        rank: 2,
        title: "Management Service Officer (MSO) — Limited & Open Recruitment",
        department: "Ministry of Finance",
        district: "All Island",
        closing_date: "2027-01-05",
        page_reference: "Part I: Sec (IIA), Page 27",
        reason:
          "Matches your O/L and A/L qualifications for islandwide government clerical recruitment.",
        rehearse_pack_id: "gazette-job-application",
      },
    ],
    spoken_summary:
      "Found 2 matching notices: top match is Information and Communication Technology Assistant at the Department of Motor Traffic, closing December 22, 2026, on Part 1 Section 2A page 23.",
    disclaimer:
      "Verify eligibility criteria and closing dates directly on the referenced Gazette page before applying.",
  };
}

export function getMockRehearseTurn(params: {
  packId: string;
  mode: RehearseMode;
  language: Language;
  turnNumber: number;
  userText: string;
  gazetteTitle?: string | null;
}): RehearseTurnResponse {
  const { packId, mode, language, turnNumber, userText, gazetteTitle } = params;
  const isGazette = packId === "gazette-job-application";

  if (isGazette) {
    if (mode === "clerk") {
      const replyByLang: Record<Language, string> = {
        en: `You are applying for ${gazetteTitle || "this Gazette post"}. Have you checked the closing date on the referenced Gazette page, signed the specimen declaration, and attached certified copies of your NIC and qualification certificates?`,
        si: `ඔයා ඉල්ලුම් කරන්නේ ${gazetteTitle || "මේ ගැසට් තනතුරට"}. සඳහන් ගැසට් පිටුවේ අවසන් දිනය බලලා ආදර්ශ අයදුම්පතේ ප්‍රකාශයට අත්සන් කරලා, හැඳුනුම්පතේ සහ අධ්‍යාපන සහතිකවල සහතික කළ පිටපත් අමුණලා තියෙනවද?`,
        ta: `நீங்கள் ${gazetteTitle || "இந்த வர்த்தமானிப் பதவிக்கு"} விண்ணப்பிக்கிறீர்கள். குறிப்பிடப்பட்ட வர்த்தமானிப் பக்கத்தில் இறுதித் திகதியைச் சரிபார்த்து, மாதிரி விண்ணப்பத்தில் கையொப்பமிட்டு, NIC மற்றும் கல்விச் சான்றிதழ்களின் சான்றுரைக்கப்பட்ட பிரதிகளை இணைத்துள்ளீர்களா?`,
      };
      return {
        session_id: "reh_mock_gaz",
        mode: "clerk",
        language,
        user_transcript: userText,
        reply_text: replyByLang[language],
        audio_base64: null,
        audio_mime_type: null,
        suggested_action: "switch_to_coach",
        turn_number: turnNumber,
      };
    }

    const coachReplyByLang: Record<Language, string> = {
      en: "Before submitting, verify on the cited Gazette page whether this post requires registered post or counter hand-delivery. Sign the applicant declaration neatly, make sure your name and NIC match your certificates, and confirm any exam fee at the information counter.",
      si: "භාර දෙන්න කලින් සඳහන් ගැසට් පිටුවෙන් බලන්න මේ අයදුම්පත ලියාපදිංචි තැපෑලෙන්ද කවුන්ටරයටද දෙන්න ඕන කියලා. ප්‍රකාශයට පැහැදිලිව අත්සන් කරලා හැඳුනුම්පතේ සහ සහතිකවල නම හරියටම ගැළපෙනවද බලන්න; විභාග ගාස්තුව ගැන සැකයක් තියෙනවා නම් තොරතුරු කවුන්ටරයෙන් තහවුරු කරගන්න.",
      ta: "சமர்ப்பிக்கும் முன் குறிப்பிடப்பட்ட வர்த்தமானிப் பக்கத்தில் பதிவுத் தபால் மூலமா அல்லது கவுண்டரிலா கொடுக்க வேண்டும் எனச் சரிபார்க்கவும். விண்ணப்ப உறுதிமொழியில் கையொப்பமிட்டு, NIC மற்றும் சான்றிதழ்களில் பெயர் சரியாகப் பொருந்துகிறதா எனப் பார்த்து, பரீட்சைக் கட்டணத்தை தகவல் கவுண்டரில் உறுதிப்படுத்தவும்.",
    };
    return {
      session_id: "reh_mock_gaz",
      mode: "coach",
      language,
      user_transcript: userText,
      reply_text: coachReplyByLang[language],
      audio_base64: null,
      audio_mime_type: null,
      suggested_action: "finish_and_report",
      turn_number: turnNumber,
    };
  }

  if (mode === "clerk") {
    const dmtClerkByLang: Record<Language, string> = {
      en: "Where is the Grama Niladhari or JP attestation seal on your Form MTA 6? Without that official seal, both seller and buyer signatures, and the original CR book, I cannot accept this transfer at the counter.",
      si: "ඔයාගේ MTA 6 පෝරමයේ ග්‍රාම නිලධාරී හෝ සාම විනිසුරු සහතික මුද්‍රාව කෝ? ඒ නිල මුද්‍රාවත්, විකුණුම්කරුගේ සහ ගැනුම්කරුගේ අත්සන් දෙකත්, මුල් CR පොතත් නැතුව මට කවුන්ටරයෙන් මේක භාරගන්න බැහැ.",
      ta: "உங்கள் MTA 6 படிவத்தில் கிராம அலுவலர் அல்லது சமாதான நீதவான் சான்றொப்ப முத்திரை எங்கே? அந்த முத்திரை, இரு தரப்பினரின் கையொப்பங்கள் மற்றும் அசல் CR புத்தகம் இல்லாமல் கவுண்டரில் இதை ஏற்க முடியாது.",
    };
    return {
      session_id: "reh_mock_dmt",
      mode: "clerk",
      language,
      user_transcript: userText,
      reply_text: dmtClerkByLang[language],
      audio_base64: null,
      audio_mime_type: null,
      suggested_action: "switch_to_coach",
      turn_number: turnNumber,
    };
  }

  const dmtCoachByLang: Record<Language, string> = {
    en: "Don't queue yet — get Form MTA 6 attested by your Grama Niladhari or a JP first, and make sure both parties signed Form MTA 6 and MTA 8 within 14 days. Keep the original CR book, valid Revenue Licence, and NIC copies on top of your folder, and confirm the exact fee at the information counter.",
    si: "තවම පෝලිමට යන්න එපා — මුලින්ම ග්‍රාම නිලධාරී හෝ සාම විනිසුරු කෙනෙක් ලවා MTA 6 පෝරමය සහතික කරගෙන, දෙපාර්ශවයම දින 14ක් ඇතුළත අත්සන් කරලා තියෙනවද බලන්න. මුල් CR පොත, වලංගු ආදායම් බලපත්‍රය සහ NIC පිටපත් ෆයිල් එක උඩින්ම තියාගෙන ගාස්තුව තොරතුරු කවුන්ටරයෙන් අහගන්න.",
    ta: "இப்போது வரிசையில் நிற்க வேண்டாம் — முதலில் கிராம அலுவலர் அல்லது சமாதான நீதவானிடம் MTA 6 படிவத்தைச் சான்றுரைத்து, இருவரும் 14 நாட்களுக்குள் கையொப்பமிட்டுள்ளீர்களா எனப் பாருங்கள். அசல் CR புத்தகம், செல்லுபடியாகும் வருமானவரி அனுமதிப்பத்திரம் மற்றும் NIC பிரதிகளை கோப்பின் மேல் வைத்து, கட்டணத்தை தகவல் கவுண்டரில் உறுதிப்படுத்தவும்.",
  };
  return {
    session_id: "reh_mock_dmt",
    mode: "coach",
    language,
    user_transcript: userText,
    reply_text: dmtCoachByLang[language],
    audio_base64: null,
    audio_mime_type: null,
    suggested_action: "finish_and_report",
    turn_number: turnNumber,
  };
}

export function getMockRehearseReport(params: {
  packId: string;
  language: Language;
}): RehearseReportResponse {
  const { packId, language } = params;
  const isGazette = packId === "gazette-job-application";

  if (isGazette) {
    if (language === "si") {
      return {
        pack_id: packId,
        language: "si",
        readiness: "needs_fixes",
        would_be_rejected: [
          "ආදර්ශ අයදුම්පතේ අයදුම්කරුගේ ප්‍රකාශයට අත්සන් නොකිරීම හෝ අවසන් දිනය ඉක්මවීම",
          "හැඳුනුම්පතේ සහ අධ්‍යාපන සහතිකවල නම හෝ අංක අතර පරස්පරතා තිබීම",
        ],
        what_to_bring: [
          "ගැසට් නිවේදනයේ ආදර්ශයට අනුව සම්පූර්ණ කර අත්සන් කළ අයදුම්පත",
          "ජාතික හැඳුනුම්පත, උප්පැන්න සහතිකය සහ අධ්‍යාපන සහතිකවල සහතික කළ පිටපත්",
        ],
        what_to_say: [
          "ආයුබෝවන්, මම රජයේ ගැසට් පත්‍රයේ පළ වූ රැකියා දැන්වීමකට අයදුම්පතක් භාර දෙන්න ආවේ.",
          "කරුණාකරලා මේ දැන්වීමේ විභාග ගාස්තුව සහ භාර දෙන කවුන්ටරය තහවුරු කරන්න පුළුවන්ද?",
        ],
        spoken_summary:
          "අයදුම්පත යවන්න කලින් සඳහන් ගැසට් පිටුවෙන් අවසන් දිනය සහ විභාග ගාස්තුව තහවුරු කරගෙන, ප්‍රකාශයට අත්සන් කර සහතික පිටපත් අමුණන්න.",
        source_url: null,
        last_verified: "2026-12-07",
      };
    }
    if (language === "ta") {
      return {
        pack_id: packId,
        language: "ta",
        readiness: "needs_fixes",
        would_be_rejected: [
          "மாதிரி விண்ணப்ப உறுதிமொழியில் கையொப்பம் இல்லாமை அல்லது இறுதித் திகதிக்குப் பின் சமர்ப்பித்தல்",
          "NIC மற்றும் கல்விச் சான்றிதழ்களில் பெயர் வேறுபாடு",
        ],
        what_to_bring: [
          "வர்த்தமானி மாதிரியின்படி பூர்த்தி செய்து கையொப்பமிட்ட விண்ணப்பப் படிவம்",
          "NIC, பிறப்புச் சான்றிதழ் மற்றும் கல்விச் சான்றிதழ்களின் சான்றுரைக்கப்பட்ட பிரதிகள்",
        ],
        what_to_say: [
          "வணக்கம், அரச வர்த்தமானியில் வெளியான வேலை அறிவிப்பிற்கு விண்ணப்பம் சமர்ப்பிக்க வந்துள்ளேன்.",
          "இந்த அறிவிப்பிற்கான பரீட்சைக் கட்டணம் மற்றும் சமர்ப்பிக்கும் கவுண்டரை உறுதிப்படுத்த முடியுமா?",
        ],
        spoken_summary:
          "விண்ணப்பிக்கும் முன் குறிப்பிடப்பட்ட வர்த்தமானிப் பக்கத்தில் இறுதித் திகதியையும் பரீட்சைக் கட்டணத்தையும் உறுதிப்படுத்தி, விண்ணப்பத்தில் கையொப்பமிட்டு சான்றிதழ் பிரதிகளை இணைக்கவும்.",
        source_url: null,
        last_verified: "2026-12-07",
      };
    }
    return {
      pack_id: packId,
      language: "en",
      readiness: "needs_fixes",
      would_be_rejected: [
        "Missing applicant signature on the specimen form or submitting after the Gazette closing date",
        "Name spelling or NIC mismatch across application form and certificates",
      ],
      what_to_bring: [
        "Completed & signed specimen application form matching the exact Gazette post title and code",
        "NIC, Birth Certificate, and certified educational/professional qualification copies",
      ],
      what_to_say: [
        "Good morning, I am submitting an application for a post advertised in the Government Gazette.",
        "Could you please confirm the exact closing date, exam fee, and submission counter for this notice?",
      ],
      spoken_summary:
        "Before applying, double-check the closing date and fee on the referenced Gazette page, sign the declaration, and attach your certified qualification copies.",
      source_url: null,
      last_verified: "2026-12-07",
    };
  }

  if (language === "si") {
    return {
      pack_id: packId,
      language: "si",
      readiness: "not_ready",
      would_be_rejected: [
        "MTA 6 පෝරමයේ ග්‍රාම නිලධාරී හෝ සාම විනිසුරු සහතික මුද්‍රාව නොමැති වීම",
      ],
      what_to_bring: [
        "දෙපාර්ශවයම අත්සන් කර ග්‍රාම නිලධාරී හෝ JP සහතික කළ MTA 6 සහ MTA 8 පෝරම",
        "මුල් ලියාපදිංචි සහතිකය (CR පොත), වලංගු ආදායම් බලපත්‍රය, දුම් සහතිකය සහ NIC පිටපත්",
      ],
      what_to_say: [
        "ආයුබෝවන්, මම වාහන අයිතිය මාරු කිරීමේ සහතික කළ MTA 6 සහ MTA 8 අයදුම්පත් භාර දෙන්න ආවේ.",
      ],
      spoken_summary:
        "MTA 6 පෝරමය සහතික කර නැති නිසා කවුන්ටරයෙන් හරවා යැවීමට ඉඩ තිබුණා. කාර්යාලයට යන්න කලින් ග්‍රාම නිලධාරී හෝ සාම විනිසුරු මුද්‍රාව ලබාගන්න.",
      source_url: "https://dmt.gov.lk",
      last_verified: "2026-12-04",
    };
  }

  if (language === "ta") {
    return {
      pack_id: packId,
      language: "ta",
      readiness: "not_ready",
      would_be_rejected: [
        "MTA 6 படிவத்தில் கிராம அலுவலர் அல்லது சமாதான நீதவான் சான்றொப்ப முத்திரை இல்லாமை",
      ],
      what_to_bring: [
        "இரு தரப்பினரும் கையொப்பமிட்டு சான்றுரைக்கப்பட்ட MTA 6 மற்றும் MTA 8 படிவங்கள்",
        "அசல் CR புத்தகம், செல்லுபடியாகும் வருமானவரி அனுமதிப்பத்திரம், புகைச் சான்றிதழ் மற்றும் NIC பிரதிகள்",
      ],
      what_to_say: [
        "வணக்கம், வாகன உரிமை மாற்றத்திற்கான சான்றுரைக்கப்பட்ட MTA 6 மற்றும் MTA 8 படிவங்களைச் சமர்ப்பிக்க வந்துள்ளேன்.",
      ],
      spoken_summary:
        "MTA 6 படிவம் சான்றுரைக்கப்படாததால் கவுண்டரில் திருப்பி அனுப்பப்பட்டிருப்பீர்கள். செல்வதற்கு முன் கிராம அலுவலர் அல்லது JP முத்திரையைப் பெறுங்கள்.",
      source_url: "https://dmt.gov.lk",
      last_verified: "2026-12-04",
    };
  }

  return {
    pack_id: packId,
    language: "en",
    readiness: "not_ready",
    would_be_rejected: [
      "Missing Grama Niladhari / Justice of the Peace attestation seal on Form MTA 6",
    ],
    what_to_bring: [
      "Form MTA 6 and MTA 8 signed by both current and new owners, with GN / JP attestation on MTA 6",
      "Original Certificate of Registration (CR book), valid Revenue Licence, Emission Certificate, and NIC copies",
    ],
    what_to_say: [
      "Good morning, here are my attested Form MTA 6 and MTA 8 along with the original CR book and NIC copies for ownership transfer.",
    ],
    spoken_summary:
      "You would have been turned away because Form MTA 6 is not attested. Get your Grama Niladhari or JP seal before visiting the counter.",
    source_url: "https://dmt.gov.lk",
    last_verified: "2026-12-04",
  };
}
