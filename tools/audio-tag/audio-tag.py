"""NØBODY AUDIO TAG — lokalny silnik. Python 3.11+."""
import html
import io
import json
import re
import secrets
import shutil
import subprocess
import sys
import tempfile
import webbrowser
from email import policy
from email.parser import BytesParser
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from urllib.parse import parse_qs, quote, urlsplit

from PIL import Image, ImageOps
from mutagen.mp3 import MP3
from mutagen.id3 import ID3, ID3NoHeaderError, TIT2, TPE1, TALB, APIC

HOST = "127.0.0.1"
PORT = 8765
ORIGIN = f"http://{HOST}:{PORT}"
TOKEN = secrets.token_urlsafe(32)
MAX_BODY = 110 * 1024 * 1024
Image.MAX_IMAGE_PIXELS = 30_000_000

def youtube_url(value):
    """Przyjmuj tylko linki do pojedynczego filmu, bez playlist i innych hostów."""
    u = urlsplit(value.strip())
    if u.scheme != "https" or u.username or u.password or u.port:
        raise ValueError("Wklej prawidłowy link HTTPS z YouTube.")
    if u.hostname == "youtu.be":
        ident = u.path.strip("/")
    elif u.hostname in {"youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com"}:
        ident = parse_qs(u.query).get("v", [""])[0] if u.path == "/watch" else (
            u.path.split("/")[2] if re.fullmatch(r"/(?:shorts|live|embed)/[\w-]{11}/?", u.path) else "")
    else:
        ident = ""
    if not re.fullmatch(r"[A-Za-z0-9_-]{11}", ident):
        raise ValueError("Wklej link do pojedynczego filmu YouTube.")
    return "https://www.youtube.com/watch?v=" + ident

def names(info):
    title = str(info.get("track") or info.get("title") or "").strip()
    artist = str(info.get("artist") or "").strip()
    title = re.sub(r"\s*[\[(](?:official (?:music )?video|official audio|lyrics?|visualizer|music video)[\])]\s*$", "", title, flags=re.I)
    if not info.get("track"):
        parts = re.split(r"\s+[-–—]\s+", title, maxsplit=1)
        if len(parts) == 2:
            artist, title = artist or parts[0], parts[1]
    return (artist or re.sub(r"\s+-\s+Topic$", "", str(info.get("uploader") or ""))).strip(), title.strip()

def safe_name(value):
    value = re.sub(r'[<>:"/\\|?*\x00-\x1f]', "_", value).strip(" .")[:140] or "utwór"
    if re.fullmatch(r"CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9]", value, re.I):
        value = "_" + value
    return value

def square(source):
    with Image.open(source) as image:
        image = ImageOps.exif_transpose(image)
        side = min(1000, *image.size)
        if side < 1:
            raise ValueError("Nieprawidłowa okładka.")
        image = ImageOps.fit(image.convert("RGB"), (side, side), method=Image.Resampling.LANCZOS)
        out = io.BytesIO()
        image.save(out, format="JPEG", quality=94)
        return out.getvalue()

def tag(path, artist=None, title=None, album=None, cover=None):
    """Mutagen modyfikuje metadane; nie kodujemy ponownie lokalnego MP3."""
    MP3(path)
    try:
        tags = ID3(path)
    except ID3NoHeaderError:
        tags = ID3()
    for key, cls, value in [("TPE1", TPE1, artist), ("TIT2", TIT2, title), ("TALB", TALB, album)]:
        if value is not None:
            tags.delall(key)
            if value:
                tags.add(cls(encoding=3, text=[value]))
    if cover is not None:
        for key in list(tags.keys()):
            if key.startswith("APIC:") and tags[key].type == 3:
                del tags[key]
        if cover:
            tags.add(APIC(encoding=3, mime="image/jpeg", type=3, desc="Cover", data=cover))
    tags.save(path, v2_version=3)
    def get(key):
        value = tags.get(key)
        return str(value.text[0]) if value and value.text else ""
    return get("TPE1"), get("TIT2")

def download_youtube(data, directory):
    if data.get("permission") != "yes":
        raise ValueError("Potwierdź, że masz prawo pobrać materiał.")
    url = youtube_url(data.get("url", ""))
    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
        raise ValueError("Zainstaluj FFmpeg i ffprobe w PATH.")
    cmd = [
        sys.executable, "-m", "yt_dlp", "--ignore-config", "--no-playlist",
        "--no-progress", "--no-cache-dir", "--socket-timeout", "20",
        "--max-filesize", "100M", "--match-filter", "duration <= 1200 & !is_live",
        "--write-info-json", "--write-thumbnail", "--convert-thumbnails", "jpg",
        "-x", "--audio-format", "mp3", "--audio-quality", "0",
        "-o", str(directory / "audio.%(ext)s"), "--", url
    ]
    completed = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8",
                               errors="replace", timeout=600)
    audio = directory / "audio.mp3"
    meta = directory / "audio.info.json"
    if completed.returncode or not audio.is_file() or not meta.is_file():
        raise ValueError("Pobieranie nie powiodło się. Sprawdź dostępność filmu, aktualność yt-dlp, Deno i FFmpeg. Nie obsługujemy materiałów wymagających logowania lub obchodzenia zabezpieczeń.")
    info = json.loads(meta.read_text(encoding="utf-8"))
    artist, title = names(info)
    artist = data.get("artist", "").strip() or artist
    title = data.get("title", "").strip() or title
    image = directory / "audio.jpg"
    cover = square(image) if image.is_file() else None
    artist, title = tag(audio, artist, title, str(info.get("album") or "") or None, cover)
    return audio, safe_name(" - ".join(filter(None, (artist, title)))) + ".mp3"

def multipart(content_type, body):
    message = BytesParser(policy=policy.default).parsebytes(
        b"Content-Type: " + content_type.encode("ascii") + b"\r\nMIME-Version: 1.0\r\n\r\n" + body)
    if not message.is_multipart():
        raise ValueError("Nieprawidłowy formularz.")
    values, files = {}, {}
    for part in message.iter_parts():
        name = part.get_param("name", header="content-disposition")
        if not name or name in values or name in files:
            raise ValueError("Nieprawidłowe pole formularza.")
        payload = part.get_payload(decode=True) or b""
        if part.get_filename():
            files[name] = (part.get_filename(), payload)
        else:
            values[name] = payload.decode("utf-8")
    return values, files

def edit_mp3(data, files, directory):
    filename, content = files.get("audio", ("", b""))
    if not filename.lower().endswith(".mp3") or not content:
        raise ValueError("Wybierz plik MP3.")
    audio = directory / "edited.mp3"
    audio.write_bytes(content)
    cover = None
    if "cover" in files:
        cover = square(io.BytesIO(files["cover"][1]))
    if data.get("remove_cover") == "yes":
        cover = b""
    def field(name):
        return data.get(name, "").strip() or None
    artist, title = tag(audio, field("artist"), field("title"), field("album"), cover)
    return audio, safe_name(" - ".join(filter(None, (artist, title))) or Path(filename).stem) + ".mp3"

def page(error=""):
    notice = f'<p class="error" role="alert">{html.escape(error)}</p>' if error else ""
    return f"""<!doctype html><html lang="pl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>AUDIO TAG — NØBODY LAB</title>
<style>
*{{box-sizing:border-box}}body{{margin:0;background:#000;color:#f5f5f5;font:15px/1.5 system-ui,sans-serif}}header,main{{width:min(1040px,calc(100% - 32px));margin:auto}}header{{display:flex;align-items:center;justify-content:space-between;min-height:64px}}header a{{color:#f5f5f5;text-decoration:none}}header strong{{font-size:26px;letter-spacing:-.06em}}header strong span{{font-weight:300}}h1{{font-size:32px;letter-spacing:-.05em;margin:8px 0}}h2{{margin:0 0 12px;font-size:19px}}p,small,label{{color:#a3a3a3}}.grid{{display:grid;grid-template-columns:1fr 1fr;gap:12px}}section{{background:#191919;border-radius:22px;padding:20px;min-width:0}}form,label{{display:grid;gap:8px}}form{{gap:14px}}input,button{{font:inherit;border:1px solid #393939;background:#252525;color:#fff;padding:12px;border-radius:12px;min-width:0;width:100%;min-height:44px}}button{{background:#b48cff;color:#15101c;font-weight:700;cursor:pointer}}.check{{display:flex;align-items:flex-start;gap:8px}}.check input{{width:18px;min-height:18px}}.error{{color:#ff8494;white-space:pre-wrap}}@media(max-width:720px){{.grid{{grid-template-columns:1fr}}}}
</style></head><body><header><a href="https://nobodymichael.github.io/#lab"><strong>NØ<span>BODY</span></strong></a><a href="https://nobodymichael.github.io/tools/audio-tag/">← LAB</a></header><main>
<h1>AUDIO TAG</h1><p>Lokalny silnik · MP3 i okładki</p>{notice}
<div class="grid"><section><h2>YouTube → MP3</h2><form method="post" action="/download">
<input type="hidden" name="token" value="{TOKEN}"><label>Link YouTube<input name="url" type="url" required placeholder="https://youtu.be/…"></label>
<label>Wykonawca (opcjonalna korekta)<input name="artist" maxlength="300"></label>
<label>Tytuł (opcjonalna korekta)<input name="title" maxlength="300"></label>
<label class="check"><input type="checkbox" name="permission" value="yes" required> Mam prawo pobrać i przetworzyć ten materiał oraz jego okładkę.</label>
<button>Pobierz MP3 z tagami</button><small>Automatyczna sugestia wykonawcy i tytułu, kwadratowa okładka do 1000 px. Jeden film, do 20 min. Nie wszystkie filmy są dostępne do pobrania.</small></form></section>
<section><h2>Edytuj własne MP3</h2><form method="post" action="/edit" enctype="multipart/form-data">
<input type="hidden" name="token" value="{TOKEN}"><label>Plik MP3<input type="file" name="audio" accept=".mp3,audio/mpeg" required></label>
<label>Wykonawca<input name="artist" maxlength="300"></label><label>Tytuł<input name="title" maxlength="300"></label><label>Album<input name="album" maxlength="300"></label>
<label>Nowa okładka<input type="file" name="cover" accept="image/jpeg,image/png"></label><label class="check"><input type="checkbox" name="remove_cover" value="yes"> Usuń przednią okładkę</label>
<button>Pobierz kopię MP3</button><small>Puste pola nie zmieniają istniejących tagów. Plik i obraz są przetwarzane na Twoim komputerze.</small></form></section></div><p><small>Silnik nasłuchuje wyłącznie na 127.0.0.1. Zamknij okno terminala, aby go zatrzymać.</small></p></main></body></html>"""

class Handler(BaseHTTPRequestHandler):
    def trusted(self):
        return self.headers.get("Host") == f"{HOST}:{PORT}"
    def send_page(self, message="", code=200):
        body = page(message).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'")
        self.end_headers()
        self.wfile.write(body)
    def do_GET(self):
        if not self.trusted() or self.path != "/":
            self.send_error(404)
            return
        self.send_page()
    def do_POST(self):
        if not self.trusted() or self.headers.get("Origin") != ORIGIN or self.path not in {"/download", "/edit"}:
            self.send_error(403)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= MAX_BODY:
                raise ValueError("Nieprawidłowy rozmiar danych (maks. 110 MB).")
            ct = self.headers.get("Content-Type", "")
            self.connection.settimeout(30)
            body = self.rfile.read(length)
            if self.path == "/edit":
                if not ct.startswith("multipart/form-data;"):
                    raise ValueError("Nieprawidłowy typ formularza.")
                data, files = multipart(ct, body)
            else:
                if not ct.startswith("application/x-www-form-urlencoded"):
                    raise ValueError("Nieprawidłowy typ formularza.")
                data = {k: v[0] for k, v in parse_qs(body.decode("utf-8")).items()}
                files = {}
            if not secrets.compare_digest(data.get("token", ""), TOKEN):
                self.send_error(403)
                return
            with tempfile.TemporaryDirectory(prefix="nobody-audio-") as tmp:
                directory = Path(tmp)
                path, name = download_youtube(data, directory) if self.path == "/download" else edit_mp3(data, files, directory)
                self.send_response(200)
                self.send_header("Content-Type", "audio/mpeg")
                self.send_header("Content-Disposition", "attachment; filename*=UTF-8''" + quote(name, safe=""))
                self.send_header("Content-Length", str(path.stat().st_size))
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                with path.open("rb") as stream:
                    shutil.copyfileobj(stream, self.wfile)
        except (BrokenPipeError, ConnectionResetError):
            return
        except subprocess.TimeoutExpired:
            self.send_page("Przekroczono limit czasu pobierania.", 400)
        except Exception as exc:
            self.send_page(str(exc)[:500], 400)

if __name__ == "__main__":
    with HTTPServer((HOST, PORT), Handler) as server:
        print("NØBODY AUDIO TAG:", ORIGIN)
        webbrowser.open(ORIGIN)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
