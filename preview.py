#!/usr/bin/env python3
"""Local-only static preview for the ORBIT 12 website and demos. Python 3.8+."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit
import argparse, json, mimetypes, re, sys, threading, webbrowser
ROOT=Path(__file__).resolve().parent
DASHBOARD=ROOT.resolve()
MIME={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.mjs':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.vtt':'text/vtt; charset=utf-8','.svg':'image/svg+xml','.glb':'model/gltf-binary','.gltf':'model/gltf+json','.wasm':'application/wasm','.mp4':'video/mp4','.webm':'video/webm','.woff2':'font/woff2','.woff':'font/woff'}
CSP="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob: https:; connect-src 'self' https:; font-src 'self' data:; worker-src 'self' blob:; frame-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'self'"
class PreviewHandler(BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(self,*args):pass
    def do_GET(self):self.serve(True)
    def do_HEAD(self):self.serve(False)
    def do_POST(self):self.reply(405,b'Preview serves files only.','text/plain; charset=utf-8',extra={'Allow':'GET, HEAD'})
    def reply(self,status,body,mime,send=True,extra=None):
        self.send_response(status)
        self.send_header('Content-Type',mime)
        self.send_header('Content-Length',str(len(body)))
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        pass
        for k,v in (extra or {}).items():self.send_header(k,v)
        self.end_headers()
        if send and body:
            try:self.wfile.write(body)
            except (BrokenPipeError,ConnectionResetError):pass
    def serve(self,send):
        try:path=unquote(urlsplit(self.path).path,errors='strict')
        except (ValueError,UnicodeError):return self.reply(400,b'Invalid path.','text/plain',send)
        if '\x00' in path or '\\' in path:return self.reply(404,b'Not found.','text/plain',send)
        if path=='/favicon.ico':return self.reply(204,b'','image/x-icon',send)
        relative=path.lstrip('/')
        if any(p in ('.','..') or p.startswith('.') for p in relative.split('/') if p):return self.reply(404,b'Not found.','text/plain',send)
        target=(ROOT/relative).resolve()
        try:target.relative_to(ROOT)
        except ValueError:return self.reply(404,b'Not found.','text/plain',send)
        if target.is_dir():
            if not path.endswith('/'):return self.reply(308,b'','text/plain',send,{'Location':path+'/'})
            target=target/'index.html'
        if not target.is_file():return self.reply(404,b'Not found.','text/plain',send)
        size=target.stat().st_size;start=0;end=size-1;status=200
        requested=self.headers.get('Range')
        if requested:
            match=re.fullmatch(r'bytes=(\d*)-(\d*)',requested)
            valid=bool(match and size and (match[1] or match[2]))
            if valid:
                if match[1]:start=int(match[1]);end=min(end,int(match[2])) if match[2] else end
                else:
                    length=int(match[2]);valid=length>0;start=max(0,size-length)
                valid=valid and 0<=start<=end<size
            if not valid:return self.reply(416,b'','text/plain',send,{'Content-Range':'bytes */'+str(size)})
            status=206
        mime=MIME.get(target.suffix.lower(),mimetypes.guess_type(str(target))[0] or 'application/octet-stream')
        self.send_response(status);self.send_header('Content-Type',mime);self.send_header('Content-Length',str(max(0,end-start+1)))
        self.send_header('Accept-Ranges','bytes');self.send_header('Cache-Control','no-store');self.send_header('X-Content-Type-Options','nosniff');pass
        if status==206:self.send_header('Content-Range','bytes %d-%d/%d'%(start,end,size))
        self.end_headers()
        if send:
            try:
                with target.open('rb') as stream:
                    stream.seek(start);remaining=end-start+1
                    while remaining>0:
                        block=stream.read(min(65536,remaining))
                        if not block:break
                        self.wfile.write(block);remaining-=len(block)
            except (BrokenPipeError,ConnectionResetError):pass

def main():
    parser=argparse.ArgumentParser(description='Preview ORBIT on this computer without publishing it.')
    parser.add_argument('--port',type=int,default=8765)
    parser.add_argument('--no-open',action='store_true')
    args=parser.parse_args()
    if not 1<=args.port<=65535:parser.error('Use a port from 1 to 65535.')
    if not (ROOT/'index.html').is_file() or not (ROOT/'hospitality/index.html').is_file():
        print('Extract the complete ZIP first, then run START_ORBIT_PREVIEW.cmd from its extracted folder.');return 1
    try:server=ThreadingHTTPServer(('127.0.0.1',args.port),PreviewHandler)
    except OSError as exc:
        print('Cannot start the local preview:',exc)
        print('If an earlier ORBIT preview window is open, use it or close it before starting again.')
        print('For a different port: python preview.py --port 8766');return 1
    url='http://127.0.0.1:%d/'%args.port
    print('\nORBIT 12 - local website and demo preview',flush=True)
    print('Website: '+url,flush=True);print('Hotels:  '+url+'hospitality/',flush=True)
    print('Hotel owner: '+url+'owner/',flush=True);print('Hotel employee: '+url+'team/',flush=True)
    print('Park owner: '+url+'aquaverse/management.html',flush=True);print('Park employee: '+url+'aquaverse/team.html',flush=True)
    print('All demos: '+url+'demos/',flush=True)
    print('Keep this window open. Press Ctrl+C to stop. No hosting update is used.\n',flush=True)
    if not args.no_open:threading.Timer(.3,lambda:webbrowser.open(url)).start()
    try:server.serve_forever()
    except KeyboardInterrupt:print('\nPreview stopped.')
    finally:server.server_close()
    return 0
if __name__=='__main__':sys.exit(main())
