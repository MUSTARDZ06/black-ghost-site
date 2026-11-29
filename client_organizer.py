#!/usr/bin/env python3
"""BLACK GHOST local client organizer.

Creates a safe, repeatable project directory structure for a client and writes
a formatted project brief. Run interactively:

    python client_organizer.py

The script prompts for:
    * Client Name
    * Selected Tier

Generated structure:
    ./CLIENTS/<Client_Name>/
        01_Raw_Footage/
        02_Edits_In_Progress/
        03_Sound_And_Assets/
        04_Final_Delivery/
        project_brief.txt

Security notes:
    * Client names are sanitized to avoid path traversal.
    * Output is constrained to the local CLIENTS directory.
    * No shell commands, network calls, or external dependencies are used.
"""

from __future__ import annotations

import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Final

PROJECT_ROOT: Final[Path] = Path(__file__).resolve().parent
CLIENTS_ROOT: Final[Path] = PROJECT_ROOT / "CLIENTS"
SUBFOLDERS: Final[tuple[str, ...]] = (
    "01_Raw_Footage",
    "02_Edits_In_Progress",
    "03_Sound_And_Assets",
    "04_Final_Delivery",
)

# Characters safe for a cross-platform directory name.
_UNSAFE_NAME_CHARS: Final[re.Pattern[str]] = re.compile(r"[^A-Za-z0-9_. -]+")
_WHITESPACE_RUNS: Final[re.Pattern[str]] = re.compile(r"\s+")

CHECKLIST: Final[tuple[str, ...]] = (
    "[ ] Confirm client contact, timeline, deliverables, and selected tier",
    "[ ] Collect raw footage in 01_Raw_Footage",
    "[ ] Create working edits in 02_Edits_In_Progress",
    "[ ] Gather music, SFX, graphics, and licensed assets in 03_Sound_And_Assets",
    "[ ] Export final approved versions to 04_Final_Delivery",
    "[ ] Run quality check: sync, color, captions, audio, metadata, and naming",
    "[ ] Get client approval before final delivery",
    "[ ] Archive project notes and backup final files",
)


def sanitize_client_name(client_name: str) -> str:
    """Return a safe directory name derived from user input.

    The function prevents path traversal, removes unsafe characters, collapses
    whitespace, and trims leading/trailing punctuation that can confuse
    filesystems. It raises ValueError if nothing safe remains.
    """
    name = client_name.strip()
    if not name:
        raise ValueError("Client Name cannot be empty.")

    name = _WHITESPACE_RUNS.sub("_", name)
    name = _UNSAFE_NAME_CHARS.sub("_", name)
    name = name.replace("..", "_").replace("/", "_").replace("\\", "_")
    name = name.strip("._- ")

    if not name or name in {".", ".."}:
        raise ValueError("Client Name does not contain a safe folder name.")

    return name


def _is_within(parent: Path, child: Path) -> bool:
    """Return True if child is inside parent after resolving paths."""
    try:
        child.resolve().relative_to(parent.resolve())
        return True
    except ValueError:
        return False


def format_project_brief(
    *,
    client_name: str,
    folder_name: str,
    selected_tier: str,
    created_at: datetime,
    client_dir: Path,
    subfolders: tuple[str, ...],
) -> str:
    """Build the formatted project_brief.txt contents."""
    timestamp_utc = created_at.astimezone(timezone.utc).isoformat(timespec="seconds")
    timestamp_local = created_at.astimezone().isoformat(timespec="seconds")

    subfolder_lines = "\n".join(f"  - {sub}" for sub in subfolders)
    checklist_lines = "\n".join(f"  {item}" for item in CHECKLIST)

    return f"""BLACK GHOST PROJECT BRIEF
==========================

Client Name: {client_name}
Folder Name: {folder_name}
Selected Tier: {selected_tier or "Not specified"}

Timestamp (UTC): {timestamp_utc}
Timestamp (Local): {timestamp_local}

Project Directory: {client_dir}

Generated Subfolders:
{subfolder_lines}

Checklist:
{checklist_lines}

Notes:
  - Keep raw footage unmodified in 01_Raw_Footage.
  - Keep working files in 02_Edits_In_Progress.
  - Keep licensed music, SFX, graphics, and fonts in 03_Sound_And_Assets.
  - Deliver only approved, checked exports in 04_Final_Delivery.
"""


def create_client_project(
    client_name: str,
    selected_tier: str,
    *,
    clients_root: Path = CLIENTS_ROOT,
) -> Path:
    """Create the client directory, subfolders, and project brief.

    Args:
        client_name: Human-entered client name. Sanitized for filesystem safety.
        selected_tier: Human-entered tier. Stored as text; not executed.
        clients_root: Root directory where clients are created.

    Returns:
        Path to the created client directory.

    Raises:
        ValueError: If client_name is empty or unsafe after sanitization.
        OSError: If directory creation or file writing fails.
    """
    raw_client_name = client_name.strip()
    safe_folder_name = sanitize_client_name(raw_client_name)
    safe_tier = (selected_tier or "").strip() or "Not specified"

    clients_root.mkdir(parents=True, exist_ok=True)
    client_dir = clients_root / safe_folder_name

    if not _is_within(clients_root, client_dir):
        raise ValueError("Resolved client directory escapes CLIENTS root.")

    client_dir.mkdir(parents=True, exist_ok=True)

    for subfolder in SUBFOLDERS:
        (client_dir / subfolder).mkdir(parents=True, exist_ok=True)

    created_at = datetime.now(timezone.utc).astimezone()
    brief = format_project_brief(
        client_name=raw_client_name,
        folder_name=safe_folder_name,
        selected_tier=safe_tier,
        created_at=created_at,
        client_dir=client_dir.resolve(),
        subfolders=SUBFOLDERS,
    )

    brief_path = client_dir / "project_brief.txt"
    brief_path.write_text(brief, encoding="utf-8")

    return client_dir


def main() -> int:
    """Interactive CLI entry point."""
    try:
        print("BLACK GHOST Client Organizer")
        print("----------------------------")
        client_name = input("Client Name: ").strip()
        selected_tier = input("Selected Tier: ").strip()

        client_dir = create_client_project(client_name, selected_tier)

        print(f"\nCreated client project: {client_dir.resolve()}")
        print("Subfolders:")
        for subfolder in SUBFOLDERS:
            print(f"  - {subfolder}")
        print(f"Project brief: {(client_dir / 'project_brief.txt').resolve()}")
        return 0
    except (ValueError, OSError) as exc:
        print(f"\nError: {exc}", file=sys.stderr)
        return 1
    except (KeyboardInterrupt, EOFError):
        print("\nCancelled.", file=sys.stderr)
        return 130


if __name__ == "__main__":
    raise SystemExit(main())
