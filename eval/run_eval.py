"""Counter Buddy — Evaluation Runner (`eval/run_eval.py`).

Owner: Sonal (Voice & AI Core).
Runs Kaveen's synthetic SAMPLE evaluation sets (`eval/cases.csv`) against
`scan_documents_in_memory` strictly in memory (never writes copies to disk),
printing per-case results, overall status accuracy, planted defect catch rate,
false positives/negatives, and average latency.

Optionally runs `eval/gazette-queries.csv` against `match_gazette_profile`
when `--with-gazette` is passed.

Usage (from `gov-buddy/`):
    uv run --directory backend python ../eval/run_eval.py
    uv run --directory backend python ../eval/run_eval.py --case set_01 --case set_04
    uv run --directory backend python ../eval/run_eval.py --limit 3
    uv run --directory backend python ../eval/run_eval.py --with-gazette
"""

from __future__ import annotations

import argparse
import csv
import json
import mimetypes
import sys
import time
from dataclasses import asdict, dataclass
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
BACKEND_DIR = REPO_ROOT / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

from app.agents.scan import scan_documents_in_memory  # noqa: E402
from app.gemini_client import get_auth_mode, get_standard_model  # noqa: E402
from app.privacy import configure_private_logging  # noqa: E402


@dataclass
class ScanCaseResult:
    case_id: str
    pack_id: str
    language: str
    expected_status: str
    predicted_status: str
    status_ok: bool
    expected_defects: list[str]
    detected_defects: list[str]
    missed_defects: list[str]
    extra_defects: list[str]
    latency_ms: float
    description: str
    error: str | None = None


@dataclass
class GazetteCaseResult:
    query_id: str
    language: str
    expected_ids: list[str]
    returned_ids: list[str]
    hit: bool
    latency_ms: float
    error: str | None = None


def _split_semicolon(raw: str) -> list[str]:
    return [item.strip() for item in (raw or "").split(";") if item.strip()]


def load_scan_cases(csv_path: Path) -> list[dict[str, str]]:
    with csv_path.open("r", encoding="utf-8-sig", newline="") as fh:
        return list(csv.DictReader(fh))


def run_scan_eval(
    csv_path: Path,
    *,
    case_filter: set[str] | None = None,
    limit: int | None = None,
) -> list[ScanCaseResult]:
    rows = load_scan_cases(csv_path)
    if case_filter:
        rows = [r for r in rows if r["case_id"].strip() in case_filter]
    if limit is not None:
        rows = rows[:limit]

    results: list[ScanCaseResult] = []
    for row in rows:
        case_id = row["case_id"].strip()
        pack_id = row["pack_id"].strip()
        language = row["language"].strip()
        rel_files = _split_semicolon(row["files"])
        expected_status = row["expected_overall_status"].strip()
        expected_defects = sorted(set(_split_semicolon(row["expected_defect_types"])))
        description = row.get("planted_defect_description", "").strip()

        images: list[tuple[bytes, str]] = []
        for rel in rel_files:
            img_path = REPO_ROOT / rel
            if not img_path.is_file():
                raise FileNotFoundError(f"[{case_id}] Sample image not found: {img_path}")
            mime_type = mimetypes.guess_type(img_path.name)[0] or "image/png"
            images.append((img_path.read_bytes(), mime_type))

        t0 = time.perf_counter()
        try:
            resp = scan_documents_in_memory(
                images=images,
                pack_id=pack_id,
                language=language,  # type: ignore[arg-type]
            )
            latency_ms = (time.perf_counter() - t0) * 1000
            detected_defects = sorted({issue.type for issue in resp.issues})
            expected_set = set(expected_defects)
            detected_set = set(detected_defects)

            missed = sorted(expected_set - detected_set)
            extra = sorted(detected_set - expected_set)

            results.append(
                ScanCaseResult(
                    case_id=case_id,
                    pack_id=pack_id,
                    language=language,
                    expected_status=expected_status,
                    predicted_status=resp.overall_status,
                    status_ok=(resp.overall_status == expected_status),
                    expected_defects=expected_defects,
                    detected_defects=detected_defects,
                    missed_defects=missed,
                    extra_defects=extra,
                    latency_ms=latency_ms,
                    description=description,
                )
            )
        except Exception as exc:  # noqa: BLE001
            latency_ms = (time.perf_counter() - t0) * 1000
            results.append(
                ScanCaseResult(
                    case_id=case_id,
                    pack_id=pack_id,
                    language=language,
                    expected_status=expected_status,
                    predicted_status="ERROR",
                    status_ok=False,
                    expected_defects=expected_defects,
                    detected_defects=[],
                    missed_defects=expected_defects,
                    extra_defects=[],
                    latency_ms=latency_ms,
                    description=description,
                    error=str(exc),
                )
            )

    return results


def run_gazette_eval(csv_path: Path) -> list[GazetteCaseResult]:
    from app.agents.gazette import match_gazette_profile

    with csv_path.open("r", encoding="utf-8-sig", newline="") as fh:
        rows = list(csv.DictReader(fh))

    results: list[GazetteCaseResult] = []
    for row in rows:
        query_id = row["query_id"].strip()
        language = row["language"].strip()
        profile_text = row["profile_text"].strip()
        expected_ids = _split_semicolon(row["expected_top_notice_ids"])

        t0 = time.perf_counter()
        try:
            resp = match_gazette_profile(
                profile_text=profile_text,
                language=language,
                max_results=5,
            )
            latency_ms = (time.perf_counter() - t0) * 1000
            returned_ids = [m.notice_id for m in resp.matches]
            hit = bool(set(expected_ids) & set(returned_ids))
            results.append(
                GazetteCaseResult(
                    query_id=query_id,
                    language=language,
                    expected_ids=expected_ids,
                    returned_ids=returned_ids,
                    hit=hit,
                    latency_ms=latency_ms,
                )
            )
        except Exception as exc:  # noqa: BLE001
            latency_ms = (time.perf_counter() - t0) * 1000
            results.append(
                GazetteCaseResult(
                    query_id=query_id,
                    language=language,
                    expected_ids=expected_ids,
                    returned_ids=[],
                    hit=False,
                    latency_ms=latency_ms,
                    error=str(exc),
                )
            )
    return results


def print_scan_report(results: list[ScanCaseResult]) -> dict[str, object]:
    print("\n=== Counter Buddy: Scan Evaluation Results ===")
    print(f"Auth Mode: {get_auth_mode()} | Model: {get_standard_model()} | Cases: {len(results)}\n")

    header = (
        f"{'Case':<8} {'Exp Status':<17} {'Pred Status':<17} {'Stat':<5} "
        f"{'Expected Defects':<28} {'Detected Defects':<28} {'ms':>6}"
    )
    print(header)
    print("-" * len(header))

    total_expected_defects = 0
    total_caught_defects = 0
    total_false_positives = 0
    total_false_negatives = 0
    status_matches = 0
    defect_cases_total = 0
    defect_cases_fully_caught = 0
    clean_cases_total = 0
    clean_cases_passed = 0

    for r in results:
        if r.status_ok:
            status_matches += 1

        exp_str = ",".join(r.expected_defects) or "(none)"
        det_str = ",".join(r.detected_defects) or "(none)"
        stat_flag = "PASS" if r.status_ok else "FAIL"
        print(
            f"{r.case_id:<8} {r.expected_status:<17} {r.predicted_status:<17} {stat_flag:<5} "
            f"{exp_str[:28]:<28} {det_str[:28]:<28} {r.latency_ms:>6.0f}"
        )
        if r.missed_defects:
            print(f"         -> MISSED (FN): {', '.join(r.missed_defects)} | {r.description}")
        if r.extra_defects:
            print(f"         -> EXTRA  (FP): {', '.join(r.extra_defects)}")
        if r.error:
            print(f"         -> ERROR: {r.error}")

        total_expected_defects += len(r.expected_defects)
        caught = len(r.expected_defects) - len(r.missed_defects)
        total_caught_defects += caught
        total_false_negatives += len(r.missed_defects)
        total_false_positives += len(r.extra_defects)

        if r.expected_defects:
            defect_cases_total += 1
            if not r.missed_defects:
                defect_cases_fully_caught += 1
        else:
            clean_cases_total += 1
            if r.status_ok and not r.extra_defects:
                clean_cases_passed += 1

    n = len(results)
    avg_ms = (sum(r.latency_ms for r in results) / n) if n else 0.0
    status_acc = (status_matches / n * 100.0) if n else 0.0
    defect_recall = (
        (total_caught_defects / total_expected_defects * 100.0) if total_expected_defects else 100.0
    )
    set_catch_rate = (
        (defect_cases_fully_caught / defect_cases_total * 100.0) if defect_cases_total else 100.0
    )

    print("\n--- Summary ---")
    print(f"Overall Status Accuracy : {status_matches}/{n} ({status_acc:.1f}%)")
    print(
        f"Planted Defect Catch    : {total_caught_defects}/{total_expected_defects} "
        f"defect instances ({defect_recall:.1f}%)"
    )
    print(
        f"Defect Sets Fully Caught: {defect_cases_fully_caught}/{defect_cases_total} "
        f"({set_catch_rate:.1f}%)"
    )
    if clean_cases_total:
        print(f"Clean Baseline Passed   : {clean_cases_passed}/{clean_cases_total}")
    print(f"False Negatives (Missed): {total_false_negatives}")
    print(f"False Positives (Extra) : {total_false_positives}")
    print(f"Average Latency         : {avg_ms:.0f} ms")

    return {
        "auth_mode": get_auth_mode(),
        "model": get_standard_model(),
        "cases_run": n,
        "overall_status_accuracy_pct": round(status_acc, 1),
        "defect_catch_rate_pct": round(defect_recall, 1),
        "defect_sets_fully_caught": f"{defect_cases_fully_caught}/{defect_cases_total}",
        "clean_baseline_passed": f"{clean_cases_passed}/{clean_cases_total}",
        "false_negatives": total_false_negatives,
        "false_positives": total_false_positives,
        "avg_latency_ms": round(avg_ms, 1),
        "results": [asdict(r) for r in results],
    }


def print_gazette_report(results: list[GazetteCaseResult]) -> dict[str, object]:
    print("\n=== Counter Buddy: Gazette Matcher Evaluation ===")
    hits = sum(1 for r in results if r.hit)
    avg_ms = (sum(r.latency_ms for r in results) / len(results)) if results else 0.0
    for r in results:
        flag = "HIT " if r.hit else "MISS"
        print(
            f"  {r.query_id} ({r.language}): {flag} | expected={r.expected_ids} | "
            f"returned={r.returned_ids} | {r.latency_ms:.0f} ms"
        )
        if r.error:
            print(f"           -> ERROR: {r.error}")
    pct = (hits / len(results) * 100.0) if results else 0.0
    print(f"Gazette Hit Rate: {hits}/{len(results)} ({pct:.1f}%) | Avg Latency: {avg_ms:.0f} ms")
    return {
        "hit_rate_pct": round(pct, 1),
        "hits": hits,
        "total": len(results),
        "avg_latency_ms": round(avg_ms, 1),
        "results": [asdict(r) for r in results],
    }


def main() -> int:
    configure_private_logging()
    parser = argparse.ArgumentParser(description="Run Counter Buddy evaluation suite.")
    parser.add_argument(
        "--cases-csv",
        type=Path,
        default=REPO_ROOT / "eval" / "cases.csv",
        help="Path to eval/cases.csv",
    )
    parser.add_argument(
        "--case",
        action="append",
        dest="cases",
        help="Run specific case_id(s), e.g. --case set_01 --case set_04",
    )
    parser.add_argument("--limit", type=int, default=None, help="Limit number of scan cases to run")
    parser.add_argument(
        "--with-gazette",
        action="store_true",
        help="Also run eval/gazette-queries.csv against match_gazette_profile",
    )
    parser.add_argument(
        "--json-out",
        type=Path,
        default=None,
        help="Optional path to write a structured JSON evaluation report",
    )
    args = parser.parse_args()

    case_filter = set(args.cases) if args.cases else None
    scan_results = run_scan_eval(args.cases_csv, case_filter=case_filter, limit=args.limit)
    summary: dict[str, object] = {"scan": print_scan_report(scan_results)}

    if args.with_gazette:
        gaz_results = run_gazette_eval(REPO_ROOT / "eval" / "gazette-queries.csv")
        summary["gazette"] = print_gazette_report(gaz_results)

    if args.json_out:
        args.json_out.parent.mkdir(parents=True, exist_ok=True)
        args.json_out.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"\nSaved JSON report to: {args.json_out}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
