"""Serve the quiz locally, including byte ranges for seeking in Safari."""
import errno
import re
import sys
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parent
HOST = '127.0.0.1'
PORT = 18736
URL = f'http://{HOST}:{PORT}/'
TYPES = {'.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'text/javascript',
         '.json':'application/json', '.mp3':'audio/mpeg', '.m4a':'audio/mp4'}


class Quiz(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_HEAD(self):
        self.do_GET()

    def do_GET(self):
        if self.headers.get('Host') != f'{HOST}:{PORT}':
            return self.send_error(403)
        name = unquote(urlsplit(self.path).path[1:]) or 'index.html'
        if name not in {'index.html', 'app.js', 'art.js', 'style.css', 'music/game.json'} and not re.fullmatch(r'music/[^/]+\.(mp3|m4a)', name, re.I):
            return self.send_error(404)
        path = (ROOT / name).resolve()
        if ROOT not in path.parents or not path.is_file():
            return self.send_error(404)
        size = path.stat().st_size
        start, end = 0, size - 1
        part = re.fullmatch(r'bytes=(\d*)-(\d*)', self.headers.get('Range', ''))
        if part:
            a, b = part.groups()
            start = int(a) if a else max(0, size - int(b or 0))
            if a and b:
                end = min(end, int(b))
            if start > end:
                self.send_response(416)
                self.send_header('Content-Range', f'bytes */{size}')
                self.end_headers()
                return
        self.send_response(206 if part else 200)
        self.send_header('Content-Type', TYPES[path.suffix.lower()])
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Melody-Quiz', '1')
        self.send_header('Accept-Ranges', 'bytes')
        if part:
            self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        left = end - start + 1
        self.send_header('Content-Length', str(left))
        self.end_headers()
        if self.command == 'HEAD':
            return
        try:
            with path.open('rb') as stream:
                stream.seek(start)
                while left:
                    chunk = stream.read(min(65536, left))
                    if not chunk:
                        break
                    self.wfile.write(chunk)
                    left -= len(chunk)
        except (BrokenPipeError, ConnectionResetError):
            pass


if __name__ == '__main__':
    try:
        server = ThreadingHTTPServer((HOST, PORT), Quiz)
    except OSError as exc:
        if exc.errno != errno.EADDRINUSE:
            raise
        with urlopen(URL, timeout=2) as response:
            if response.headers.get('X-Melody-Quiz') != '1':
                sys.exit('Порт игры занят другой программой.')
        webbrowser.open(URL)
        sys.exit()
    print('Игра запущена', URL, '  Оставьте окно открытым. Для остановки нажмите Ctrl+C.', flush=True)
    if '--no-browser' not in sys.argv:
        webbrowser.open(URL)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
