#!/usr/bin/env python3
"""
IPTV Player — Standalone reproductor con EPG, Favoritos y grupos.
Puede ejecutarse de forma independiente o abrirse desde el M3U Editor.
"""

import sys
import os
import re
import json
import gzip
import lzma
import hashlib
import logging
import ssl
import time
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime
from dataclasses import dataclass
from typing import Dict, List, Optional, Tuple

from PyQt6.QtWidgets import (
    QApplication, QMainWindow, QWidget, QVBoxLayout, QHBoxLayout, QSplitter,
    QListWidget, QListWidgetItem, QLineEdit, QLabel, QPushButton, QSlider,
    QFileDialog, QMessageBox, QTabWidget, QTreeWidget, QTreeWidgetItem,
    QScrollArea, QProgressBar, QMenu, QFrame, QSizePolicy, QInputDialog,
    QToolButton, QStatusBar
)
from PyQt6.QtCore import (
    Qt, QUrl, pyqtSignal, QObject, QRunnable, QThreadPool, QTimer, QSize,
    QSettings, QPoint, QEvent, QRectF
)
from PyQt6.QtGui import (
    QColor, QIcon, QPixmap, QAction, QFont, QPainter, QBrush,
    QLinearGradient, QPen, QShortcut, QKeySequence
)
from PyQt6.QtMultimedia import QMediaPlayer, QAudioOutput
from PyQt6.QtMultimediaWidgets import QVideoWidget

# ---------------------------------------------------------------------------
# Theme
# ---------------------------------------------------------------------------

_C = {
    "bg":      "#1e1e2e",
    "surface": "#313244",
    "overlay": "#45475a",
    "text":    "#cdd6f4",
    "subtext": "#a6adc8",
    "accent":  "#89b4fa",
    "green":   "#a6e3a1",
    "red":     "#f38ba8",
    "yellow":  "#f9e2af",
}

APP_STYLE = f"""
QMainWindow, QWidget {{
    background: {_C['bg']}; color: {_C['text']};
    font-family: 'Segoe UI', Arial, sans-serif; font-size: 13px;
}}
QSplitter::handle {{ background: {_C['surface']}; width: 2px; height: 2px; }}
QMenuBar {{
    background: {_C['surface']}; color: {_C['text']}; padding: 2px;
}}
QMenuBar::item:selected {{
    background: {_C['accent']}; color: {_C['bg']}; border-radius: 3px;
}}
QMenu {{
    background: {_C['surface']}; color: {_C['text']};
    border: 1px solid {_C['overlay']}; border-radius: 6px; padding: 4px;
}}
QMenu::item {{ padding: 7px 20px; border-radius: 3px; }}
QMenu::item:selected {{ background: {_C['accent']}; color: {_C['bg']}; }}
QMenu::separator {{ height: 1px; background: {_C['overlay']}; margin: 3px 8px; }}
QLineEdit {{
    background: {_C['surface']}; color: {_C['text']};
    border: 1px solid {_C['overlay']}; border-radius: 5px; padding: 5px 8px;
}}
QLineEdit:focus {{ border-color: {_C['accent']}; }}
QPushButton {{
    background: {_C['surface']}; color: {_C['text']};
    border: none; border-radius: 5px; padding: 6px 14px;
}}
QPushButton:hover  {{ background: {_C['overlay']}; }}
QPushButton:pressed {{ background: {_C['accent']}; color: {_C['bg']}; }}
QListWidget {{
    background: {_C['bg']}; color: {_C['text']};
    border: none; outline: none;
}}
QListWidget::item {{ padding: 6px 8px; border-radius: 4px; margin: 1px 4px; }}
QListWidget::item:selected {{ background: {_C['accent']}; color: {_C['bg']}; }}
QListWidget::item:hover:!selected {{ background: {_C['surface']}; }}
QTreeWidget {{
    background: {_C['bg']}; color: {_C['text']};
    border: none; outline: none;
}}
QTreeWidget::item {{ padding: 5px 4px; border-radius: 4px; }}
QTreeWidget::item:selected {{ background: {_C['accent']}; color: {_C['bg']}; }}
QTreeWidget::item:hover:!selected {{ background: {_C['surface']}; }}
QTreeWidget::branch {{ background: {_C['bg']}; }}
QTabWidget::pane {{ border: none; background: {_C['bg']}; }}
QTabBar::tab {{
    background: {_C['surface']}; color: {_C['subtext']};
    padding: 6px 14px; border-radius: 5px; margin: 2px 2px;
}}
QTabBar::tab:selected {{ background: {_C['accent']}; color: {_C['bg']}; font-weight: bold; }}
QScrollBar:vertical {{
    background: {_C['bg']}; width: 6px; border-radius: 3px;
}}
QScrollBar::handle:vertical {{
    background: {_C['overlay']}; border-radius: 3px; min-height: 20px;
}}
QScrollBar::add-line:vertical, QScrollBar::sub-line:vertical {{ height: 0; }}
QProgressBar {{
    background: {_C['surface']}; border: none;
    border-radius: 3px; height: 6px; text-align: center;
}}
QProgressBar::chunk {{ background: {_C['accent']}; border-radius: 3px; }}
QSlider::groove:horizontal {{
    background: {_C['surface']}; height: 4px; border-radius: 2px;
}}
QSlider::sub-page:horizontal {{
    background: {_C['accent']}; border-radius: 2px;
}}
QSlider::handle:horizontal {{
    background: white; width: 12px; height: 12px;
    margin: -4px 0; border-radius: 6px;
}}
QStatusBar {{ background: {_C['surface']}; color: {_C['subtext']}; font-size: 12px; }}
QStatusBar::item {{ border: none; }}
QToolTip {{
    background: {_C['surface']}; color: {_C['text']};
    border: 1px solid {_C['accent']}; border-radius: 5px;
    padding: 5px 9px; font-size: 12px;
}}
QMenu {{
    background: {_C['surface']}; color: {_C['text']};
    border: 1px solid {_C['overlay']}; border-radius: 8px; padding: 4px;
}}
QMenu::item {{ padding: 7px 22px; border-radius: 4px; }}
QMenu::item:selected {{ background: {_C['accent']}; color: {_C['bg']}; }}
QMenu::separator {{ height: 1px; background: {_C['overlay']}; margin: 3px 8px; }}
QMenuBar {{ background: {_C['surface']}; color: {_C['text']}; }}
QMenuBar::item:selected {{ background: {_C['accent']}; color: {_C['bg']}; border-radius: 3px; }}
"""

# ---------------------------------------------------------------------------
# Data classes
# ---------------------------------------------------------------------------

@dataclass
class Channel:
    name:        str
    url:         str
    group:       str = ""
    logo:        str = ""
    tvg_id:      str = ""
    is_favorite: bool = False


@dataclass
class EPGProgram:
    start: datetime
    stop:  Optional[datetime]
    title: str
    desc:  str = ""

    def is_now(self) -> bool:
        now = datetime.now()
        if now < self.start:
            return False
        if self.stop and now >= self.stop:
            return False
        return True

    def progress(self) -> float:
        if not self.stop:
            return 0.0
        now = datetime.now()
        if now < self.start:
            return 0.0
        if now >= self.stop:
            return 1.0
        total = (self.stop - self.start).total_seconds()
        elapsed = (now - self.start).total_seconds()
        return elapsed / total if total > 0 else 0.0

    def time_range(self) -> str:
        s = self.start.strftime("%H:%M")
        e = self.stop.strftime("%H:%M") if self.stop else "?"
        return f"{s} – {e}"


# ---------------------------------------------------------------------------
# M3U Parser
# ---------------------------------------------------------------------------

class M3UParser:
    _ATTR = re.compile(r'([\w-]+)="([^"]*)"')

    @classmethod
    def parse(cls, source: str) -> List[Channel]:
        try:
            if os.path.isfile(source):
                with open(source, encoding="utf-8", errors="replace") as f:
                    text = f.read()
            else:
                ctx = ssl.create_default_context()
                ctx.check_hostname = False
                ctx.verify_mode = ssl.CERT_NONE
                req = urllib.request.Request(source, headers={"User-Agent": "Mozilla/5.0"})
                with urllib.request.urlopen(req, timeout=30, context=ctx) as r:
                    text = r.read().decode("utf-8", errors="replace")
        except Exception as e:
            logging.error(f"M3UParser: {e}")
            return []
        return cls._parse_text(text)

    @classmethod
    def _parse_text(cls, text: str) -> List[Channel]:
        channels: List[Channel] = []
        lines = text.splitlines()
        i = 0
        while i < len(lines):
            line = lines[i].strip()
            if line.startswith("#EXTINF:"):
                attrs = dict(cls._ATTR.findall(line))
                name = line.rsplit(",", 1)[-1].strip() if "," in line else "Unknown"
                url = ""
                j = i + 1
                while j < len(lines):
                    nxt = lines[j].strip()
                    if nxt and not nxt.startswith("#"):
                        url = nxt
                        break
                    j += 1
                if url:
                    channels.append(Channel(
                        name=name, url=url,
                        group=attrs.get("group-title", ""),
                        logo=attrs.get("tvg-logo", ""),
                        tvg_id=attrs.get("tvg-id", ""),
                    ))
                    i = j + 1
                    continue
            i += 1
        return channels


# ---------------------------------------------------------------------------
# EPG worker
# ---------------------------------------------------------------------------

class _EPGSig(QObject):
    done     = pyqtSignal(object)
    progress = pyqtSignal(str)
    error    = pyqtSignal(str)


class EPGWorker(QRunnable):
    def __init__(self, source: str, cache_dir: str):
        super().__init__()
        self.source    = source
        self.cache_dir = cache_dir
        self.sig       = _EPGSig()

    def run(self):
        try:
            os.makedirs(self.cache_dir, exist_ok=True)
            key        = hashlib.md5(self.source.encode()).hexdigest()
            cache_path = os.path.join(self.cache_dir, key + ".cache")
            raw: Optional[bytes] = None

            if os.path.isfile(cache_path) and time.time() - os.path.getmtime(cache_path) < 86400:
                self.sig.progress.emit("Usando caché EPG…")
                with open(cache_path, "rb") as f:
                    raw = f.read()
            else:
                self.sig.progress.emit("Descargando EPG…")
                if os.path.isfile(self.source):
                    with open(self.source, "rb") as f:
                        raw = f.read()
                else:
                    ctx = ssl.create_default_context()
                    ctx.check_hostname = False
                    ctx.verify_mode = ssl.CERT_NONE
                    req = urllib.request.Request(
                        self.source, headers={"User-Agent": "Mozilla/5.0"}
                    )
                    with urllib.request.urlopen(req, timeout=60, context=ctx) as r:
                        raw = r.read()
                with open(cache_path, "wb") as f:
                    f.write(raw)

            self.sig.progress.emit("Procesando EPG…")
            if raw[:2] == b'\x1f\x8b':
                xml_data = gzip.decompress(raw)
            elif len(raw) >= 6 and raw[:5] == b'\xfd7zXZ':
                xml_data = lzma.decompress(raw)
            else:
                xml_data = raw

            root     = ET.fromstring(xml_data)
            programs: Dict[str, List[EPGProgram]] = {}

            for prog in root.findall("programme"):
                cid      = prog.get("channel", "")
                start_s  = prog.get("start", "")
                stop_s   = prog.get("stop", "")
                title_el = prog.find("title")
                desc_el  = prog.find("desc")
                if not cid or not start_s or title_el is None:
                    continue
                try:
                    start = datetime.strptime(start_s.split()[0], "%Y%m%d%H%M%S")
                    stop  = datetime.strptime(stop_s.split()[0], "%Y%m%d%H%M%S") if stop_s else None
                except ValueError:
                    continue
                programs.setdefault(cid, []).append(
                    EPGProgram(start=start, stop=stop,
                               title=title_el.text or "",
                               desc=(desc_el.text or "") if desc_el is not None else "")
                )
            for cid in programs:
                programs[cid].sort(key=lambda p: p.start)

            self.sig.done.emit(programs)
        except Exception as e:
            logging.error(f"EPGWorker: {e}", exc_info=True)
            self.sig.error.emit(str(e))


# ---------------------------------------------------------------------------
# Logo worker
# ---------------------------------------------------------------------------

class _LogoSig(QObject):
    loaded = pyqtSignal(str, QPixmap)


class LogoWorker(QRunnable):
    def __init__(self, url: str):
        super().__init__()
        self.url = url
        self.sig = _LogoSig()

    def run(self):
        try:
            ctx = ssl.create_default_context()
            ctx.check_hostname = False
            ctx.verify_mode = ssl.CERT_NONE
            req = urllib.request.Request(self.url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=5, context=ctx) as r:
                data = r.read()
            px = QPixmap()
            px.loadFromData(data)
            if not px.isNull():
                px = px.scaled(
                    24, 24,
                    Qt.AspectRatioMode.KeepAspectRatio,
                    Qt.TransformationMode.SmoothTransformation
                )
                self.sig.loaded.emit(self.url, px)
        except Exception:
            pass


# ---------------------------------------------------------------------------
# OSD overlay (channel name + program, shown on channel change)
# ---------------------------------------------------------------------------

class OSD(QWidget):
    def __init__(self, parent: QWidget):
        super().__init__(parent)
        self.setAttribute(Qt.WidgetAttribute.WA_TransparentForMouseEvents)
        self.setAttribute(Qt.WidgetAttribute.WA_TranslucentBackground)
        self.setVisible(False)

        lay = QVBoxLayout(self)
        lay.setContentsMargins(14, 10, 14, 10)
        lay.setSpacing(3)

        self._ch   = QLabel()
        self._ch.setStyleSheet("color: white; font-size: 18px; font-weight: bold; background: transparent;")
        self._prog = QLabel()
        self._prog.setStyleSheet(f"color: {_C['subtext']}; font-size: 12px; background: transparent;")
        self._prog.setVisible(False)

        lay.addWidget(self._ch)
        lay.addWidget(self._prog)

        self._timer = QTimer(self)
        self._timer.setSingleShot(True)
        self._timer.timeout.connect(self.hide)

    def show_info(self, ch_name: str, prog_title: str = "", ms: int = 4000):
        self._ch.setText(ch_name)
        self._prog.setText(prog_title)
        self._prog.setVisible(bool(prog_title))
        self.adjustSize()
        self.setVisible(True)
        self._timer.start(ms)

    def paintEvent(self, event):
        p = QPainter(self)
        p.setRenderHint(QPainter.RenderHint.Antialiasing)
        p.setBrush(QBrush(QColor(0, 0, 0, 170)))
        p.setPen(Qt.PenStyle.NoPen)
        p.drawRoundedRect(self.rect(), 8, 8)


# ---------------------------------------------------------------------------
# Spinner overlay (buffering / loading indicator)
# ---------------------------------------------------------------------------

class SpinnerOverlay(QWidget):
    """Animated spinning arc shown while the player is buffering or loading."""
    def __init__(self, parent: QWidget):
        super().__init__(parent)
        self.setAttribute(Qt.WidgetAttribute.WA_TransparentForMouseEvents)
        self.setAttribute(Qt.WidgetAttribute.WA_TranslucentBackground)
        self.setVisible(False)
        self._angle = 0

        self._timer = QTimer(self)
        self._timer.setInterval(22)
        self._timer.timeout.connect(self._tick)

        lay = QVBoxLayout(self)
        lay.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self._label = QLabel("Cargando…")
        self._label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self._label.setStyleSheet(
            "color: rgba(255,255,255,160); font-size: 12px; "
            "letter-spacing: 0.5px; background: transparent; padding-top: 56px;"
        )
        lay.addWidget(self._label)

    def _tick(self):
        self._angle = (self._angle + 7) % 360
        self.update()

    def show_spinner(self, text: str = "Cargando…"):
        self._label.setText(text)
        self._timer.start()
        self.setVisible(True)
        self.raise_()

    def hide_spinner(self):
        self._timer.stop()
        self.setVisible(False)

    def paintEvent(self, event):
        p = QPainter(self)
        p.setRenderHint(QPainter.RenderHint.Antialiasing)
        p.fillRect(self.rect(), QColor(0, 0, 0, 105))
        cx = self.width() / 2
        cy = self.height() / 2 - 14
        r = 26.0
        bg_pen = QPen(QColor(255, 255, 255, 35), 4)
        bg_pen.setCapStyle(Qt.PenCapStyle.RoundCap)
        p.setPen(bg_pen)
        p.drawEllipse(QRectF(cx - r, cy - r, r * 2, r * 2))
        arc_pen = QPen(QColor(137, 180, 250, 220), 4)
        arc_pen.setCapStyle(Qt.PenCapStyle.RoundCap)
        p.setPen(arc_pen)
        p.drawArc(QRectF(cx - r, cy - r, r * 2, r * 2),
                  int((90 - self._angle) * 16), 270 * 16)


# ---------------------------------------------------------------------------
# Controls overlay (bottom bar, auto-hide)
# ---------------------------------------------------------------------------

class Controls(QWidget):
    play_pause  = pyqtSignal()
    prev_ch     = pyqtSignal()
    next_ch     = pyqtSignal()
    vol_changed = pyqtSignal(float)
    toggle_fs   = pyqtSignal()
    toggle_pip  = pyqtSignal()

    def __init__(self, parent: QWidget):
        super().__init__(parent)
        self.setAttribute(Qt.WidgetAttribute.WA_TranslucentBackground)

        lay = QHBoxLayout(self)
        lay.setContentsMargins(16, 10, 16, 10)
        lay.setSpacing(8)

        def _btn(icon: str, tip: str = "") -> QPushButton:
            b = QPushButton(icon)
            b.setFixedSize(38, 38)
            b.setToolTip(tip)
            b.setStyleSheet(
                "QPushButton { background: rgba(255,255,255,22); color: white; border: none; "
                "border-radius: 6px; font-size: 16px; }"
                "QPushButton:hover { background: rgba(255,255,255,48); }"
                "QPushButton:pressed { background: rgba(137,180,250,180); }"
            )
            return b

        self._prev = _btn("⏮", "Canal anterior (↑)")
        self._play = _btn("⏸", "Reproducir/Pausar (Espacio)")
        self._next = _btn("⏭", "Canal siguiente (↓)")
        self._mute = _btn("🔊", "Silenciar (M)")
        self._mute.setCheckable(True)
        self._pip  = _btn("⧉",  "Imagen en imagen (P)")
        self._fs   = _btn("⛶",  "Pantalla completa (F)")

        self._vol = QSlider(Qt.Orientation.Horizontal)
        self._vol.setRange(0, 100)
        self._vol.setValue(80)
        self._vol.setFixedWidth(90)
        self._vol.setToolTip("Volumen: 80%")
        self._vol.setStyleSheet(
            "QSlider::groove:horizontal { background: rgba(255,255,255,30); height: 4px; border-radius: 2px; }"
            "QSlider::sub-page:horizontal { background: #89b4fa; border-radius: 2px; }"
            "QSlider::handle:horizontal { background: white; width: 12px; height: 12px; "
            "                             margin: -4px 0; border-radius: 6px; }"
        )
        self._vol.valueChanged.connect(self._on_vol_changed)

        self._prev.clicked.connect(self.prev_ch)
        self._play.clicked.connect(self.play_pause)
        self._next.clicked.connect(self.next_ch)
        self._mute.clicked.connect(self._on_mute)
        self._pip.clicked.connect(self.toggle_pip)
        self._fs.clicked.connect(self.toggle_fs)

        lay.addWidget(self._prev)
        lay.addWidget(self._play)
        lay.addWidget(self._next)
        lay.addStretch()
        lay.addWidget(self._mute)
        lay.addWidget(self._vol)
        lay.addWidget(self._pip)
        lay.addWidget(self._fs)

    def _on_mute(self, checked: bool):
        self._mute.setText("🔇" if checked else "🔊")
        self.vol_changed.emit(0.0 if checked else self._vol.value() / 100.0)

    def _on_vol_changed(self, v: int):
        self._vol.setToolTip(f"Volumen: {v}%")
        self.vol_changed.emit(v / 100.0)

    def set_playing(self, playing: bool):
        self._play.setText("⏸" if playing else "▶")

    def volume(self) -> float:
        return self._vol.value() / 100.0

    def muted(self) -> bool:
        return self._mute.isChecked()

    def paintEvent(self, event):
        p = QPainter(self)
        p.setRenderHint(QPainter.RenderHint.Antialiasing)
        g = QLinearGradient(0, 0, 0, self.height())
        g.setColorAt(0.0, QColor(0, 0, 0, 0))
        g.setColorAt(1.0, QColor(0, 0, 0, 215))
        p.fillRect(self.rect(), g)


# ---------------------------------------------------------------------------
# EPG Panel (right sidebar)
# ---------------------------------------------------------------------------

class EPGPanel(QWidget):
    def __init__(self, parent=None):
        super().__init__(parent)
        self.setMinimumWidth(210)
        self.setMaximumWidth(300)

        root = QVBoxLayout(self)
        root.setContentsMargins(0, 0, 0, 0)
        root.setSpacing(0)

        hdr = QLabel("  Guía de programas")
        hdr.setFixedHeight(40)
        hdr.setToolTip(
            "Guía Electrónica de Programas (EPG)\n"
            "Presiona E para mostrar/ocultar este panel\n"
            "Carga un archivo XMLTV desde Archivo › Cargar EPG"
        )
        hdr.setStyleSheet(
            f"background: {_C['surface']}; color: {_C['text']}; "
            "font-size: 13px; font-weight: bold;"
        )
        root.addWidget(hdr)

        scroll = QScrollArea()
        scroll.setWidgetResizable(True)
        scroll.setFrameShape(QFrame.Shape.NoFrame)
        scroll.setHorizontalScrollBarPolicy(Qt.ScrollBarPolicy.ScrollBarAlwaysOff)

        self._inner = QWidget()
        self._inner.setStyleSheet(f"background: {_C['bg']};")
        self._lay = QVBoxLayout(self._inner)
        self._lay.setContentsMargins(10, 10, 10, 10)
        self._lay.setSpacing(8)
        self._lay.addStretch()

        scroll.setWidget(self._inner)
        root.addWidget(scroll)

    # ── internal helpers ─────────────────────────────────────────────────────

    def _clear(self):
        while self._lay.count() > 1:
            item = self._lay.takeAt(0)
            if item.widget():
                item.widget().deleteLater()

    def _insert(self, widget: QWidget):
        self._lay.insertWidget(self._lay.count() - 1, widget)

    def _section_label(self, text: str) -> QLabel:
        lbl = QLabel(text)
        lbl.setStyleSheet(
            f"color: {_C['subtext']}; font-size: 10px; font-weight: bold; "
            "letter-spacing: 1px; padding-top: 4px; background: transparent;"
        )
        return lbl

    def _program_card(self, prog: EPGProgram, is_now: bool) -> QFrame:
        card = QFrame()
        card.setStyleSheet(
            f"QFrame {{ background: {_C['surface']}; border-radius: 7px; }}"
        )
        lay = QVBoxLayout(card)
        lay.setContentsMargins(10, 8, 10, 8)
        lay.setSpacing(4)

        title = QLabel(prog.title)
        title.setWordWrap(True)
        title.setStyleSheet(
            f"color: {_C['text']}; font-size: 12px; "
            f"font-weight: {'bold' if is_now else 'normal'}; background: transparent;"
        )
        lay.addWidget(title)

        time_lbl = QLabel(prog.time_range())
        time_lbl.setStyleSheet(f"color: {_C['subtext']}; font-size: 10px; background: transparent;")
        lay.addWidget(time_lbl)

        if is_now:
            bar = QProgressBar()
            bar.setRange(0, 100)
            bar.setValue(int(prog.progress() * 100))
            bar.setTextVisible(False)
            bar.setFixedHeight(5)
            lay.addWidget(bar)

        if prog.desc:
            text = prog.desc[:130] + ("…" if len(prog.desc) > 130 else "")
            desc = QLabel(text)
            desc.setWordWrap(True)
            desc.setStyleSheet(f"color: {_C['subtext']}; font-size: 10px; background: transparent;")
            lay.addWidget(desc)

        return card

    def show_loading(self, text: str = "Cargando guía EPG…"):
        self._clear()
        lbl = QLabel(text)
        lbl.setStyleSheet(
            f"color: {_C['subtext']}; font-size: 12px; background: transparent;"
        )
        lbl.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self._insert(lbl)

    # ── public API ───────────────────────────────────────────────────────────

    def update_channel(self, channel: Optional[Channel], epg: Dict):
        self._clear()

        if channel is None:
            lbl = QLabel("Sin canal activo")
            lbl.setStyleSheet(f"color: {_C['subtext']}; font-size: 12px;")
            lbl.setAlignment(Qt.AlignmentFlag.AlignCenter)
            self._insert(lbl)
            return

        # Channel title
        ch_lbl = QLabel(channel.name)
        ch_lbl.setWordWrap(True)
        ch_lbl.setStyleSheet(
            f"color: {_C['accent']}; font-size: 13px; font-weight: bold; "
            "padding-bottom: 4px; background: transparent;"
        )
        self._insert(ch_lbl)

        # EPG lookup
        programs: List[EPGProgram] = []
        if channel.tvg_id:
            programs = epg.get(channel.tvg_id, [])

        if not programs:
            no_epg = QLabel("Sin datos EPG")
            no_epg.setStyleSheet(f"color: {_C['subtext']}; font-size: 11px; background: transparent;")
            self._insert(no_epg)
            return

        now = datetime.now()
        current: Optional[EPGProgram] = None
        upcoming: List[EPGProgram] = []

        for p in programs:
            if p.is_now():
                current = p
            elif p.start > now:
                upcoming.append(p)

        if current:
            self._insert(self._section_label("AHORA"))
            self._insert(self._program_card(current, is_now=True))

        if upcoming:
            self._insert(self._section_label("A CONTINUACIÓN"))
            for p in upcoming[:5]:
                self._insert(self._program_card(p, is_now=False))


# ---------------------------------------------------------------------------
# Channel Panel (left sidebar)
# ---------------------------------------------------------------------------

class ChannelPanel(QWidget):
    channel_selected = pyqtSignal(int)
    favorite_toggled = pyqtSignal(int)

    def __init__(self, parent=None):
        super().__init__(parent)
        self.setMinimumWidth(190)
        self.setMaximumWidth(320)

        self._channels: List[Channel] = []
        self._logo_cache: Dict[str, QIcon] = {}
        self._default_icon = self._make_tv_icon()

        root = QVBoxLayout(self)
        root.setContentsMargins(0, 0, 0, 0)
        root.setSpacing(0)

        # Search bar
        top = QWidget()
        top.setFixedHeight(46)
        top.setStyleSheet(f"background: {_C['surface']};")
        tl = QHBoxLayout(top)
        tl.setContentsMargins(8, 6, 8, 6)
        self._search = QLineEdit()
        self._search.setPlaceholderText("🔍  Buscar canal…")
        self._search.setToolTip("Filtra los canales en tiempo real por nombre (sin distinguir mayúsculas)")
        self._search.textChanged.connect(self._filter)
        tl.addWidget(self._search)
        root.addWidget(top)

        # Tabs
        self._tabs = QTabWidget()
        self._tabs.setDocumentMode(True)

        self._all_list = self._make_list()
        self._fav_list = self._make_list()
        self._group_tree = QTreeWidget()
        self._group_tree.setHeaderHidden(True)
        self._group_tree.setIconSize(QSize(22, 22))
        self._group_tree.itemDoubleClicked.connect(self._on_tree_double)
        self._group_tree.setContextMenuPolicy(Qt.ContextMenuPolicy.CustomContextMenu)
        self._group_tree.customContextMenuRequested.connect(self._tree_ctx)

        self._tabs.addTab(self._all_list, "Todos")
        self._tabs.addTab(self._fav_list, "⭐ Favoritos")
        self._tabs.addTab(self._group_tree, "Grupos")
        self._tabs.setTabToolTip(0, "Todos los canales de la lista activa")
        self._tabs.setTabToolTip(1, "Canales marcados como favoritos — doble clic para reproducir")
        self._tabs.setTabToolTip(2, "Canales organizados por grupo/categoría")
        root.addWidget(self._tabs)

        # Status
        self._status = QLabel("  Sin lista cargada")
        self._status.setFixedHeight(24)
        self._status.setToolTip("Número de canales en la lista activa")
        self._status.setStyleSheet(
            f"background: {_C['surface']}; color: {_C['subtext']}; font-size: 11px;"
        )
        root.addWidget(self._status)

    # ── helpers ──────────────────────────────────────────────────────────────

    def _make_list(self) -> QListWidget:
        lst = QListWidget()
        lst.setIconSize(QSize(24, 24))
        lst.itemDoubleClicked.connect(self._on_list_double)
        lst.setContextMenuPolicy(Qt.ContextMenuPolicy.CustomContextMenu)
        lst.customContextMenuRequested.connect(self._list_ctx)
        return lst

    def _make_tv_icon(self) -> QIcon:
        px = QPixmap(24, 24)
        px.fill(Qt.GlobalColor.transparent)
        p = QPainter(px)
        p.setRenderHint(QPainter.RenderHint.Antialiasing)
        p.setPen(QPen(QColor(_C['accent']), 1.5))
        p.drawRoundedRect(2, 3, 20, 14, 2, 2)
        p.drawLine(9, 17, 15, 17)
        p.drawLine(12, 17, 12, 21)
        p.end()
        return QIcon(px)

    def _item(self, idx: int) -> QListWidgetItem:
        ch = self._channels[idx]
        label = ("⭐ " if ch.is_favorite else "") + ch.name
        item = QListWidgetItem(label)
        item.setData(Qt.ItemDataRole.UserRole, idx)
        item.setIcon(self._logo_cache.get(ch.logo, self._default_icon) if ch.logo else self._default_icon)
        return item

    # ── rebuild helpers ──────────────────────────────────────────────────────

    def _rebuild_all(self, ft: str = ""):
        self._all_list.clear()
        for i, ch in enumerate(self._channels):
            if ft and ft not in ch.name.lower():
                continue
            self._all_list.addItem(self._item(i))

    def _rebuild_favs(self, ft: str = ""):
        self._fav_list.clear()
        for i, ch in enumerate(self._channels):
            if not ch.is_favorite:
                continue
            if ft and ft not in ch.name.lower():
                continue
            self._fav_list.addItem(self._item(i))

    def _rebuild_groups(self, ft: str = ""):
        self._group_tree.clear()
        groups: Dict[str, List[Tuple[int, Channel]]] = {}
        for i, ch in enumerate(self._channels):
            if ft and ft not in ch.name.lower():
                continue
            groups.setdefault(ch.group or "Sin grupo", []).append((i, ch))

        for grp in sorted(groups):
            top = QTreeWidgetItem([f"{grp}  ({len(groups[grp])})"])
            f = QFont("Segoe UI", 10)
            f.setBold(True)
            top.setFont(0, f)
            for i, ch in groups[grp]:
                child = QTreeWidgetItem([("⭐ " if ch.is_favorite else "") + ch.name])
                child.setData(0, Qt.ItemDataRole.UserRole, i)
                icon = self._logo_cache.get(ch.logo, self._default_icon) if ch.logo else self._default_icon
                child.setIcon(0, icon)
                top.addChild(child)
            self._group_tree.addTopLevelItem(top)

    # ── filtering ────────────────────────────────────────────────────────────

    def _filter(self, text: str):
        ft = text.lower().strip()
        self._rebuild_all(ft)
        self._rebuild_favs(ft)
        self._rebuild_groups(ft)

    # ── event handlers ───────────────────────────────────────────────────────

    def _on_list_double(self, item: QListWidgetItem):
        idx = item.data(Qt.ItemDataRole.UserRole)
        if idx is not None:
            self.channel_selected.emit(idx)

    def _on_tree_double(self, item: QTreeWidgetItem, _col: int):
        idx = item.data(0, Qt.ItemDataRole.UserRole)
        if idx is not None:
            self.channel_selected.emit(idx)

    def _list_ctx(self, pos: QPoint):
        lst = self.sender()
        item = lst.itemAt(pos)
        if not item:
            return
        idx = item.data(Qt.ItemDataRole.UserRole)
        ch  = self._channels[idx]
        menu = QMenu(self)
        fav_act  = menu.addAction("Quitar de Favoritos" if ch.is_favorite else "Añadir a Favoritos")
        play_act = menu.addAction("▶  Reproducir")
        chosen = menu.exec(lst.mapToGlobal(pos))
        if chosen == fav_act:
            self.favorite_toggled.emit(idx)
        elif chosen == play_act:
            self.channel_selected.emit(idx)

    def _tree_ctx(self, pos: QPoint):
        item = self._group_tree.itemAt(pos)
        if not item:
            return
        idx = item.data(0, Qt.ItemDataRole.UserRole)
        if idx is None:
            return
        ch   = self._channels[idx]
        menu = QMenu(self)
        fav_act  = menu.addAction("Quitar de Favoritos" if ch.is_favorite else "Añadir a Favoritos")
        play_act = menu.addAction("▶  Reproducir")
        chosen = menu.exec(self._group_tree.mapToGlobal(pos))
        if chosen == fav_act:
            self.favorite_toggled.emit(idx)
        elif chosen == play_act:
            self.channel_selected.emit(idx)

    # ── public API ───────────────────────────────────────────────────────────

    def load_channels(self, channels: List[Channel]):
        self._channels = channels
        self._rebuild_all()
        self._rebuild_favs()
        self._rebuild_groups()
        self._status.setText(f"  {len(channels)} canales")

    def set_logo(self, url: str, px: QPixmap):
        icon = QIcon(px)
        self._logo_cache[url] = icon
        for lst in (self._all_list, self._fav_list):
            for i in range(lst.count()):
                it = lst.item(i)
                idx = it.data(Qt.ItemDataRole.UserRole)
                if idx is not None and self._channels[idx].logo == url:
                    it.setIcon(icon)

    def highlight(self, idx: int):
        for lst in (self._all_list, self._fav_list):
            for i in range(lst.count()):
                it = lst.item(i)
                if it.data(Qt.ItemDataRole.UserRole) == idx:
                    lst.setCurrentItem(it)
                    lst.scrollToItem(it)
                    return


# ---------------------------------------------------------------------------
# Main window
# ---------------------------------------------------------------------------

class IPTVPlayer(QMainWindow):
    FAVORITES_FILE = "iptv_favorites.json"
    EPG_CACHE_DIR  = "epg_cache"
    SETTINGS_ORG   = "IPTVPlayer"
    SETTINGS_APP   = "IPTVPlayer"

    def __init__(self, channels: Optional[List[Channel]] = None, parent=None):
        super().__init__(parent)
        self.setWindowTitle("IPTV Player")
        self.resize(1280, 720)
        self.setMinimumSize(800, 500)

        self._channels:    List[Channel]              = channels or []
        self._epg:         Dict[str, List[EPGProgram]] = {}
        self._current_idx: int                        = -1
        self._is_pip:      bool                       = False
        self._pip_geom     = None
        self._pip_flags    = None
        self._drag_pos:    Optional[QPoint]           = None
        self._logo_urls_loaded: set                   = set()

        self._settings = QSettings(self.SETTINGS_ORG, self.SETTINGS_APP)
        self._load_favorites()

        self._build_ui()
        self._build_menus()
        self._build_shortcuts()
        self._setup_player()
        self._setup_timers()

        if self._channels:
            # Channels passed from the editor — show them but also persist the EPG
            self._ch_panel.load_channels(self._channels)
            self._load_logos()
        else:
            # Standalone launch: restore the last playlist automatically
            last_m3u = self._settings.value("last_m3u", "")
            if last_m3u:
                # Defer until after the window is shown so the status bar is visible
                QTimer.singleShot(100, lambda: self._load_from(last_m3u))

        # Always restore last EPG regardless of how channels arrived
        last_epg = self._settings.value("last_epg", "")
        if last_epg:
            QTimer.singleShot(300, lambda: self._start_epg(last_epg))

        geom = self._settings.value("geometry")
        if geom:
            self.restoreGeometry(geom)

    # ── Favorites persistence ────────────────────────────────────────────────

    def _load_favorites(self):
        try:
            if os.path.isfile(self.FAVORITES_FILE):
                with open(self.FAVORITES_FILE) as f:
                    fav_urls: set = set(json.load(f))
                for ch in self._channels:
                    ch.is_favorite = ch.url in fav_urls
        except Exception:
            pass

    def _save_favorites(self):
        try:
            with open(self.FAVORITES_FILE, "w") as f:
                json.dump([ch.url for ch in self._channels if ch.is_favorite], f)
        except Exception:
            pass

    # ── UI construction ──────────────────────────────────────────────────────

    def _build_ui(self):
        self.setStyleSheet(APP_STYLE)

        central = QWidget()
        self.setCentralWidget(central)
        ml = QHBoxLayout(central)
        ml.setContentsMargins(0, 0, 0, 0)
        ml.setSpacing(0)

        self._splitter = QSplitter(Qt.Orientation.Horizontal)
        self._splitter.setHandleWidth(2)

        # Left panel
        self._ch_panel = ChannelPanel()
        self._ch_panel.channel_selected.connect(self._play_channel)
        self._ch_panel.favorite_toggled.connect(self._toggle_favorite)
        self._splitter.addWidget(self._ch_panel)

        # Centre: video + overlays
        self._video_container = QWidget()
        self._video_container.setStyleSheet("background: black;")
        self._video_container.setMouseTracking(True)
        self._video_container.installEventFilter(self)
        self._build_video_area()
        self._splitter.addWidget(self._video_container)

        # Right panel
        self._epg_panel = EPGPanel()
        self._splitter.addWidget(self._epg_panel)

        self._splitter.setSizes([260, 800, 240])
        self._splitter.setStretchFactor(0, 0)
        self._splitter.setStretchFactor(1, 1)
        self._splitter.setStretchFactor(2, 0)

        ml.addWidget(self._splitter)

    def _build_video_area(self):
        vlay = QVBoxLayout(self._video_container)
        vlay.setContentsMargins(0, 0, 0, 0)
        vlay.setSpacing(0)

        self._video_widget = QVideoWidget()
        self._video_widget.setStyleSheet("background: black;")
        self._video_widget.setMouseTracking(True)
        self._video_widget.installEventFilter(self)
        vlay.addWidget(self._video_widget)

        # OSD (top-left, transparent overlay)
        self._osd = OSD(self._video_container)

        # Controls (bottom overlay, auto-hide)
        self._controls = Controls(self._video_container)
        self._controls.play_pause.connect(self._toggle_play_pause)
        self._controls.prev_ch.connect(self._prev_channel)
        self._controls.next_ch.connect(self._next_channel)
        self._controls.vol_changed.connect(self._set_volume)
        self._controls.toggle_fs.connect(self._toggle_fullscreen)
        self._controls.toggle_pip.connect(self._toggle_pip)

        # Placeholder label when no channel is playing
        self._placeholder = QLabel(
            "▶  Sin canal activo\n\n"
            "Abre una lista M3U y selecciona\n"
            "un canal para comenzar\n\n"
            "Ctrl+O  ·  Archivo › Abrir lista M3U"
        )
        self._placeholder.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self._placeholder.setStyleSheet(
            "color: #45475a; font-size: 15px; background: black;"
        )
        self._placeholder.setParent(self._video_container)
        self._placeholder.setGeometry(0, 0, 800, 400)

        # Spinner overlay for buffering / channel loading
        self._spinner = SpinnerOverlay(self._video_container)

        # Auto-hide timer
        self._hide_ctrl_timer = QTimer(self)
        self._hide_ctrl_timer.setSingleShot(True)
        self._hide_ctrl_timer.timeout.connect(lambda: self._controls.setVisible(False))
        self._controls.setVisible(False)

    def _position_overlays(self):
        w = self._video_container.width()
        h = self._video_container.height()
        self._osd.setGeometry(16, 16, min(500, w - 32), 90)
        self._controls.setGeometry(0, h - 58, w, 58)
        self._placeholder.setGeometry(0, 0, w, h)
        self._spinner.setGeometry(0, 0, w, h)

    def resizeEvent(self, event):
        super().resizeEvent(event)
        self._position_overlays()

    def eventFilter(self, obj, event):
        vc = getattr(self, '_video_container', None)
        vw = getattr(self, '_video_widget', None)
        if obj in (vc, vw) and obj is not None:
            if event.type() == QEvent.Type.MouseMove:
                self._controls.setVisible(True)
                self._hide_ctrl_timer.start(3000)
        return super().eventFilter(obj, event)

    # ── Menus ────────────────────────────────────────────────────────────────

    def _build_menus(self):
        mb = self.menuBar()

        def act(menu, label, slot, shortcut=None):
            a = QAction(label, self)
            a.triggered.connect(slot)
            if shortcut:
                a.setShortcut(shortcut)
            menu.addAction(a)

        # Archivo
        fm = mb.addMenu("Archivo")
        act(fm, "Abrir lista M3U…",  self._open_m3u_file, QKeySequence("Ctrl+O"))
        act(fm, "Cargar desde URL…", self._open_m3u_url)
        fm.addSeparator()
        act(fm, "Cargar EPG…",       self._open_epg,      QKeySequence("Ctrl+E"))
        act(fm, "Actualizar EPG",    self._refresh_epg)
        fm.addSeparator()
        act(fm, "Salir",             self.close,          QKeySequence("Ctrl+Q"))

        # Ver
        vm = mb.addMenu("Ver")
        act(vm, "Alternar lista de canales", self._toggle_ch_panel,   QKeySequence("L"))
        act(vm, "Alternar guía EPG",         self._toggle_epg_panel,  QKeySequence("E"))
        vm.addSeparator()
        act(vm, "Pantalla completa",         self._toggle_fullscreen, QKeySequence("F"))
        act(vm, "Imagen en imagen",          self._toggle_pip,        QKeySequence("P"))

        # Reproducción
        pm = mb.addMenu("Reproducción")
        act(pm, "Reproducir / Pausar", self._toggle_play_pause, QKeySequence(Qt.Key.Key_Space))
        act(pm, "Canal anterior",      self._prev_channel,      QKeySequence(Qt.Key.Key_Up))
        act(pm, "Canal siguiente",     self._next_channel,      QKeySequence(Qt.Key.Key_Down))
        pm.addSeparator()
        act(pm, "Silenciar",           self._toggle_mute,       QKeySequence("M"))

    def _build_shortcuts(self):
        QShortcut(QKeySequence(Qt.Key.Key_Escape), self).activated.connect(self._on_escape)
        QShortcut(QKeySequence(Qt.Key.Key_F11),    self).activated.connect(self._toggle_fullscreen)

    # ── Player setup ─────────────────────────────────────────────────────────

    def _setup_player(self):
        self._player = QMediaPlayer()
        self._audio  = QAudioOutput()
        self._player.setAudioOutput(self._audio)
        self._player.setVideoOutput(self._video_widget)
        self._audio.setVolume(self._controls.volume())
        self._player.playbackStateChanged.connect(self._on_state_changed)
        self._player.mediaStatusChanged.connect(self._on_media_status)
        self._player.errorOccurred.connect(self._on_player_error)

    def _setup_timers(self):
        # Refresh EPG progress bars every 60 s
        t = QTimer(self)
        t.setInterval(60_000)
        t.timeout.connect(self._refresh_epg_panel)
        t.start()

    # ── Playback controls ────────────────────────────────────────────────────

    def _play_channel(self, idx: int):
        if not (0 <= idx < len(self._channels)):
            return
        self._current_idx = idx
        ch = self._channels[idx]

        self._placeholder.setVisible(False)
        self._spinner.show_spinner("Conectando…")
        self._player.setSource(QUrl(ch.url))
        self._player.play()
        self._ch_panel.highlight(idx)

        prog_title = ""
        if ch.tvg_id and ch.tvg_id in self._epg:
            for p in self._epg[ch.tvg_id]:
                if p.is_now():
                    prog_title = p.title
                    break

        self._osd.show_info(ch.name, prog_title)
        self._refresh_epg_panel()
        self.setWindowTitle(f"IPTV Player — {ch.name}")
        self.statusBar().showMessage(f"Reproduciendo: {ch.name}")

    def _toggle_play_pause(self):
        if self._player.playbackState() == QMediaPlayer.PlaybackState.PlayingState:
            self._player.pause()
        else:
            self._player.play()

    def _prev_channel(self):
        if self._current_idx > 0:
            self._play_channel(self._current_idx - 1)

    def _next_channel(self):
        if self._current_idx < len(self._channels) - 1:
            self._play_channel(self._current_idx + 1)

    def _set_volume(self, vol: float):
        self._audio.setVolume(vol)

    def _toggle_mute(self):
        self._controls._mute.click()

    def _on_state_changed(self, state):
        self._controls.set_playing(state == QMediaPlayer.PlaybackState.PlayingState)

    def _on_media_status(self, status):
        loading = {
            QMediaPlayer.MediaStatus.LoadingMedia,
            QMediaPlayer.MediaStatus.StalledMedia,
            QMediaPlayer.MediaStatus.BufferingMedia,
        }
        done = {
            QMediaPlayer.MediaStatus.LoadedMedia,
            QMediaPlayer.MediaStatus.BufferedMedia,
            QMediaPlayer.MediaStatus.EndOfMedia,
            QMediaPlayer.MediaStatus.InvalidMedia,
            QMediaPlayer.MediaStatus.NoMedia,
        }
        if status in loading:
            self._spinner.show_spinner("Conectando…")
        elif status in done:
            self._spinner.hide_spinner()

    def _on_player_error(self, _err, msg: str):
        self._spinner.hide_spinner()
        self.statusBar().showMessage(f"Error de reproducción: {msg}", 6000)

    # ── Fullscreen / PiP ─────────────────────────────────────────────────────

    def _toggle_fullscreen(self):
        if self.isFullScreen():
            self.showNormal()
            self._ch_panel.setVisible(True)
            self._epg_panel.setVisible(True)
            self.menuBar().setVisible(True)
        else:
            self._ch_panel.setVisible(False)
            self._epg_panel.setVisible(False)
            self.menuBar().setVisible(False)
            self.showFullScreen()

    def _toggle_pip(self):
        if not self._is_pip:
            self._is_pip    = True
            self._pip_geom  = self.saveGeometry()
            self._pip_flags = self.windowFlags()
            self.setWindowFlags(
                Qt.WindowType.FramelessWindowHint | Qt.WindowType.WindowStaysOnTopHint
            )
            scr = self.screen().availableGeometry()
            self.setGeometry(scr.width() - 500, scr.height() - 290, 480, 270)
            self._ch_panel.setVisible(False)
            self._epg_panel.setVisible(False)
            self.menuBar().setVisible(False)
            self.show()
        else:
            self._is_pip = False
            self.setWindowFlags(self._pip_flags)
            self.restoreGeometry(self._pip_geom)
            self._ch_panel.setVisible(True)
            self._epg_panel.setVisible(True)
            self.menuBar().setVisible(True)
            self.show()

    def _on_escape(self):
        if self._is_pip:
            self._toggle_pip()
        elif self.isFullScreen():
            self._toggle_fullscreen()

    # ── Favorites ────────────────────────────────────────────────────────────

    def _toggle_favorite(self, idx: int):
        if 0 <= idx < len(self._channels):
            self._channels[idx].is_favorite = not self._channels[idx].is_favorite
            self._save_favorites()
            self._ch_panel.load_channels(self._channels)

    # ── M3U loading ──────────────────────────────────────────────────────────

    def _open_m3u_file(self):
        path, _ = QFileDialog.getOpenFileName(
            self, "Abrir lista M3U", "",
            "Listas M3U (*.m3u *.m3u8);;Todos los archivos (*)"
        )
        if path:
            self._load_from(path)

    def _open_m3u_url(self):
        url, ok = QInputDialog.getText(self, "Cargar desde URL", "URL de la lista M3U:")
        if ok and url.strip():
            self._load_from(url.strip())

    def _load_from(self, source: str):
        display_name = os.path.basename(source) if os.path.isfile(source) else source[:70]
        self.statusBar().showMessage(f"Analizando lista: {display_name}…")
        QApplication.processEvents()
        fav_urls = {ch.url for ch in self._channels if ch.is_favorite}
        channels = M3UParser.parse(source)
        if not channels:
            QMessageBox.warning(
                self, "Error al cargar lista",
                "No se encontraron canales en la fuente indicada.\n\n"
                "Verifica que la URL o ruta sea correcta y que el archivo sea M3U válido."
            )
            self.statusBar().showMessage("Error: lista vacía o inaccesible.", 5000)
            return
        for ch in channels:
            ch.is_favorite = ch.url in fav_urls
        self._channels = channels
        self._settings.setValue("last_m3u", source)
        self._ch_panel.load_channels(self._channels)
        self._logo_urls_loaded.clear()
        self._load_logos()
        groups = len({ch.group for ch in channels if ch.group})
        self.statusBar().showMessage(
            f"Lista cargada — {len(channels):,} canales  |  {groups} grupos", 4000
        )

    def _load_logos(self):
        pool = QThreadPool.globalInstance()
        urls = {ch.logo for ch in self._channels if ch.logo and ch.logo.startswith("http")}
        for url in list(urls)[:200]:
            if url not in self._logo_urls_loaded:
                self._logo_urls_loaded.add(url)
                w = LogoWorker(url)
                w.sig.loaded.connect(self._ch_panel.set_logo)
                pool.start(w)

    # ── EPG loading ──────────────────────────────────────────────────────────

    def _open_epg(self):
        path, _ = QFileDialog.getOpenFileName(
            self, "Abrir EPG", "",
            "XMLTV (*.xml *.gz *.xz);;Todos los archivos (*)"
        )
        if path:
            self._start_epg(path)
            return
        url, ok = QInputDialog.getText(self, "URL del EPG", "URL XMLTV (o deja vacío para cancelar):")
        if ok and url.strip():
            self._start_epg(url.strip())

    def _refresh_epg(self):
        src = self._settings.value("last_epg", "")
        if src:
            # Clear cache to force fresh download
            key = hashlib.md5(src.encode()).hexdigest()
            cp  = os.path.join(self.EPG_CACHE_DIR, key + ".cache")
            if os.path.isfile(cp):
                os.remove(cp)
            self._start_epg(src)
        else:
            self._open_epg()

    def _start_epg(self, source: str):
        self._settings.setValue("last_epg", source)
        self._epg_panel.show_loading("Cargando guía EPG…")
        w = EPGWorker(source, self.EPG_CACHE_DIR)
        w.sig.done.connect(self._on_epg_loaded)
        w.sig.progress.connect(lambda msg: self.statusBar().showMessage(msg))
        w.sig.error.connect(lambda e: (
            self.statusBar().showMessage(f"Error al cargar EPG: {e}", 6000),
            self._epg_panel.update_channel(None, {})
        ))
        QThreadPool.globalInstance().start(w)

    def _on_epg_loaded(self, programs: dict):
        self._epg = programs
        self.statusBar().showMessage(f"EPG cargado — {len(programs):,} canales con programación", 4000)
        self._refresh_epg_panel()

    def _refresh_epg_panel(self):
        ch = self._channels[self._current_idx] if 0 <= self._current_idx < len(self._channels) else None
        self._epg_panel.update_channel(ch, self._epg)

    # ── Panel toggles ────────────────────────────────────────────────────────

    def _toggle_ch_panel(self):
        self._ch_panel.setVisible(not self._ch_panel.isVisible())

    def _toggle_epg_panel(self):
        self._epg_panel.setVisible(not self._epg_panel.isVisible())

    # ── Mouse drag for PiP mode ──────────────────────────────────────────────

    def mousePressEvent(self, event):
        if self._is_pip and event.button() == Qt.MouseButton.LeftButton:
            self._drag_pos = event.globalPosition().toPoint() - self.frameGeometry().topLeft()
        super().mousePressEvent(event)

    def mouseMoveEvent(self, event):
        if self._is_pip and self._drag_pos and (event.buttons() & Qt.MouseButton.LeftButton):
            self.move(event.globalPosition().toPoint() - self._drag_pos)
        super().mouseMoveEvent(event)

    def mouseReleaseEvent(self, event):
        self._drag_pos = None
        super().mouseReleaseEvent(event)

    # ── Close ────────────────────────────────────────────────────────────────

    def closeEvent(self, event):
        self._player.stop()
        self._player.setSource(QUrl())
        self._save_favorites()
        self._settings.setValue("geometry", self.saveGeometry())
        super().closeEvent(event)


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

def launch(channels: Optional[List[Channel]] = None, parent=None) -> IPTVPlayer:
    """Open the IPTV player from another window (e.g. the M3U Editor)."""
    win = IPTVPlayer(channels=channels, parent=parent)
    win.show()
    return win


def main():
    logging.basicConfig(level=logging.WARNING, format="%(levelname)s: %(message)s")
    app = QApplication(sys.argv)
    app.setApplicationName("IPTV Player")

    # If a file is passed as argument, parse it and pass the channels
    channels: Optional[List[Channel]] = None
    if len(sys.argv) > 1 and os.path.isfile(sys.argv[1]):
        channels = M3UParser.parse(sys.argv[1])

    win = IPTVPlayer(channels=channels)
    win.show()
    sys.exit(app.exec())


if __name__ == "__main__":
    main()
