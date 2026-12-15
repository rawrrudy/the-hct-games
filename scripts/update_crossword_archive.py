import json
import struct
import urllib.request
import urllib.error

from datetime import date, timedelta
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
PUZZLE_DIR = ROOT / "data" / "crossword" / "puzzles"
INDEX_PATH = ROOT / "data" / "crossword" / "index.json"

SOURCE_URL = "https://herbach.dnsalias.com/uc/uc{date}.puz"

ARCHIVE_DAYS = 30
TIMEOUT = 20


def validate_puz(data):
    """Validate a PUZ file and extract its title."""

    if len(data) < 0x34:
        raise ValueError("File is too small.")

    if data[2:14] != b"ACROSS&DOWN\x00":
        raise ValueError("Invalid PUZ signature.")

    width = data[0x2C]
    height = data[0x2D]
    clue_count = struct.unpack_from("<H", data, 0x2E)[0]

    if width != 15 or height != 15:
        raise ValueError(f"Unexpected dimensions: {width}x{height}")

    if clue_count == 0:
        raise ValueError("No clues found.")

    cell_count = width * height
    strings_offset = 0x34 + (cell_count * 2)

    if len(data) < strings_offset:
        raise ValueError("Incomplete grid data.")

    strings = []
    offset = strings_offset

    for _ in range(3 + clue_count):
        end = data.find(b"\x00", offset)

        if end == -1:
            raise ValueError("Incomplete PUZ string data.")

        value = data[offset:end].decode(
            "cp1252",
            errors="replace"
        )

        strings.append(value)
        offset = end + 1

    title = strings[0]

    if not title:
        raise ValueError("Puzzle title is empty.")

    return title


def load_existing_index():
    if not INDEX_PATH.exists():
        return []

    with INDEX_PATH.open("r", encoding="utf-8") as file:
        data = json.load(file)

    return data.get("puzzles", [])


def download_puzzle(puzzle_date):
    date_code = puzzle_date.strftime("%y%m%d")
    filename = f"uc{date_code}.puz"

    url = SOURCE_URL.format(date=date_code)

    request = urllib.request.Request(
        url,
        headers={"User-Agent": "HCT-Games-Crossword-Updater/1.0"}
    )

    with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
        data = response.read()

    title = validate_puz(data)

    PUZZLE_DIR.mkdir(parents=True, exist_ok=True)

    file_path = PUZZLE_DIR / filename

    file_path.write_bytes(data)

    return {
        "date": puzzle_date.isoformat(),
        "file": filename,
        "title": title,
        "available": True
    }


def main():
    print("\nHCT Games - Crossword Archive Updater")
    print("=" * 42)

    today = date.today()
    start_date = today - timedelta(days=ARCHIVE_DAYS - 1)

    print(f"Archive window: {start_date} to {today}")
    print(f"Target: {ARCHIVE_DAYS} days\n")

    existing_entries = load_existing_index()

    archive = {}

    for entry in existing_entries:
        try:
            entry_date = date.fromisoformat(entry["date"])
            file_path = PUZZLE_DIR / entry["file"]

            if (
                start_date <= entry_date <= today
                and file_path.is_file()
            ):
                archive[entry["date"]] = entry

        except (KeyError, ValueError, TypeError):
            continue

    successful = 0
    unavailable = 0

    for day_offset in range(ARCHIVE_DAYS):
        puzzle_date = start_date + timedelta(days=day_offset)
        date_string = puzzle_date.isoformat()

        print(f"[{date_string}] ", end="", flush=True)

        try:
            entry = download_puzzle(puzzle_date)
            archive[date_string] = entry

            successful += 1
            print(f"Downloaded: {entry['title']}")

        except urllib.error.HTTPError as error:
            unavailable += 1

            if error.code == 404:
                print("No puzzle available.")
            else:
                print(f"HTTP error: {error.code}")

        except Exception as error:
            unavailable += 1
            print(f"Skipped: {error}")

    puzzles = sorted(
        archive.values(),
        key=lambda item: item["date"],
        reverse=True
    )

    INDEX_PATH.parent.mkdir(parents=True, exist_ok=True)

    index_data = {
        "puzzles": puzzles
    }

    INDEX_PATH.write_text(
        json.dumps(index_data, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8"
    )

    print("\n" + "=" * 42)
    print("Archive update complete!")
    print(f"Newly downloaded: {successful}")
    print(f"Unavailable or skipped: {unavailable}")
    print(f"Total puzzles in archive: {len(puzzles)}")
    print(f"Updated: {INDEX_PATH}")


if __name__ == "__main__":
    main()
