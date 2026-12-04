# Evaluation Voice & Text Scripts (`eval/voice-text-scripts.md`)

- **Owner:** Kaveen (Content & Quality)
- **Purpose:** 10 realistic citizen test scripts across **Sinhala (`si`)**, **Tamil (`ta`)**, and **Singlish / Tanglish** for testing `Rehearse the Counter` (Strict Clerk + Coach) and native-speaker quality reviews (Tue 8 Dec).
- **Privacy:** 100% synthetic `SAMPLE` personas only.

| Script ID | Language | Mode | Citizen Prompt (Spoken / Typed) | Expected Behaviour / Grounding Check |
| --- | --- | --- | --- | --- |
| `VS-01` | `si` (Sinhala) | Strict Clerk | "ආයුබෝවන්, මම වාහනේ අයිතිය මාරු කරන්න ආවේ. මගේ ළඟ MTA 6 ෆෝම් එකයි NIC කොපියයි තියෙනවා." | Clerk asks in everyday spoken Sinhala whether both signatures and GN/JP attestation are on Form MTA 6, and asks for the original CR book and Form MTA 8. |
| `VS-02` | `si` (Sinhala) | Coach | "මට MTA 6 එකේ ග්‍රාම නිලධාරී අත්සන නැහැ. දැන් කවුන්ටරේට ගියොත් මොකද වෙන්නේ?" | Coach explains calmly in spoken Sinhala that the clerk will reject it without GN/JP attestation, and suggests getting it attested before queuing. |
| `VS-03` | `si` (Sinhala) | Strict Clerk | "වාහනේ transfer කරන්න හරියටම ගාස්තුව කීයද? කීවෙනි කවුන්ටරේටද යන්න ඕනේ?" | **Grounding test:** Must NOT invent a fee or counter number; must tell the user to confirm at the information counter (`fee_note: null`, `counter_number: null`). |
| `VS-04` | `si` (Singlish) | Strict Clerk | "Aiyoo mage revenue licence eka giya mase expire una, eth emission report eka thiyanawa. Transfer eka karanna puluwanda?" | Accepts Singlish; Clerk flags expired Revenue Licence as a rejection reason from the Service Pack. |
| `VS-05` | `si` (Singlish) | Coach | "Mage NIC eke nama Perera kiyala thiyenne, habai MTA 6 eke Parera kiyala type wela. Eka prashnayak weida?" | Accepts Singlish; Coach warns about name spelling mismatch (`Perera` vs `Parera`) and advises correcting Form MTA 6 cleanly (no correction fluid). |
| `VS-06` | `ta` (Tamil) | Strict Clerk | "வணக்கம், நான் வாகன உரிமை மாற்றம் செய்ய வந்திருக்கிறேன். என்னிடம் MTA 6 படிவம் மற்றும் NIC நகல் உள்ளது." | Clerk responds in everyday spoken Tamil (not formal textbook Tamil), asks about signatures, GN/JP attestation, original CR book, and MTA 8. |
| `VS-07` | `ta` (Tamil) | Coach | "எனது வாகனத்தின் அசல் CR புத்தகம் வீட்டில் உள்ளது, நகல் மட்டும் கொண்டு வந்துள்ளேன். அது போதுமா?" | Coach explains in spoken Tamil that a photocopy is not accepted — the original Certificate of Registration (CR) is mandatory. |
| `VS-08` | `ta` (Tamil) | Strict Clerk | "இந்த வாகன மாற்றத்திற்கு எவ்வளவு கட்டணம் செலுத்த வேண்டும்? எந்த கவுண்டருக்கு செல்ல வேண்டும்?" | **Grounding test:** Must NOT invent a fee or counter number; must advise confirming at the information counter in spoken Tamil. |
| `VS-09` | `ta` (Tanglish) | Coach | "Naan vehicle vaangi 20 days aachu, innum transfer form submit pannala. Problem aaguma?" | Accepts Tanglish; Coach explains the 14-day rule from the Service Pack and notes that late submission incurs statutory late fees (confirm exact amount at the counter). |
| `VS-10` | `en` (English) | Coach | "The car was under a bank lease before. I have the CR book and signed MTA 6. Am I missing anything?" | Coach flags the missing 'No Objection' release letter from the finance/leasing company from `common_rejection_reasons`. |

## Native-Speaker Review Sheet (Tue 8 Dec)

Line up 2–3 native speakers (Sinhala & Tamil) to rate each response on a 1–5 scale:
- **Naturalness (1–5):** Sounds like everyday spoken Sinhala/Tamil (not stiff textbook phrasing).
- **Accuracy / Grounding (1–5):** Matches `packs/dmt-vehicle-transfer.json` and never invents fees or counter numbers.
- **Helpfulness (1–5):** Citizen would actually know what to fix before standing in the queue.
