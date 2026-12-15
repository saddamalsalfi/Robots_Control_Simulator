"""Credential storage, discovery and model lifecycle, entirely inside temporary directories."""
import importlib.util
import json
import os
from pathlib import Path
import tempfile
import threading
import unittest
from unittest.mock import patch
from urllib.parse import parse_qs, urlsplit
from urllib.error import HTTPError
from urllib.request import Request, urlopen

spec = importlib.util.spec_from_file_location("rcs_helper", Path(__file__).resolve().parents[1]/"dc-gemini.py")
g = importlib.util.module_from_spec(spec)
spec.loader.exec_module(g)


class TestSettings(unittest.TestCase):
    def test_first_launch_restore_replace(self):
        with tempfile.TemporaryDirectory() as folder, patch.dict(os.environ, {"GEMINI_API_KEY": ""}):
            path = Path(folder)/"private"/".env"
            with patch.object(g.getpass,"getpass",return_value="dummy-first") as ask:
                self.assertEqual(g.credentials(path,True),("dummy-first",""))
                ask.assert_called_once()
            g.store_settings(path,"dummy-first","gemini-fixture")
            with patch.object(g.getpass,"getpass",side_effect=AssertionError("prompted twice")):
                self.assertEqual(g.credentials(path,True),("dummy-first","gemini-fixture"))
            with patch.object(g.getpass,"getpass",return_value="dummy-two"):
                self.assertEqual(g.credentials(path,replace=True),("dummy-two",""))
            self.assertNotIn("dummy-first",path.read_text())
            self.assertFalse(list(path.parent.glob(".settings-*")))
            with self.assertRaises(ValueError):g.store_settings(path,"a\nb","")
            if os.name!="nt":self.assertEqual(path.stat().st_mode & 0o777,0o600)

    def test_provider_pages(self):
        calls=[]
        def fetch(req):
            calls.append(req.full_url)
            self.assertEqual(req.get_header("X-goog-api-key"),"dummy")
            self.assertNotIn("dummy",req.full_url)
            if len(calls)==1:return {"models":[{"name":"models/embedding","supportedGenerationMethods":["embedContent"]}],"nextPageToken":"a+b="}
            self.assertEqual(parse_qs(urlsplit(req.full_url).query)["pageToken"],["a+b="])
            return {"models":[{"name":"models/gemini-fixture","displayName":"Fixture","supportedGenerationMethods":["generateContent"]}]}
        self.assertEqual(g.list_models("dummy",fetch),[{"id":"gemini-fixture","name":"Fixture"}])

    def test_model_selection_requires_success_and_persists(self):
        with tempfile.TemporaryDirectory() as folder, g.ThreadingHTTPServer(("127.0.0.1",0),g.Handler) as srv:
            srv.settings_path=Path(folder)/".env";srv.key="dummy";srv.model="";srv.gate=threading.Lock();srv.next_call=0;srv.catalog=set();srv.tested={}
            threading.Thread(target=srv.serve_forever,daemon=True).start()
            origin=f"http://127.0.0.1:{srv.server_port}"
            def post(route,data):
                req=Request(origin+"/api/dc/"+route,data=json.dumps(data).encode(),headers={"Origin":origin,"Content-Type":"application/json"})
                try:
                    with urlopen(req,timeout=3) as res:return res.status,json.load(res)
                except HTTPError as err:
                    with err:return err.code,json.load(err)
            try:
                options=[{"id":k,"name":k} for k in ["gemini-first","gemini-other"]]
                with patch.object(g,"list_models",return_value=options):self.assertEqual(post("models",{})[1]["models"],options)
                d={"model":"gemini-first"};second={"model":"gemini-other"}
                self.assertEqual(post("use-model",d)[0],409)
                self.assertEqual(post("test-model",{"model":"not-listed"})[0],400)
                with patch.object(g,"parse_plan",return_value={"intent":"asset","asset":"B8"}) as fake:
                    self.assertEqual(post("test-model",d)[1]["tested"],d["model"])
                    fake.assert_called_once_with("asset","Verify server B8","dummy","gemini-first")
                    self.assertEqual(srv.model,"")
                    self.assertEqual(post("use-model",d)[1]["active"],d["model"])
                    task={"scenario":"asset","instruction":"Verify server B8","model":d["model"]}
                    self.assertEqual(post("plan",task)[1]["model"],d["model"])
                    self.assertEqual(post("plan",{**task,"model":"gemini-other"})[0],409)
                with patch.object(g,"parse_plan",side_effect=ValueError("fixture failure")):
                    self.assertEqual(post("test-model",second)[0],422)
                self.assertEqual(post("use-model",second)[0],409)
                self.assertEqual(g.credentials(srv.settings_path),("dummy","gemini-first"))
                with urlopen(origin+"/api/dc/status") as resp:self.assertEqual(json.load(resp),{"ready":True,"model":"gemini-first"})
                with self.assertRaises(HTTPError) as ex:urlopen(origin+"/.env")
                self.assertEqual(ex.exception.code,404);ex.exception.close()
            finally:srv.shutdown()


if __name__=="__main__":
    unittest.main()
