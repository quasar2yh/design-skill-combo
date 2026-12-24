import sys, runpy
from playwright.sync_api._generated import BrowserType as SBT
from playwright.async_api._generated import BrowserType as ABT
_s=SBT.launch; _a=ABT.launch
def sl(self,*a,**k):
    k.setdefault('channel','chrome'); return _s(self,*a,**k)
async def al(self,*a,**k):
    k.setdefault('channel','chrome'); return await _a(self,*a,**k)
SBT.launch=sl; ABT.launch=al
script=sys.argv[1]; sys.argv=sys.argv[1:]
runpy.run_path(script, run_name='__main__')
