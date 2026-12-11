from browser_runtime import chromium_executable
from playwright.sync_api import sync_playwright
from pathlib import Path
import re
p=Path(__file__).resolve().parent; html=(p/'index.html').read_text(); html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (p/m[1]).read_text()+'</script>',html); html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+(p/'style.css').read_text()+'</style>')
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=chromium_executable(),args=['--no-sandbox']); page=b.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html); print('initial',page.locator('h1').all_text_contents(),errors)
 for width in [1440,768,390]:
  page.set_viewport_size({'width':width,'height':900})
  for role in ['family','staff']:
   page.locator('#role').select_option(role)
   for i in range(page.locator('#nav button').count()):
    page.locator('#nav button').nth(i).click(); print(width,role,i,page.locator('h1').all_text_contents(),page.evaluate('document.documentElement.scrollWidth <= innerWidth'),len(errors))
   page.locator('#nav button').first.click()
 page.locator('#nav button').last.click();page.locator('#role').select_option('family');print('role switch',errors,page.locator('h1').all_text_contents())
 b.close()
