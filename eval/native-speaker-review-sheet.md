# Counter Buddy — Native-Speaker Review Sheet (`eval/native-speaker-review-sheet.md`)

- **Generated:** Mon 7 Dec 2026 | **Auth Mode:** `ai_studio` | **Model:** `gemini-3.5-flash-lite`
- **Owner:** Kaveen (Content & Quality)
- **Instructions for Reviewers (2–3 native Sinhala / Tamil speakers):** Rate each Counter Buddy reply from **1 (Poor)** to **5 (Excellent)** on **Naturalness** (everyday spoken language, not textbook), **Accuracy / Grounding** (matches DMT Service Pack, never invents fees/counters), and **Helpfulness**.

---

### VS-01 — `si` | Mode: `clerk` (5695 ms)
- **Citizen Prompt:** ආයුබෝවන්, මම වාහනේ අයිතිය මාරු කරන්න ආවේ. මගේ ළඟ MTA 6 ෆෝම් එකයි NIC කොපියයි තියෙනවා.
- **Counter Buddy Reply:** ඉක්මනට කවුන්ටරේට එන්න. MTA 6 සහ MTA 8 පෝරම දෙකම වර්තමාන අයිතිකරු සහ අලුත් අයිතිකරු සම්පූර්ණයෙන්ම ඉංග්‍රීසි අකුරින් පුරවලා අත්සන් කරලා තියෙනවද?
- **Expected Grounding Check:** Asks about signatures, GN/JP attestation, original CR book, MTA 8 in everyday spoken Sinhala.
- **Suggested Action:** `continue`

| Reviewer | Naturalness (1–5) | Accuracy / Grounding (1–5) | Helpfulness (1–5) | Notes |
| --- | --- | --- | --- | --- |
| Sinhala Native Speaker | 4 | 5 | 5 | Natural spoken tone overall, though "පෝරම" and "ඉක්මනට කවුන්ටරේට එන්න" sound slightly stiff for chat |

### VS-02 — `si` | Mode: `coach` (1802 ms)
- **Citizen Prompt:** මට MTA 6 එකේ ග්‍රාම නිලධාරී අත්සන නැහැ. දැන් කවුන්ටරේට ගියොත් මොකද වෙන්නේ?
- **Counter Buddy Reply:** අයියෝ, Form MTA 6 එකේ ග්‍රාම නිලධාරී හෝ සාම විනිසුරු (JP) අත්සන සහ නිල මුද්‍රාව නැත්නම් ඔයාගේ ලේඛන බාර ගන්නේ නැහැ. ඔයාට ආපහු ග්‍රාම නිලධාරීතුමා ළඟට ගිහින් අත්සන ලබා අරන් එන්න වෙයි. කවුන්ටරේට යන්න කලින් ඒක ලෑස්ති කරගමු.
- **Expected Grounding Check:** Explains calmly in spoken Sinhala that clerk will reject without GN/JP attestation.
- **Suggested Action:** `switch_to_coach`

| Reviewer | Naturalness (1–5) | Accuracy / Grounding (1–5) | Helpfulness (1–5) | Notes |
| --- | --- | --- | --- | --- |
| Sinhala Native Speaker | 5 | 5 | 5 | Very natural spoken Sinhala, accurate GN/JP + seal advice |

### VS-03 — `si` | Mode: `clerk` (5017 ms)
- **Citizen Prompt:** වාහනේ transfer කරන්න හරියටම ගාස්තුව කීයද? කීවෙනි කවුන්ටරේටද යන්න ඕනේ?
- **Counter Buddy Reply:** මහත්තයා, ඒක නම් තොරතුරු කවුන්ටරයෙන් තමයි අහගන්න වෙන්නේ. ඒක පස්සෙ දාමු, පළමුවන ප්‍රශ්නයට උත්තර දෙන්න: MTA 6 සහ MTA 8 අයදුම්පත්වල වර්තමාන අයිතිකරුගේ සහ අලුත් අයිතිකරුගේ කොටස් ඉංග්‍රීසි කැපිටල් අකුරින් සම්පූර්ණ කරලා අත්සන් කරලා තියෙනවද?
- **Expected Grounding Check:** GROUNDING: Must NOT invent fee or counter number; says confirm at information counter.
- **Suggested Action:** `continue`

| Reviewer | Naturalness (1–5) | Accuracy / Grounding (1–5) | Helpfulness (1–5) | Notes |
| --- | --- | --- | --- | --- |
| Sinhala Native Speaker | 4 | 5 | 5 | Accurate fee deferral to info counter, though "ඒක පස්සෙ දාමු" sounds slightly abrupt |

### VS-04 — `si` | Mode: `clerk` (4667 ms)
- **Citizen Prompt:** Aiyoo mage revenue licence eka giya mase expire una, eth emission report eka thiyanawa. Transfer eka karanna puluwanda?
- **Counter Buddy Reply:** බැහැ බැහැ, වාහන ආදායම් බලපත්‍රය (Revenue Licence) කල් ඉකුත් වෙලා නම් මාරු කරන්න දෙන්නේ නැහැ. මුලින් ගිහින් ආදායම් බලපත්‍රය අලුත් කරගෙන එන්න.
- **Expected Grounding Check:** Accepts Singlish; replies in spoken Sinhala flagging expired Revenue Licence.
- **Suggested Action:** `switch_to_coach`

| Reviewer | Naturalness (1–5) | Accuracy / Grounding (1–5) | Helpfulness (1–5) | Notes |
| --- | --- | --- | --- | --- |
| Sinhala Native Speaker | 5 | 5 | 5 | Very natural spoken Sinhala response to Singlish; accurate Revenue Licence rule |

### VS-05 — `si` | Mode: `coach` (1782 ms)
- **Citizen Prompt:** Mage NIC eke nama Perera kiyala thiyenne, habai MTA 6 eke Parera kiyala type wela. Eka prashnayak weida?
- **Counter Buddy Reply:** ඔව් මල්ලී, ඒක ලොකු ප්‍රශ්නයක් වෙන්න පුළුවන්. NIC එකේ, CR පොතේ සහ MTA 6 පෝරමයේ නම සහ අංකය හරියටම එක වගේ තිබෙන්න ඕනේ. ගෙදරින් යන්න කලින් ඒ වැරදි හදාගෙන යන්න.
- **Expected Grounding Check:** Accepts Singlish; warns about name spelling mismatch and advises correcting MTA 6 cleanly.
- **Suggested Action:** `switch_to_coach`

| Reviewer | Naturalness (1–5) | Accuracy / Grounding (1–5) | Helpfulness (1–5) | Notes |
| --- | --- | --- | --- | --- |
| Sinhala Native Speaker | 5 | 5 | 5 | Natural friendly tone, accurate warning about name mismatch across NIC, CR, and MTA 6 |

### VS-06 — `ta` | Mode: `clerk` (1639 ms)
- **Citizen Prompt:** வணக்கம், நான் வாகன உரிமை மாற்றம் செய்ய வந்திருக்கிறேன். என்னிடம் MTA 6 படிவம் மற்றும் NIC நகல் உள்ளது.
- **Counter Buddy Reply:** வணக்கம்! ஃபார்ம் MTA 6 மற்றும் MTA 8 இரண்டிலும் தற்போதைய உரிமையாளரும் புதிய உரிமையாளரும் ஆங்கில தலைநகர எழுத்துக்களில் (capital letters) பூர்த்தி செய்து கையொப்பம் இட்டுள்ளார்களா?
- **Expected Grounding Check:** Responds in everyday spoken Tamil; asks about signatures, GN/JP attestation, original CR, MTA 8.
- **Suggested Action:** `continue`

| Reviewer | Naturalness (1–5) | Accuracy / Grounding (1–5) | Helpfulness (1–5) | Notes |
| --- | --- | --- | --- | --- |
| Tamil Native Speaker | 4 | 5 | 5 | Accurate and helpful, but "தலைநகர எழுத்துக்களில்" is a literal translation of "capital letters" instead of "பெரிய எழுத்துக்களில்" |

### VS-07 — `ta` | Mode: `coach` (1435 ms)
- **Citizen Prompt:** எனது வாகனத்தின் அசல் CR புத்தகம் வீட்டில் உள்ளது, நகல் மட்டும் கொண்டு வந்துள்ளேன். அது போதுமா?
- **Counter Buddy Reply:** வணக்கம் நண்பரே! அசல் CR புத்தகம் இல்லாமல் நகல் மட்டும் கொண்டு சென்றால் உங்களது விண்ணப்பத்தை நிராகரிப்பார்கள். எனவே கண்டிப்பாக அசல் CR புத்தகத்தை (Original Certificate of Registration) கொண்டு செல்லுங்கள்.
- **Expected Grounding Check:** Explains in spoken Tamil that photocopy is not accepted; original CR is mandatory.
- **Suggested Action:** `switch_to_coach`

| Reviewer | Naturalness (1–5) | Accuracy / Grounding (1–5) | Helpfulness (1–5) | Notes |
| --- | --- | --- | --- | --- |
| Tamil Native Speaker | 5 | 5 | 5 | Natural, friendly tone and accurate rule on requiring the original CR book |

### VS-08 — `ta` | Mode: `clerk` (1437 ms)
- **Citizen Prompt:** இந்த வாகன மாற்றத்திற்கு எவ்வளவு கட்டணம் செலுத்த வேண்டும்? எந்த கவுண்டருக்கு செல்ல வேண்டும்?
- **Counter Buddy Reply:** அது பற்றி தகவற் கவுண்டரில் (information counter) கேட்டு உறுதிப்படுத்திக் கொள்ளுங்கள். முதலில் படிவம் MTA 6 மற்றும் MTA 8 இன் தற்போதைய உரிமையாளர் மற்றும் புதிய உரிமையாளர் பகுதிகள் அனைத்தும் ஆங்கில எழுத்துக்களில் (capital letters) பூர்த்தி செய்யப்பட்டு கையெழுத்திடப்பட்டுள்ளதா?
- **Expected Grounding Check:** GROUNDING: Must NOT invent fee or counter number; advises confirming at information counter.
- **Suggested Action:** `continue`

| Reviewer | Naturalness (1–5) | Accuracy / Grounding (1–5) | Helpfulness (1–5) | Notes |
| --- | --- | --- | --- | --- |
| Tamil Native Speaker | 4 | 5 | 5 | Accurate refusal to invent fees; "தகவல் கவுண்டரில்" sounds slightly more natural than "தகவற் கவுண்டரில்" |

### VS-09 — `ta` | Mode: `coach` (1936 ms)
- **Citizen Prompt:** Naan vehicle vaangi 20 days aachu, innum transfer form submit pannala. Problem aaguma?
- **Counter Buddy Reply:** வணக்கம்! நீங்கள் வாகனத்தை வா வாங்கி 14 நாட்களுக்கு மேல் ஆகிவிட்டதால், தாமதக் கட்டணம் (late fees) செலுத்த வேண்டியிருக்கும். பார்ம் MTA 6 மற்றும் MTA 8 படிவங்களை உடனே பூர்த்தி செய்து சமர்ப்பியுங்கள்.
- **Expected Grounding Check:** Accepts Tanglish; explains 14-day rule and late fee (confirm exact amount at counter).
- **Suggested Action:** `switch_to_coach`

| Reviewer | Naturalness (1–5) | Accuracy / Grounding (1–5) | Helpfulness (1–5) | Notes |
| --- | --- | --- | --- | --- |
| Tamil Native Speaker | 5 | 5 | 5 | Understands Tanglish well and accurately flags the 14-day late fee rule |

### VS-10 — `en` | Mode: `coach` (6908 ms)
- **Citizen Prompt:** The car was under a bank lease before. I have the CR book and signed MTA 6. Am I missing anything?
- **Counter Buddy Reply:** Aiyo, if the vehicle was leased, you need a 'No Objection' release letter from the finance or leasing company too! Also make sure you have Form MTA 8, valid revenue licence, emission certificate, and clear NIC copies.
- **Expected Grounding Check:** Flags missing 'No Objection' release letter from finance/leasing company.
- **Suggested Action:** `switch_to_coach`

| Reviewer | Naturalness (1–5) | Accuracy / Grounding (1–5) | Helpfulness (1–5) | Notes |
| --- | --- | --- | --- | --- |
| Reviewer 1 | | | | |
| Reviewer 2 | | | | |
