"""Local integration fixture. Never read or write the developer's credentials."""
from pathlib import Path
import json, os, re, subprocess, sys, tempfile, unittest
from urllib.error import HTTPError
from urllib.request import Request, urlopen
ROOT=Path(__file__).resolve().parents[1]

class Settings(unittest.TestCase):
    def test_restart_and_shared_configuration(self):
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)/'.env'
            path.write_text('# preserved\nOTHER=value\n',encoding='utf8')
            def start():
                self.proc=subprocess.Popen([sys.executable,'-B','geo-serve.py','0','--survey','--no-browser'],cwd=ROOT,
                    env={**os.environ,'RCS_SETTINGS_DIR':tmp,'GEMINI_API_KEY':''},stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True)
                return re.search(r'http://127\.0\.0\.1:\d+',self.proc.stdout.readline())[0]
            def stop():
                self.proc.terminate();self.proc.wait(timeout=6);self.proc.stdout.close()
            base=start()
            try:
                def post(route,data,origin=None):
                    r=Request(base+'/api/project/'+route,data=json.dumps(data).encode(),headers={'Content-Type':'application/json','Origin':origin or base})
                    with urlopen(r,timeout=3) as resp:return json.load(resp)
                def get(route):
                    with urlopen(base+route,timeout=3) as resp:return resp.read()
                self.assertEqual(json.loads(get('/api/project/status'))['service'],'robots-control-simulator')
                self.assertEqual(json.loads(get('/api/dc/status'))['ready'],False)
                self.assertTrue(post('save',{'maps':'test-map','gemini':'test-gemini'})['saved'])
                self.assertTrue(json.loads(get('/api/dc/status'))['ready'])
                self.assertEqual(post('maps',{}),{'key':'test-map'})
                self.assertNotIn('test-gemini',get('/api/project/status').decode())
                self.assertIn('OTHER=value',path.read_text())
                with self.assertRaises(HTTPError) as ex:post('save',{'maps':'unused'},'http://example.invalid')
                self.assertEqual(ex.exception.code,403);ex.exception.close()
                for secret_path in ['/.env','/.rcs-settings.lock','/.git/config']:
                    with self.assertRaises(HTTPError) as ex:get(secret_path)
                    self.assertEqual(ex.exception.code,404);ex.exception.close()
                stop();base=start()
                self.assertEqual(post('maps',{})['key'],'test-map')
                self.assertTrue(json.loads(get('/api/dc/status'))['ready'])
                post('save',{'maps':'test-map-two'})
                self.assertIn('GEMINI_API_KEY=test-gemini',path.read_text())
                with self.assertRaises(HTTPError) as ex:post('save',{'gemini':'bad\nline'})
                self.assertEqual(ex.exception.code,400);ex.exception.close()
                self.assertIn('test-map-two',path.read_text())
            finally:stop()
if __name__=='__main__':unittest.main()
