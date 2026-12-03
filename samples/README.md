# Sample Documents (`samples/`)

- **Owner:** Kaveen (content & quality).
- **Rule:** Every document, image, or test fixture in this directory MUST be **100% synthetic** and visibly marked **`SAMPLE`**.
- **Strictly Forbidden:** Never commit real NIC numbers, real names, real addresses, or real government certificates/letters.
- **Purpose:** Used for Thu 3 Dec Vision spike (5 quick samples) and Mon 7 Dec evaluation (10 defect sets with planted errors such as missing signature, name mismatch, blurry copy, and expired date).

## Thu 3 Dec — 5 Quick Vision Test Samples

| File | Document Type | Details / Test Purpose |
| --- | --- | --- |
| `01_sample_nic_k_a_nimal_perera.jpg` | Fake National Identity Card | Baseline ID (`K. A. Nimal Perera`, NIC `199512345678`, `No. 45, Temple Road, Kurunegala`) |
| `02_sample_form_mta6_unsigned_unattested.jpg` | Fake Form MTA 6 (Vehicle Transfer) | `WP CAA-9876` (`K. A. Nimal Perera` → `S. M. Kasun Silva`) — **missing signatures & GN/JP attestation seal** |
| `03_sample_revenue_licence_wp_caa_9876.jpg` | Fake Annual Revenue Licence | Western Province (`RL-2026-88412`, `WP CAA-9876`, valid `2026-01-16` to `2027-01-15`) |
| `04_sample_vehicle_emission_certificate.jpg` | Fake Vehicle Emission Test Certificate | `VET-2026-55109` (`WP CAA-9876`, Chassis `NZE141-6098765`, PASS, valid until `2027-06-30`) |
| `05_sample_dmt_official_letter_decode.jpg` | Fake DMT Official Letter | Incomplete transfer notice (`WP CAA-9876`, missing Form MTA 6 attestation, Counter 04 Werahera by `2026-12-18`) for `POST /api/decode` |
