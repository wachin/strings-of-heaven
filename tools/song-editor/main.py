#!/usr/bin/env python3
"""Strings of Heaven — desktop catalog editor (PyQt6).

The same form as the web page, but it writes one JSON file per song into
``shared/data/catalog/`` so the songs can be reviewed carefully, committed and
published for every device.

All music logic — validation, chord detection, catalog parsing, option labels —
comes from the shared TypeScript engine through ``bridge.py``. This file only
builds the UI and writes files.

    python tools/song-editor/main.py
"""

from __future__ import annotations

import html
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from PyQt6.QtCore import QSettings, Qt, QTimer
from PyQt6.QtGui import QAction, QFont, QFontDatabase, QFontInfo, QIcon, QKeySequence, QTextCursor
from PyQt6.QtWidgets import (
    QApplication,
    QComboBox,
    QFileDialog,
    QFormLayout,
    QGroupBox,
    QHBoxLayout,
    QInputDialog,
    QLabel,
    QLineEdit,
    QListWidget,
    QListWidgetItem,
    QMainWindow,
    QMenu,
    QMessageBox,
    QPlainTextEdit,
    QPushButton,
    QSpinBox,
    QSplitter,
    QTabWidget,
    QTextEdit,
    QVBoxLayout,
    QWidget,
)

from bridge import REPO_ROOT, EngineBridge, EngineError

CATALOG_DIR = REPO_ROOT / "shared" / "data" / "catalog"
LEGACY_DIR = REPO_ROOT / "Catalogo"

# Fixed-width families to try, in order. The system "fixed" font from the
# desktop theme cannot be trusted: qt5ct/qt6ct often set it to a proportional
# family (e.g. "DejaVu Sans" / "Sans Serif").
MONOSPACE_FAMILIES = (
    "DejaVu Sans Mono",
    "Liberation Mono",
    "Noto Sans Mono",
    "Noto Mono",
    "Ubuntu Mono",
    "JetBrains Mono",
    "Hack",
    "Cascadia Mono",
    "Consolas",
    "Courier New",
)


def monospace_font(point_size: int = 10) -> QFont:
    """A font that really is monospaced, for the chord/lyric editor."""
    available = set(QFontDatabase.families())
    for family in MONOSPACE_FAMILIES:
        if family not in available:
            continue
        font = QFont(family)
        font.setPointSize(point_size)
        font.setStyleHint(QFont.StyleHint.Monospace)
        if QFontInfo(font).fixedPitch():
            return font
    # Last resort: the theme's fixed font, forcing the monospace hints.
    font = QFontDatabase.systemFont(QFontDatabase.SystemFont.FixedFont)
    font.setStyleHint(QFont.StyleHint.Monospace, QFont.StyleStrategy.PreferMatch)
    font.setFixedPitch(True)
    if font.pointSize() <= 0:
        font.setPointSize(point_size)
    return font


# The web page's icon (same brand mark), at every PNG size it ships.
ICON_FILES = (
    "web/public/favicon-16.png",
    "web/public/favicon-32.png",
    "web/public/favicon-48.png",
    "web/public/apple-touch-icon.png",
)


def app_icon() -> QIcon:
    icon = QIcon()
    for rel in ICON_FILES:
        path = REPO_ROOT / rel
        if path.exists():
            icon.addFile(str(path))
    return icon

DEBOUNCE_MS = 250

STATUS_OK = "color:#15803d; font-weight:600"
STATUS_BAD = "color:#b91c1c; font-weight:600"
STATUS_WARN = "color:#b45309; font-weight:600"


# ── Preview rendering (mirrors web/src/components/SongBody.tsx) ──────────────


def _esc(text: str) -> str:
    return html.escape(text)


def _display(path: Path) -> str:
    """Path relative to the repository when possible, absolute otherwise."""
    try:
        return str(path.relative_to(REPO_ROOT))
    except ValueError:
        return str(path)


_INVALID_FILE_CHARS = re.compile(r'[\\/:*?"<>|\r\n\t]+')


def _file_safe(text: str) -> str:
    """Text usable in a file name (no separators or Windows-forbidden chars)."""
    return re.sub(r"\s+", " ", _INVALID_FILE_CHARS.sub(" ", text)).strip(" .-")


def _export_txt_name(entry: dict[str, Any], source: Path, used: set[str]) -> str:
    """Legacy-style name: "Title - Artist (Key).txt" (unique inside the export)."""
    title = _file_safe(str(entry.get("title") or source.stem)) or source.stem
    artist = _file_safe(str(entry.get("artist") or ""))
    key = _file_safe(str(entry.get("key") or ""))
    base = title
    if artist:
        base += f" - {artist}"
    if key:
        base += f" ({key})"
    base = base[:150].strip() or source.stem
    name = f"{base}.txt"
    n = 2
    while name.lower() in used:
        name = f"{base} ({n}).txt"
        n += 1
    return name


def _song_txt(entry: dict[str, Any]) -> str:
    """The legacy Catalogo format: title, artist, blank line, body."""
    title = str(entry.get("title") or "").strip()
    artist = str(entry.get("artist") or "").strip()
    body = str(entry.get("body") or "").replace("\r\n", "\n").replace("\r", "\n").strip("\n")
    head = f"{title}\n{artist}" if artist else title
    return f"{head}\n\n{body}\n"


def _spaced(text: str) -> str:
    """Escape text and keep every space visible in Qt's rich text."""
    return _esc(text).replace(" ", "&nbsp;")


def _chord_line_html(line: dict[str, Any]) -> str:
    """Rebuild a chord line span by span, preserving the original columns."""
    raw = line.get("raw", "")
    tokens = line.get("tokens") or []
    parts: list[str] = []
    cursor = 0

    for token in tokens:
        column = int(token.get("column", 0))
        chord = str(token.get("chord", ""))
        if column > cursor:
            parts.append(_spaced(raw[cursor:column]))
        parts.append(f'<span style="color:#b45309; font-weight:bold">{_esc(chord)}</span>')
        cursor = column + len(chord)

    if cursor < len(raw):
        parts.append(_spaced(raw[cursor:]))
    return "".join(parts)


def build_preview_html(lines: list[dict[str, Any]]) -> str:
    blocks: list[str] = []
    for line in lines:
        kind = line.get("type")
        if kind == "blank":
            blocks.append("<div>&nbsp;</div>")
        elif kind == "header":
            blocks.append(
                '<div style="margin-top:12px; color:#4f46e5; font-weight:bold">'
                f'{_esc(line.get("raw", ""))}</div>'
            )
        elif kind == "chord":
            blocks.append(f'<div>{_chord_line_html(line)}</div>')
        else:
            blocks.append(f'<div>{_spaced(line.get("raw", ""))}</div>')
    return "".join(blocks)


# ── Plain-text editor with auto-closing brackets ─────────────────────────────


class AutoClosePlainTextEdit(QPlainTextEdit):
    """Inserts the closing "]" when "[" is typed, and skips over a "]" ahead.

    Section headers are written as [Verso I], [Coro]… Typing "[" produces "[]"
    with the cursor between the brackets; typing "]" while the cursor sits
    right before an auto-inserted "]" moves past it instead of adding another.
    """

    def keyPressEvent(self, event) -> None:  # noqa: N802 - Qt naming
        text = event.text()
        if self.isReadOnly():
            super().keyPressEvent(event)
            return
        cursor = self.textCursor()
        if text == "[":
            if cursor.hasSelection():
                # Wrap the selection: "Verso" -> "[Verso]" (still selected).
                selected = cursor.selectedText()
                cursor.insertText(f"[{selected}]")
                cursor.setPosition(cursor.position() - 1 - len(selected))
                cursor.setPosition(
                    cursor.position() + len(selected), QTextCursor.MoveMode.KeepAnchor
                )
            else:
                cursor.insertText("[]")
                cursor.movePosition(QTextCursor.MoveOperation.Left)
            self.setTextCursor(cursor)
            event.accept()
            return
        if text == "]" and not cursor.hasSelection():
            if self.document().characterAt(cursor.position()) == "]":
                cursor.movePosition(QTextCursor.MoveOperation.Right)
                self.setTextCursor(cursor)
                event.accept()
                return
        super().keyPressEvent(event)


# ── Main window ──────────────────────────────────────────────────────────────


class SongEditor(QMainWindow):
    def __init__(self, engine: EngineBridge, labels: dict[str, dict[str, str]]) -> None:
        super().__init__()
        self.engine = engine
        self.labels = labels
        self.current_path: Path | None = None
        self.current_meta: dict[str, Any] = {}
        self.dirty = False
        # Remembers the last song opened between sessions (user config dir).
        self.settings = QSettings("StringsOfHeaven", "CatalogEditor")

        self.setWindowTitle("Strings of Heaven — Catalog editor")
        self.setWindowIcon(app_icon())
        self.resize(1280, 860)

        self._build_ui()
        self._wire_shortcuts()

        self.debounce = QTimer(self)
        self.debounce.setSingleShot(True)
        self.debounce.setInterval(DEBOUNCE_MS)
        self.debounce.timeout.connect(self._refresh_live)

        self.refresh_catalog_list()
        self._refresh_live()
        # Reopen the song that was being edited the last time, when it still
        # exists; otherwise the list keeps its default (the first one).
        self._restore_last_file()

    # ── UI construction ──────────────────────────────────────────────────────

    def _build_ui(self) -> None:
        mono = monospace_font(10)

        # Left: the catalog already in the repository.
        self.catalog_list = QListWidget()
        self.catalog_list.currentItemChanged.connect(self._on_catalog_selected)
        self.catalog_list.setContextMenuPolicy(Qt.ContextMenuPolicy.CustomContextMenu)
        self.catalog_list.customContextMenuRequested.connect(self._show_catalog_menu)

        new_button = QPushButton("＋ New song")
        new_button.clicked.connect(self.new_song)
        import_button = QPushButton("Import from Catalogo/*.txt…")
        import_button.clicked.connect(self.import_legacy)
        export_button = QPushButton("Export all songs to .txt…")
        export_button.clicked.connect(self.export_all_txt)
        refresh_button = QPushButton("Refresh list")
        refresh_button.clicked.connect(self.refresh_catalog_list)
        self.delete_button = QPushButton("Delete song file…")
        self.delete_button.setEnabled(False)
        self.delete_button.clicked.connect(self.delete_song)
        self.rename_button = QPushButton("Rename file…")
        self.rename_button.setEnabled(False)
        self.rename_button.clicked.connect(self.rename_file)

        # The buttons take little room: one point smaller and tight padding,
        # so the list (the important part) gets the space.
        compact_font = new_button.font()
        compact_font.setPointSize(max(7, compact_font.pointSize() - 1))
        for button in (
            new_button,
            import_button,
            export_button,
            refresh_button,
            self.rename_button,
            self.delete_button,
        ):
            button.setFont(compact_font)
            button.setStyleSheet("QPushButton { padding: 2px 6px; }")

        left = QWidget()
        left_layout = QVBoxLayout(left)
        left_layout.setSpacing(3)
        left_layout.addWidget(QLabel("<b>Published catalog</b>"))
        left_layout.addWidget(
            QLabel(f"<small>{_display(CATALOG_DIR)}</small>")
        )
        left_layout.addWidget(self.catalog_list, 1)
        left_layout.addWidget(new_button)
        left_layout.addWidget(import_button)
        left_layout.addWidget(export_button)
        left_layout.addWidget(refresh_button)
        left_layout.addWidget(self.rename_button)
        left_layout.addWidget(self.delete_button)

        # Right — metadata form.
        self.title_edit = QLineEdit()
        self.artist_edit = QLineEdit()
        self.type_combo = QComboBox()
        self.difficulty_combo = QComboBox()
        self.capo_spin = QSpinBox()
        self.capo_spin.setRange(0, 12)
        self.key_edit = QLineEdit()
        self.key_edit.setPlaceholderText("e.g. G, Bb, C#m")
        self.tuning_edit = QLineEdit()
        self.tuning_edit.setPlaceholderText("Standard")
        self.bpm_spin = QSpinBox()
        self.bpm_spin.setRange(0, 400)
        self.time_combo = QComboBox()
        self.desc_edit = QPlainTextEdit()
        self.desc_edit.setFixedHeight(70)
        self.videos_edit = QPlainTextEdit()
        self.videos_edit.setFixedHeight(56)
        self.videos_edit.setPlaceholderText(
            "https://www.youtube.com/watch?v=…  (one per line, up to 3)"
        )

        for combo, key in (
            (self.type_combo, "songType"),
            (self.difficulty_combo, "difficulty"),
            (self.time_combo, "timeSignature"),
        ):
            for value, label in self.labels[key].items():
                combo.addItem(label, value)

        # Tab 1 — the song's metadata and musical settings.
        meta_tab = QWidget()
        meta = QFormLayout(meta_tab)
        meta.setContentsMargins(12, 12, 12, 12)
        meta.addRow("Title *", self.title_edit)
        meta.addRow("Artist *", self.artist_edit)
        meta.addRow("Content type", self.type_combo)
        meta.addRow("Difficulty", self.difficulty_combo)
        meta.addRow("Capo (0 = none)", self.capo_spin)
        meta.addRow("Key (sounding)", self.key_edit)
        meta.addRow("Tuning", self.tuning_edit)
        meta.addRow("BPM (0 = unknown)", self.bpm_spin)
        meta.addRow("Time signature", self.time_combo)
        meta.addRow("YouTube videos (0–3)", self.videos_edit)
        meta.addRow("Performance notes", self.desc_edit)

        # Right — body editor.
        self.body_edit = AutoClosePlainTextEdit()
        self.body_edit.setFont(mono)
        self.body_edit.setTabStopDistance(4 * self.body_edit.fontMetrics().horizontalAdvance(" "))
        self.body_edit.setPlaceholderText(
            "[Verse 1]\nG               Em\nComo el ciervo busca por las aguas,"
        )

        body_group = QGroupBox("Song body * (chords on their own line, above the lyrics)")
        body_layout = QVBoxLayout(body_group)
        body_layout.addWidget(self.body_edit)

        # Right — preview and chord badges.
        self.preview = QTextEdit()
        self.preview.setReadOnly(True)
        self.preview.setFont(mono)
        self.preview.setStyleSheet("background:#ffffff; color:#1e293b;")
        self.chord_badges = QLabel("—")
        self.chord_badges.setWordWrap(True)

        preview_group = QGroupBox("Live preview")
        preview_layout = QVBoxLayout(preview_group)
        preview_layout.addWidget(self.chord_badges)
        preview_layout.addWidget(self.preview, 1)

        editor_split = QSplitter(Qt.Orientation.Horizontal)
        editor_split.addWidget(body_group)
        editor_split.addWidget(preview_group)
        editor_split.setSizes([520, 480])

        # Tab 2 — the body editor with its live preview.
        body_tab = QWidget()
        body_tab_layout = QVBoxLayout(body_tab)
        body_tab_layout.setContentsMargins(8, 8, 8, 8)
        body_tab_layout.addWidget(editor_split)

        # Two tabs under the title bar: metadata, and body + preview.
        self.tabs = QTabWidget()
        # "&&" so Qt shows a literal "&" instead of a mnemonic underline.
        self.tabs.addTab(meta_tab, "Song info && musical settings")
        self.tabs.addTab(body_tab, "Song body && Live preview")

        # Bottom — actions and status.
        self.save_button = QPushButton("Save JSON")
        self.save_button.clicked.connect(self.save_song)
        self.save_next_button = QPushButton("Save && new")
        self.save_next_button.clicked.connect(lambda: self.save_song(then_new=True))

        self.status = QLabel("Ready.")
        self.status.setWordWrap(True)

        actions = QHBoxLayout()
        actions.addWidget(QLabel("Target file:"))
        self.target_label = QLabel("—")
        self.target_label.setTextInteractionFlags(
            Qt.TextInteractionFlag.TextSelectableByMouse
        )
        actions.addWidget(self.target_label, 1)
        actions.addWidget(self.save_button)
        actions.addWidget(self.save_next_button)

        right = QWidget()
        right_layout = QVBoxLayout(right)
        right_layout.addWidget(self.tabs, 1)
        right_layout.addLayout(actions)
        right_layout.addWidget(self.status)

        splitter = QSplitter(Qt.Orientation.Horizontal)
        splitter.addWidget(left)
        splitter.addWidget(right)
        splitter.setSizes([280, 1000])
        self.setCentralWidget(splitter)

        # Live feedback: validate and analyse while typing.
        for widget in (self.title_edit, self.artist_edit, self.key_edit, self.tuning_edit):
            widget.textChanged.connect(self._schedule_refresh)
        for widget in (self.desc_edit, self.body_edit, self.videos_edit):
            widget.textChanged.connect(self._schedule_refresh)
        for widget in (self.capo_spin, self.bpm_spin):
            widget.valueChanged.connect(self._schedule_refresh)
        for widget in (self.type_combo, self.difficulty_combo, self.time_combo):
            widget.currentIndexChanged.connect(self._schedule_refresh)

    def _wire_shortcuts(self) -> None:
        save = QAction("Save", self)
        save.setShortcut(QKeySequence.StandardKey.Save)
        save.triggered.connect(self.save_song)
        self.addAction(save)

    # ── Draft <-> form ───────────────────────────────────────────────────────

    def current_draft(self) -> dict[str, Any]:
        return {
            "title": self.title_edit.text().strip(),
            "artist": self.artist_edit.text().strip(),
            "type": self.type_combo.currentData(),
            "capo": self.capo_spin.value(),
            "tuning": self.tuning_edit.text().strip() or "Standard",
            "key": self.key_edit.text().strip(),
            "bpm": self.bpm_spin.value(),
            "timeSignature": self.time_combo.currentData(),
            "difficulty": self.difficulty_combo.currentData(),
            "description": self.desc_edit.toPlainText(),
            "body": self.body_edit.toPlainText(),
            "videos": [
                line.strip()
                for line in self.videos_edit.toPlainText().splitlines()
                if line.strip()
            ],
        }

    def load_draft(self, draft: dict[str, Any], meta: dict[str, Any] | None = None) -> None:
        self.current_meta = meta or {}

        def set_combo(combo: QComboBox, value: Any) -> None:
            index = combo.findData(value)
            if index >= 0:
                combo.setCurrentIndex(index)

        self.title_edit.setText(draft.get("title", ""))
        self.artist_edit.setText(draft.get("artist", ""))
        set_combo(self.type_combo, draft.get("type", "chords"))
        set_combo(self.difficulty_combo, draft.get("difficulty", "beginner"))
        set_combo(self.time_combo, draft.get("timeSignature", "4/4"))
        self.capo_spin.setValue(int(draft.get("capo", 0) or 0))
        self.key_edit.setText(draft.get("key", ""))
        self.tuning_edit.setText(draft.get("tuning", "Standard"))
        self.bpm_spin.setValue(int(draft.get("bpm", 0) or 0))
        self.desc_edit.setPlainText(draft.get("description", ""))
        self.body_edit.setPlainText(draft.get("body", ""))
        self.videos_edit.setPlainText("\n".join(draft.get("videos") or []))

    def new_song(self) -> None:
        if not self._leave_current_song():
            return
        self.current_path = None
        self.load_draft({"title": "", "artist": "", "body": ""})
        self._clear_catalog_selection()
        self._update_delete_button()
        self.title_edit.setFocus()
        self._refresh_live()

    # ── Live preview + validation ────────────────────────────────────────────

    def _schedule_refresh(self) -> None:
        self.dirty = True
        self.debounce.start()

    def _refresh_live(self) -> None:
        draft = self.current_draft()

        # Preview and chord badges come from the real engine.
        try:
            analysis = self.engine.analyze(draft["body"])
            self.preview.setHtml(build_preview_html(analysis.get("lines", [])))
            chords = analysis.get("uniqueChords", [])
            if chords:
                self.chord_badges.setText(
                    f"<b>Chords found ({len(chords)}):</b> "
                    + " ".join(
                        f'<span style="color:#b45309; font-weight:bold">{_esc(c)}</span>'
                        for c in chords
                    )
                )
            else:
                self.chord_badges.setText(
                    '<span style="color:#b45309">No chords detected — '
                    "keep them on their own line, above the lyrics.</span>"
                )
        except EngineError as error:
            self.preview.setPlainText(f"(engine error)\n{error}")

        # Validation uses the same rules as the web form.
        try:
            report = self.engine.validate(draft)
        except EngineError as error:
            self.status.setStyleSheet(STATUS_BAD)
            self.status.setText(f"Engine error: {error}")
            return

        if report.get("valid"):
            self.status.setStyleSheet(STATUS_OK)
            suffix = " (modified)" if self.dirty else ""
            self.status.setText(f"✓ Ready to save{suffix}")
        else:
            self.status.setStyleSheet(STATUS_BAD)
            problems = " · ".join(str(m) for m in (report.get("errors") or {}).values())
            self.status.setText(f"✗ {problems}")

        self._update_target_label()

    def _update_target_label(self) -> None:
        draft = self.current_draft()
        try:
            info = self.engine.slug(draft["title"], draft["artist"])
        except EngineError:
            self.target_label.setText("—")
            return
        name = info.get("fileName", "—")
        if self.current_path:
            self.target_label.setText(_display(self.current_path))
        else:
            self.target_label.setText(_display(CATALOG_DIR / name))

    # ── Catalog list ─────────────────────────────────────────────────────────

    def refresh_catalog_list(self) -> None:
        self.catalog_list.blockSignals(True)
        self.catalog_list.clear()
        if CATALOG_DIR.exists():
            for path in sorted(CATALOG_DIR.glob("*.json")):
                item = QListWidgetItem(path.name)
                item.setData(Qt.ItemDataRole.UserRole, str(path))
                self.catalog_list.addItem(item)
        self.catalog_list.blockSignals(False)
        self.catalog_list.setToolTip(f"{self.catalog_list.count()} song(s)")

    def _on_catalog_selected(self, current: QListWidgetItem | None, _previous=None) -> None:
        if current is None:
            return
        path = Path(current.data(Qt.ItemDataRole.UserRole))
        if path == self.current_path:
            return
        if not self._leave_current_song():
            # Bring the highlight back to the song being edited, without
            # rebuilding the list (that used to re-trigger this handler).
            self._restore_selection()
            return
        self.open_catalog_file(path)

    def open_catalog_file(self, path: Path) -> None:
        try:
            entry = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as error:
            QMessageBox.critical(self, "Cannot open", f"{path.name}\n\n{error}")
            return

        self.load_draft(entry, meta=entry)
        self.current_path = path
        self.dirty = False
        self._update_delete_button()
        self._remember_last_file()
        self.status.setStyleSheet(STATUS_OK)
        self.status.setText(f"Opened {path.name}")
        self._refresh_live()

    # ── Legacy import ────────────────────────────────────────────────────────

    def import_legacy(self) -> None:
        if not self._leave_current_song():
            return
        start_dir = str(LEGACY_DIR if LEGACY_DIR.exists() else REPO_ROOT)
        file_name, _ = QFileDialog.getOpenFileName(
            self, "Open a Catalogo/*.txt file", start_dir, "Text files (*.txt)"
        )
        if not file_name:
            return

        path = Path(file_name)
        try:
            text = path.read_text(encoding="utf-8", errors="replace")
        except OSError as error:
            QMessageBox.critical(self, "Cannot read", f"{path.name}\n\n{error}")
            return

        try:
            result = self.engine.import_catalog(text, path.name)
        except EngineError as error:
            QMessageBox.critical(self, "Engine error", str(error))
            return

        self.current_path = None
        self.load_draft(result.get("draft", {}))
        self._clear_catalog_selection()
        self._update_delete_button()
        self.dirty = True

        warnings = result.get("warnings") or []
        if warnings:
            self.status.setStyleSheet(STATUS_WARN)
            self.status.setText("⚠ " + " · ".join(warnings))
        else:
            self.status.setStyleSheet(STATUS_OK)
            self.status.setText(f"Imported {path.name} — review it, then save.")
        self._refresh_live()
        self.title_edit.setFocus()

    # ── Saving ───────────────────────────────────────────────────────────────

    def save_song(self, then_new: bool = False) -> bool:
        """Validate and write the song. Returns True when the file was saved."""
        draft = self.current_draft()

        try:
            report = self.engine.validate(draft)
        except EngineError as error:
            QMessageBox.critical(self, "Engine error", str(error))
            return False

        if not report.get("valid"):
            problems = "\n".join(f"• {m}" for m in (report.get("errors") or {}).values())
            QMessageBox.warning(self, "Fix these first", problems)
            return False

        if self.current_path is not None:
            target = self.current_path
        else:
            try:
                info = self.engine.slug(draft["title"], draft["artist"])
            except EngineError as error:
                QMessageBox.critical(self, "Engine error", str(error))
                return False
            target = CATALOG_DIR / info.get("fileName", "song.json")

        if self.current_path is None and target.exists():
            answer = QMessageBox.question(
                self,
                "Already exists",
                f"{target.name} already exists.\n\nOverwrite it?",
                QMessageBox.StandardButton.Yes | QMessageBox.StandardButton.No,
            )
            if answer != QMessageBox.StandardButton.Yes:
                return False

        now = datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
        entry = {
            "id": self.current_meta.get("id") or target.stem,
            "title": draft["title"],
            "artist": draft["artist"],
            "type": draft["type"],
            "capo": draft["capo"],
            "tuning": draft["tuning"],
            "key": draft["key"],
            "bpm": draft["bpm"],
            "timeSignature": draft["timeSignature"],
            "difficulty": draft["difficulty"],
            "description": draft["description"],
            "body": draft["body"],
        }
        if draft["videos"]:
            entry["videos"] = draft["videos"]
        entry.update({
            "createdAt": self.current_meta.get("createdAt") or now,
            "updatedAt": now,
            "version": int(self.current_meta.get("version") or 1) + (1 if self.current_path else 0),
        })

        try:
            CATALOG_DIR.mkdir(parents=True, exist_ok=True)
            target.write_text(
                json.dumps(entry, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
            )
        except OSError as error:
            QMessageBox.critical(self, "Cannot write", f"{target}\n\n{error}")
            return False

        self.current_path = target
        self.current_meta = entry
        self.dirty = False
        self._update_delete_button()
        self._remember_last_file()
        self.refresh_catalog_list()
        self._select_path(target)
        self._update_target_label()
        self.status.setStyleSheet(STATUS_OK)
        self.status.setText(
            f"✓ Saved {_display(target)} — now commit and push to publish it."
        )

        if then_new:
            self.new_song()
        return True

    def _select_path(self, path: Path) -> None:
        for row in range(self.catalog_list.count()):
            item = self.catalog_list.item(row)
            if item and item.data(Qt.ItemDataRole.UserRole) == str(path):
                self.catalog_list.blockSignals(True)
                self.catalog_list.setCurrentItem(item)
                self.catalog_list.blockSignals(False)
                return

    # ── Export to .txt ───────────────────────────────────────────────────────

    def export_all_txt(self) -> None:
        """Write every published song to a .txt in the legacy Catalogo format."""
        files = sorted(CATALOG_DIR.glob("*.json"))
        if not files:
            QMessageBox.information(self, "Nothing to export", "The catalog is empty.")
            return
        start = REPO_ROOT / "Catalogo" if (REPO_ROOT / "Catalogo").exists() else REPO_ROOT
        folder = QFileDialog.getExistingDirectory(
            self, "Export all songs to .txt (one file per song)", str(start)
        )
        if not folder:
            return
        dest = Path(folder)

        entries: list[tuple[Path, dict[str, Any]]] = []
        failed: list[str] = []
        for path in files:
            try:
                entries.append((path, json.loads(path.read_text(encoding="utf-8"))))
            except (OSError, json.JSONDecodeError) as error:
                failed.append(f"{path.name}: {error}")

        used: set[str] = set()
        plan: list[tuple[str, Path, dict[str, Any]]] = []
        for path, entry in entries:
            name = _export_txt_name(entry, path, used)
            used.add(name.lower())
            plan.append((name, path, entry))

        clashes = [name for name, _, _ in plan if (dest / name).exists()]
        if clashes:
            answer = QMessageBox.question(
                self,
                "Overwrite files?",
                f"{len(clashes)} file(s) already exist in:\n{folder}\n\nOverwrite them?",
                QMessageBox.StandardButton.Yes | QMessageBox.StandardButton.No,
            )
            if answer != QMessageBox.StandardButton.Yes:
                return

        written = 0
        for name, path, entry in plan:
            try:
                (dest / name).write_text(_song_txt(entry), encoding="utf-8")
                written += 1
            except OSError as error:
                failed.append(f"{path.name}: {error}")

        if failed:
            QMessageBox.warning(
                self,
                "Export finished with problems",
                f"Exported {written} song(s) to {folder}.\n\nCould not export:\n"
                + "\n".join(failed[:10])
                + ("\n…" if len(failed) > 10 else ""),
            )
        else:
            QMessageBox.information(
                self, "Export finished", f"Exported {written} song(s) to {folder}."
            )
        self.status.setStyleSheet(STATUS_OK)
        self.status.setText(f"✓ Exported {written} song(s) to {folder}.")

    # ── Deleting ─────────────────────────────────────────────────────────────

    def _update_delete_button(self) -> None:
        self.delete_button.setEnabled(self.current_path is not None)
        self.rename_button.setEnabled(self.current_path is not None)

    # ── Remember the last file / rename ──────────────────────────────────────

    def _remember_last_file(self) -> None:
        if self.current_path is not None:
            self.settings.setValue("lastFile", str(self.current_path))
            self.settings.sync()

    def _restore_last_file(self) -> bool:
        """Open the song edited last time, if it is still in the catalog."""
        value = self.settings.value("lastFile", "")
        if not value:
            return False
        path = Path(str(value))
        try:
            if path.parent.resolve() != CATALOG_DIR.resolve() or not path.exists():
                return False
        except OSError:
            return False
        self.open_catalog_file(path)
        self._select_path(path)
        return True

    def rename_file(self) -> None:
        """Change the JSON file name of the song that is open.

        The file name is the song id (the /song/<id> URL), so the "id" inside
        the JSON is updated too.
        """
        if self.current_path is None:
            return
        old = self.current_path
        new_name, ok = QInputDialog.getText(
            self,
            "Rename song file",
            "New file name (the .json suffix is added if missing):",
            text=old.name,
        )
        if not ok:
            return
        name = new_name.strip()
        if not name or name == old.name:
            return
        if not name.lower().endswith(".json"):
            name += ".json"
        if name == ".json" or "/" in name or "\\" in name:
            QMessageBox.warning(self, "Invalid name", "Write just a file name, without folders.")
            return
        target = old.parent / name
        if target.exists():
            QMessageBox.warning(
                self, "Already exists", f"{name} already exists in the catalog."
            )
            return

        try:
            entry = json.loads(old.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as error:
            QMessageBox.critical(self, "Cannot rename", f"{old.name}\n\n{error}")
            return
        now = datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
        entry["id"] = target.stem
        entry["updatedAt"] = now
        entry["version"] = int(entry.get("version") or 1) + 1
        try:
            target.write_text(
                json.dumps(entry, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
            )
            old.unlink()
        except OSError as error:
            QMessageBox.critical(self, "Cannot rename", f"{old}\n\n{error}")
            return

        self.current_path = target
        self.current_meta = entry
        self.refresh_catalog_list()
        self._select_path(target)
        self._update_target_label()
        self._update_delete_button()
        self._remember_last_file()
        self.status.setStyleSheet(STATUS_OK)
        self.status.setText(
            f"✓ Renamed {old.name} → {target.name} — commit and push to publish it."
        )

    def _show_catalog_menu(self, pos) -> None:
        """Right-click menu on a song: rename its file or delete it."""
        item = self.catalog_list.itemAt(pos)
        if item is None:
            return
        path = Path(item.data(Qt.ItemDataRole.UserRole))
        menu = QMenu(self)
        rename_action = menu.addAction("Rename file…")
        delete_action = menu.addAction("Delete song file…")
        chosen = menu.exec(self.catalog_list.viewport().mapToGlobal(pos))
        if chosen is None:
            return
        # Act on the clicked song: open it first (asks about unsaved changes).
        if self.current_path != path:
            self.catalog_list.setCurrentItem(item)
            if self.current_path != path:
                return
        if chosen is rename_action:
            self.rename_file()
        elif chosen is delete_action:
            self.delete_song()

    def delete_song(self) -> None:
        """Move the open song's file to the catalog trash (not pushed)."""
        if self.current_path is None:
            return
        path = self.current_path
        trash = path.parent / ".trash"
        title = self.title_edit.text().strip() or path.stem
        box = QMessageBox(self)
        box.setWindowTitle("Delete song file")
        box.setIcon(QMessageBox.Icon.Warning)
        box.setText(f"Move \u201c{title}\u201d to the trash?")
        info = (
            f"This removes the file from the catalog, moving it to\n"
            f"{_display(trash)}.\n\n"
            "Nothing is pushed: commit and push to publish the removal. "
            "The song can be brought back from the trash folder."
        )
        if self.dirty:
            info += "\n\nThe unsaved changes of this song will be lost."
        box.setInformativeText(info)
        delete_button = box.addButton("Move to trash", QMessageBox.ButtonRole.DestructiveRole)
        cancel_button = box.addButton("Cancel", QMessageBox.ButtonRole.RejectRole)
        box.setDefaultButton(cancel_button)
        box.exec()
        if box.clickedButton() is not delete_button:
            return

        try:
            trash.mkdir(parents=True, exist_ok=True)
            destination = trash / path.name
            if destination.exists():
                stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
                destination = trash / f"{path.stem}.{stamp}{path.suffix}"
            path.rename(destination)
        except OSError as error:
            QMessageBox.critical(self, "Cannot delete", f"{path}\n\n{error}")
            return

        self.current_path = None
        self.settings.remove("lastFile")
        self.settings.sync()
        self.load_draft({"title": "", "artist": "", "body": ""})
        self.debounce.stop()
        self.dirty = False
        self._clear_catalog_selection()
        self.refresh_catalog_list()
        self._update_delete_button()
        self._refresh_live()
        self.status.setStyleSheet(STATUS_WARN)
        self.status.setText(
            f"\U0001f5d1 Moved {path.name} to the trash — commit and push to publish the removal."
        )

    def _resolve_unsaved_changes(self) -> str:
        """Ask what to do with the unsaved edits.

        Returns 'save', 'discard', 'cancel', or 'clean' when there is nothing
        unsaved. Closing the dialog counts as cancel.
        """
        if not self.dirty:
            return "clean"
        box = QMessageBox(self)
        box.setWindowTitle("Unsaved changes")
        box.setIcon(QMessageBox.Icon.Warning)
        box.setText("This song has unsaved changes.")
        box.setInformativeText("Do you want to save them before continuing?")
        save_button = box.addButton("Save", QMessageBox.ButtonRole.AcceptRole)
        box.setDefaultButton(save_button)
        box.addButton("Discard", QMessageBox.ButtonRole.DestructiveRole)
        box.addButton("Cancel", QMessageBox.ButtonRole.RejectRole)
        box.exec()
        clicked = box.clickedButton()
        if clicked is save_button:
            return "save"
        if clicked is not None and clicked.text() == "Discard":
            return "discard"
        return "cancel"

    def _leave_current_song(self) -> bool:
        """Save / discard / cancel before leaving the song being edited."""
        action = self._resolve_unsaved_changes()
        if action == "cancel":
            return False
        if action == "save" and not self.save_song():
            # Validation failed (or the user vetoed the overwrite): stay here.
            return False
        return True

    def _clear_catalog_selection(self) -> None:
        """No song in the list is current (e.g. a new or imported draft)."""
        self.catalog_list.blockSignals(True)
        self.catalog_list.clearSelection()
        self.catalog_list.setCurrentRow(-1)
        self.catalog_list.blockSignals(False)

    def _restore_selection(self) -> None:
        """Highlight the song being edited again, without emitting signals."""
        self.catalog_list.blockSignals(True)
        if self.current_path is None:
            self.catalog_list.clearSelection()
            self.catalog_list.setCurrentRow(-1)
        else:
            for row in range(self.catalog_list.count()):
                item = self.catalog_list.item(row)
                if item and item.data(Qt.ItemDataRole.UserRole) == str(self.current_path):
                    self.catalog_list.setCurrentItem(item)
                    break
        self.catalog_list.blockSignals(False)

    def closeEvent(self, event) -> None:  # noqa: N802 - Qt naming
        if not self._leave_current_song():
            event.ignore()
            return
        self.engine.close()
        event.accept()


def main() -> int:
    app = QApplication(sys.argv)
    app.setApplicationName("Strings of Heaven — Catalog editor")
    app.setWindowIcon(app_icon())
    app.setFont(QFont(app.font().family(), 10))

    engine = EngineBridge()
    try:
        engine.start()
        labels = engine.request("labels")
    except EngineError as error:
        QMessageBox.critical(None, "Cannot start the engine", str(error))
        return 1

    window = SongEditor(engine, labels)
    window.showMaximized()
    return app.exec()


if __name__ == "__main__":
    sys.exit(main())
