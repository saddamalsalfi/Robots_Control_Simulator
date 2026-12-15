"""No live credentials or external requests; validates both provider boundary and local HTTP."""
import importlib.util
import json
from pathlib import Path
import threading
import unittest
from unittest.mock import patch
from urllib.request import Request, urlopen
from urllib.error import HTTPError

spec = importlib.util.spec_from_file_location("dc_gemini", Path(__file__).resolve().parents[1]/"dc-gemini.py")
g = importlib.util.module_from_spec(spec)
spec.loader.exec_module(g)


class TestPlanner(unittest.TestCase):
    def test_provider_contract(self):
        def reply(plan):
            def send(req):
                self.assertEqual(req.get_header("X-goog-api-key"), "TEST")
                self.assertNotIn("TEST", req.full_url)
                self.assertEqual(req.host, "generativelanguage.googleapis.com")
                body = json.loads(req.data)
                self.assertIn("systemInstruction", body)
                self.assertEqual(body["generationConfig"]["responseMimeType"], "application/json")
                return {"candidates":[{"finishReason":"STOP","content":{"parts":[{"text":json.dumps(plan)}]}}]}
            return send
        for intent,asset,valid in [("asset","B8",True),("asset","B13",False),("all","",False),("unsupported","",False)]:
            plan = {"intent":intent,"asset":asset}
            if valid:
                self.assertEqual(g.parse_plan("asset","Please check B8","TEST",g.MODEL,reply(plan)),plan)
            else:
                with self.assertRaises(ValueError):
                    g.parse_plan("asset","Please check B8","TEST",g.MODEL,reply(plan))

    def test_loopback(self):
        with g.ThreadingHTTPServer(("127.0.0.1",0),g.Handler) as srv:
            srv.key, srv.model, srv.gate, srv.next_call = "", g.MODEL, threading.Lock(), 0
            t=threading.Thread(target=srv.serve_forever,daemon=True);t.start()
            origin=f"http://127.0.0.1:{srv.server_port}"
            def post(site):
                data=json.dumps({"instruction":"thermal check","scenario":"thermal"}).encode()
                return urlopen(Request(origin+"/api/dc/plan",data=data,headers={"Origin":site,"Content-Type":"application/json"}),timeout=3)
            try:
                with urlopen(origin+"/api/dc/status") as r:self.assertFalse(json.load(r)["ready"])
                with self.assertRaises(HTTPError) as ex:post(origin)
                self.assertEqual(ex.exception.code,503);ex.exception.close()
                with self.assertRaises(HTTPError) as ex:post("https://other.invalid")
                self.assertEqual(ex.exception.code,403);ex.exception.close()
                srv.key="TEST";plan={"intent":"thermal","asset":""}
                with patch.object(g,"parse_plan",return_value=plan):
                    with post(origin) as r:self.assertEqual(json.load(r)["plan"],plan)
                    with self.assertRaises(HTTPError) as ex:post(origin)
                    self.assertEqual(ex.exception.code,429);ex.exception.close()
                with self.assertRaises(HTTPError) as ex:urlopen(origin+"/dc-gemini.py")
                self.assertEqual(ex.exception.code,404);ex.exception.close()
            finally:
                srv.shutdown();t.join()


if __name__=="__main__":
    unittest.main()
