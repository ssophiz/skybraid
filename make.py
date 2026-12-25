"""Build the self-contained offline copy; do not make network requests."""
from pathlib import Path
import re,base64,sys,hashlib
src=Path(__file__).resolve().parent
def build():
    page=(src/'index.html').read_text(encoding='utf8')
    css=(src/'style.css').read_text(encoding='utf8')
    for file in sorted((src/'fonts').glob('*.woff2')):
        link='fonts/'+file.name
        assert css.count(link)==1
        css=css.replace(link,'data:font/woff2;base64,'+base64.b64encode(file.read_bytes()).decode())
    page=page.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
    scripts=re.findall(r'<script src="([^"]+)"></script>',page)
    assert len(scripts)==6
    for file in scripts:
        source=(src/file).read_text(encoding='utf8')
        assert '</script' not in source.lower()
        page=page.replace('<script src="'+file+'"></script>','<script>\n'+source+'\n</script>')
    notices='\n\n'.join(f.name+'\n'+f.read_text(encoding='utf8') for f in sorted((src/'notices').glob('*.txt')))
    page=page.replace('</body>','<script id="licenses" type="text/plain">\n'+notices+'\n</script>\n</body>')
    assert 'src=' not in page and 'href=' not in page and 'fonts/' not in page
    return page.encode('utf8')
if __name__=='__main__':
    content=build()
    path=Path(sys.argv[1]) if len(sys.argv)>1 else src/'Skybraid.html'
    path.write_bytes(content)
    print(path,len(content),hashlib.sha256(content).hexdigest())
