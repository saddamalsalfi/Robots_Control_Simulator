"""Loopback-only optional Gemini intent parser. Start with python dc-gemini.py."""
import argparse
import getpass
import json
import os
from pathlib import Path
import re
import threading
import time
import tempfile
from urllib.parse import urlencode
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.request import Request, build_opener, HTTPRedirectHandler
from urllib.error import HTTPError, URLError

ROOT = Path(__file__).resolve().parent
# The DC-only launcher serves just the pages and assets used by the two labs.
DC_ASSETS = {
    "html/datacenter.html", "html/dc-campus.html", "vendor/three.min.js",
    "css/dc.css", "css/dc-campus.css", "css/project-keys.css",
    "css/mission-payload.css", "css/teleop.css",
    "js/project-keys.js", "js/robot-acoustics.js", "js/mission-payload-ui.js",
    "js/dc-missions.js", "js/dc-core.js", "js/teleop.js", "js/dc-drive.js",
    "js/dc-scene.js", "js/dc-workbench.js", "js/dc-ui.js", "js/dc-facility.js",
    "js/dc-campus-view.js", "js/dc-patrol.js", "js/dc-report.js", "js/dc-campus-ui.js", "js/rcs-storage.js",
}
MIME = {".js": "text/javascript", ".css": "text/css", ".html": "text/html"}

INTENTS = {"batch": ["all", "largest"], "history": ["visits", "count"],
           "asset": ["asset"], "thermal": ["thermal"]}
MODEL = "gemini-3.8-flash"


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def parse_plan(scenario, instruction, key, model, send=None):
    intents = INTENTS[scenario]
    rules = ("Translate the operator's inspection request into exactly one supported intent. "
             "For unrelated, ambiguous, unsafe, multi-intent or unrepresentable instructions return unsupported. "
             "Do not invent IDs. all = survey all rooms; largest = room with most servers; "
             "visits = least previously inspected room; count = room with fewest servers; "
             "asset = inspect exactly one explicitly named model A1 through F12; "
             "thermal = survey and repeat observed hot surfaces. asset field must be empty except for asset intent. "
             "Never issue motion commands or add steps.")
    payload = {"systemInstruction": {"parts": [{"text": rules}]},
               "contents": [{"role": "user", "parts": [{"text": json.dumps(
                   {"scenario": scenario, "allowed": intents, "instruction": instruction}, ensure_ascii=False)}]}],
               "generationConfig": {"temperature": 0, "responseMimeType": "application/json",
                 "responseJsonSchema": {"type": "object", "properties": {
                     "intent": {"type": "string", "enum": intents + ["unsupported"]},
                     "asset": {"type": "string"}}, "required": ["intent", "asset"]}}}
    req = Request("https://generativelanguage.googleapis.com/v1beta/models/"+model+":generateContent",
                  data=json.dumps(payload).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": key})
    if send is None:
        with build_opener(NoRedirect()).open(req, timeout=20) as res:
            raw = res.read(65537)
        if len(raw) > 65536:
            raise ValueError("invalidPlan")
        answer = json.loads(raw)
    else:
        answer = send(req)
    items = answer.get("candidates", [])
    if not items or items[0].get("finishReason") != "STOP":
        raise ValueError("invalidPlan")
    txt = "".join(p.get("text", "") for p in items[0]["content"]["parts"] if not p.get("thought"))
    plan = json.loads(txt)
    if not isinstance(plan, dict) or set(plan) != {"intent", "asset"} or plan["intent"] not in intents:
        raise ValueError("invalidPlan")
    if not isinstance(plan["asset"], str) or (not re.fullmatch(r"[A-F](?:1[0-2]|[1-9])", plan["asset"])
                                               if plan["intent"] == "asset" else plan["asset"] != ""):
        raise ValueError("invalidPlan")
    return plan


def config_file():
    # Existing installs may still set the earlier settings directory.
    folder = os.getenv("RCS_SETTINGS_DIR") or os.getenv("MARSAD_SETTINGS_DIR")
    return Path(folder or ROOT) / ".env"


FIELDS = {"GEMINI_API_KEY", "GEMINI_MODEL", "GOOGLE_MAPS_API_KEY"}
ASSIGN = re.compile(r"^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$")


def read_settings(path):
    if path.is_symlink():
        raise ValueError("Unexpected settings path")
    values = {}
    if path.exists():
        for line in path.read_text(encoding="utf-8-sig").splitlines():
            m = ASSIGN.match(line)
            if m and m[1] in FIELDS:
                values[m[1]] = m[2].split(" #", 1)[0].strip().strip("\\\"'")
    return values


def valid_model(value):
    return isinstance(value, str) and re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}", value) is not None


def patch_settings(path, changes, activating=False):
    if any(k not in FIELDS or not isinstance(v,str) or
           (k != "GEMINI_MODEL" and not re.fullmatch(r"[a-zA-Z0-9_-]{1,512}",v)) or
           (k == "GEMINI_MODEL" and v and not valid_model(v)) for k,v in changes.items()):
        raise ValueError("Invalid settings format")
    path.parent.mkdir(parents=True,exist_ok=True)
    # Serialize read/modify/replace even when the two legacy launchers are running.
    import contextlib
    with contextlib.ExitStack() as stack:
        lk=stack.enter_context(open(path.parent/".rcs-settings.lock","a+b"))
        if os.name=="nt":
            import msvcrt
            if lk.tell()==0: lk.write(b"0");lk.flush()
            lk.seek(0);msvcrt.locking(lk.fileno(),msvcrt.LK_LOCK,1)
        else:
            import fcntl
            fcntl.flock(lk.fileno(),fcntl.LOCK_EX)
        old=read_settings(path)
        if activating and old.get("GEMINI_API_KEY",changes["GEMINI_API_KEY"])!=changes["GEMINI_API_KEY"]:
            raise ValueError("Credentials changed")
        updates=dict(changes)
        if "GEMINI_API_KEY" in changes and changes["GEMINI_API_KEY"]!=old.get("GEMINI_API_KEY"):
            updates.setdefault("GEMINI_MODEL","")
        lines=path.read_text(encoding="utf-8-sig").splitlines() if path.exists() else []
        out=[line for line in lines if not ((m:=ASSIGN.match(line)) and m[1] in updates)]
        out.extend(k+"="+v for k,v in updates.items())
        fd,name=tempfile.mkstemp(prefix=".settings-",dir=path.parent)
        try:
            with os.fdopen(fd,"w",encoding="utf-8",newline="\n") as f:
                f.write("\n".join(out)+"\n");f.flush();os.fsync(f.fileno())
            os.replace(name,path)
        finally: Path(name).unlink(missing_ok=True)
        return {**old,**updates}


def store_settings(path,key,model):
    patch_settings(path,{"GEMINI_API_KEY":key,"GEMINI_MODEL":model},activating=bool(model))


def credentials(path, ask=False, replace=False):
    saved = read_settings(path)
    if path == ROOT/".env" and not saved.get("GEMINI_API_KEY"):
        base=os.getenv("LOCALAPPDATA" if os.name=="nt" else "XDG_CONFIG_HOME")
        legacy=(Path(base) if base else Path.home()/".config")/"Marsad"/"Gemini"/".env"
        previous=read_settings(legacy)
        if previous.get("GEMINI_API_KEY"):
            store_settings(path, previous["GEMINI_API_KEY"], previous.get("GEMINI_MODEL",""))
            saved=read_settings(path)
    key = saved.get("GEMINI_API_KEY", "")
    active = saved.get("GEMINI_MODEL", "") if key else ""
    if active and not valid_model(active):
        active = ""
    if replace or not key:
        entered = "" if replace else os.environ.get("GEMINI_API_KEY", "").strip()
        if (ask or replace) and not entered:
            entered = getpass.getpass("Gemini key (hidden; Enter to skip): ").strip()
        if entered:
            store_settings(path, entered, "")
            key, active = entered, ""
    return key, active


def list_models(key, fetch=None):
    def get_json(req):
        with build_opener(NoRedirect()).open(req, timeout=12) as response:
            raw = response.read(2097153)
        if len(raw) > 2097152:
            raise ValueError("Oversize response")
        return json.loads(raw)
    models, tokens, token = {}, set(), ""
    for _ in range(32):
        params = {"pageSize": 1000}
        if token:
            params["pageToken"] = token
        request = Request("https://generativelanguage.googleapis.com/v1beta/models?"+urlencode(params),
                          headers={"x-goog-api-key": key})
        data = (fetch or get_json)(request)
        for item in data.get("models", []):
            name = item.get("name", "")
            if not name.startswith("models/") or "generateContent" not in item.get("supportedGenerationMethods", []):
                continue
            mid = name[7:]
            if valid_model(mid):
                models[mid] = str(item.get("displayName") or mid)[:160]
        token = data.get("nextPageToken")
        if not token:
            return [{"id": k, "name": models[k]} for k in sorted(models)]
        if not isinstance(token, str) or token in tokens:
            raise ValueError("Invalid pagination")
        tokens.add(token)
    raise ValueError("Incomplete catalog")


class AssetServer(ThreadingHTTPServer):
    # Browsers request a burst of independent scripts and styles at startup.
    request_queue_size = 64


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass  # no prompts, keys or request paths in logs

    def reply(self, status, data, mime="application/json"):
        body = data if isinstance(data, bytes) else json.dumps(data).encode()
        self.send_response(status)
        self.send_header("Content-Type", mime + ("; charset=utf-8" if mime.startswith("text/") else ""))
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(body)

    def local_host(self):
        return self.headers.get("Host") in {f"127.0.0.1:{self.server.server_port}", f"localhost:{self.server.server_port}"}

    def serve_asset(self, name, *, dc_only):
        # Retain legacy flat URLs alongside the paths used by file:// pages.
        if name != "vendor/three.min.js":
            match = re.fullmatch(r"(?:(html|js|css)/)?([A-Za-z0-9][A-Za-z0-9_-]*\.(html|js|css))", name)
            if not match:
                return self.reply(404, {"error": "notFound"})
            folder, filename, extension = match.groups()
            if folder and folder != extension:
                return self.reply(404, {"error": "notFound"})
            name = extension + "/" + filename
        if dc_only and name not in DC_ASSETS:
            return self.reply(404, {"error": "notFound"})
        file = ROOT / name
        if not file.is_file() or file.resolve() != file:
            return self.reply(404, {"error": "notFound"})
        return self.reply(200, file.read_bytes(), MIME[file.suffix])

    def do_GET(self):
        if not self.local_host():
            return self.reply(403, {"error": "origin"})
        k = self.path.split("?", 1)[0].lstrip("/") or "datacenter.html"
        if k == "api/project/status":
            try: saved=read_settings(self.server.settings_path)
            except (OSError,ValueError):return self.reply(500,{"error":"settings"})
            return self.reply(200,{"service":"robots-control-simulator","maps":bool(saved.get("GOOGLE_MAPS_API_KEY")),"gemini":bool(saved.get("GEMINI_API_KEY"))})
        if k == "api/dc/status":
            return self.reply(200, {"ready": bool(self.server.key), "model": self.server.model})
        if k in ("index.html", "html/index.html"):
            return self.reply(200, b'<!doctype html><meta charset=utf-8><title>Robots Control Simulator</title><h1>DC planner service</h1><p>This local service only hosts the data-center lab. Open html/index.html from the extracted folder for the whole station.</p><a href="datacenter.html">Return to the data-center lab</a>', "text/html")
        return self.serve_asset(k, dc_only=True)

    def do_POST(self):
        if not self.local_host() or self.headers.get("Origin") != "http://"+self.headers["Host"]:
            return self.reply(403, {"error": "origin"})
        route = self.path
        if route in ("/api/project/save","/api/project/maps"):
            if self.headers.get("Content-Type","").split(";")[0]!="application/json":return self.reply(415,{"error":"type"})
            try:
                size=int(self.headers.get("Content-Length","0"))
                if not 1<=size<=2048:return self.reply(413,{"error":"size"})
                d=json.loads(self.rfile.read(size))
                if not isinstance(d,dict):raise ValueError()
                srv=self.server
                if route.endswith("/maps"):
                    if d:raise ValueError()
                    return self.reply(200,{"key":read_settings(srv.settings_path).get("GOOGLE_MAPS_API_KEY","")})
                if not d or not set(d)<={"maps","gemini"}:raise ValueError()
                with srv.gate:
                    saved=patch_settings(srv.settings_path,{("GOOGLE_MAPS_API_KEY" if k=="maps" else "GEMINI_API_KEY"):v for k,v in d.items()})
                    if srv.key!=saved.get("GEMINI_API_KEY",""):srv.catalog.clear();srv.tested.clear()
                    srv.key=saved.get("GEMINI_API_KEY","");srv.model=saved.get("GEMINI_MODEL","")
                return self.reply(200,{"saved":True})
            except (ValueError,TypeError):return self.reply(400,{"error":"badInput"})
            except OSError:return self.reply(500,{"error":"saveFailed"})
        if route not in ("/api/dc/plan", "/api/dc/models", "/api/dc/test-model", "/api/dc/use-model"):
            return self.reply(404, {"error": "notFound"})
        srv = self.server
        if not srv.key:
            return self.reply(503, {"error": "missingKey"})
        if self.headers.get("Content-Type", "").split(";")[0] != "application/json":
            return self.reply(415, {"error": "type"})
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 1 <= size <= 4096:
                return self.reply(413, {"error": "size"})
            d = json.loads(self.rfile.read(size))
            if not isinstance(d, dict):
                raise ValueError()
            if route.endswith("/plan"):
                if (set(d) not in ({"scenario", "instruction"}, {"scenario", "instruction", "model"})
                        or d["scenario"] not in INTENTS or not isinstance(d["instruction"], str)
                        or not 1 <= len(d["instruction"].strip()) <= 500):
                    raise ValueError()
            elif route.endswith("/models"):
                if d:
                    raise ValueError()
            elif set(d) != {"model"} or not valid_model(d["model"]):
                raise ValueError()
        except (ValueError, TypeError, KeyError):
            return self.reply(400, {"error": "badInput"})
        if not srv.gate.acquire(blocking=False):
            return self.reply(429, {"error": "busy"})
        try:
            if route.endswith("/models"):
                rows = list_models(srv.key)
                srv.catalog = {item["id"] for item in rows}
                srv.tested = {}
                return self.reply(200, {"models": rows, "active": srv.model})
            if not route.endswith("/plan"):
                model = d["model"]
                if model not in srv.catalog:
                    return self.reply(400, {"error": "notListed"})
                if route.endswith("/test-model"):
                    srv.tested.pop(model, None)
                    started = time.monotonic()
                    result = parse_plan("asset", "Verify server B8", srv.key, model)
                    if result != {"intent":"asset", "asset":"B8"}:
                        return self.reply(422, {"error": "invalidPlan"})
                    srv.tested[model] = time.monotonic()
                    return self.reply(200, {"tested": model, "ms": round((time.monotonic()-started)*1000)})
                if time.monotonic()-srv.tested.get(model, -1e12) > 600:
                    return self.reply(409, {"error": "testFirst"})
                try:
                    store_settings(srv.settings_path, srv.key, model)
                except (OSError, ValueError):
                    return self.reply(500, {"error": "saveFailed"})
                srv.model = model
                return self.reply(200, {"active": model})
            if not srv.model or ("model" in d and d["model"] != srv.model):
                return self.reply(409, {"error": "activeChanged"})
            if time.monotonic() < srv.next_call:
                return self.reply(429, {"error": "busy"})
            srv.next_call = time.monotonic()+2
            plan = parse_plan(d["scenario"], d["instruction"], srv.key, srv.model)
            return self.reply(200, {"plan": plan, "model": srv.model})
        except HTTPError as ex:
            status = ex.code
            ex.close()
            return self.reply(502, {"error": {400: "providerConfig", 401: "providerKey", 403: "providerKey",
                                               404: "modelUnavailable", 429: "quota"}.get(status,"providerOffline")})
        except (TimeoutError, URLError, OSError):
            return self.reply(502, {"error": "providerOffline"})
        except (ValueError, KeyError, TypeError, IndexError, AttributeError):
            return self.reply(422, {"error": "invalidPlan"})
        finally:
            srv.gate.release()



def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--port", type=int, default=8770)
    cli.add_argument("--no-browser", action="store_true")
    cli.add_argument("--ask-key", action="store_true", help="Save the key privately at first launch; reuse it on subsequent launches.")
    cli.add_argument("--replace-key", action="store_true", help="Replace the saved key and clear the active model.")
    args = cli.parse_args()
    path = config_file()
    try:
        key, model = credentials(path, args.ask_key, args.replace_key)
    except (ValueError, OSError):
        cli.exit(1, "Could not load or save Gemini settings. Check the project .env location.\n")
    with AssetServer(("127.0.0.1", args.port), Handler) as srv:
        srv.key, srv.model, srv.gate, srv.next_call = key.strip(), model, threading.Lock(), 0
        srv.catalog, srv.tested, srv.settings_path = set(), {}, path
        url = f"http://127.0.0.1:{srv.server_port}/datacenter.html"
        print("Robots Control Simulator | "+url+" | Gemini: "+("configured" if srv.key else "offline"), flush=True)
        if not args.no_browser:
            webbrowser.open(url)
        try:
            srv.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
