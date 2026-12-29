"""Build the complete offline game and its portable source archive with Python 3."""
from pathlib import Path
import sys
import zipfile


ROOT = Path(__file__).resolve().parent
MODULES = ['ice.js','shore.js', 'terrain.js', 'climate.js', 'rainfall.js', 'sound.js', 'action.js', 'play.js']
SECTIONS = ['district', 'field', 'station', 'service', 'dining', 'plaza', 'lake']
SOURCES = ['campus.js', *[n+'.js' for n in SECTIONS], 'city.js','west.js', *MODULES, 'game.html', 'three.min.js',
           'THREE-LICENSE.txt', 'build.py', 'test.cjs','inspect.cjs','routes.cjs','views.cjs','controls.cjs', '说明.md']


def read(name):
    return (ROOT / name).read_text(encoding='utf-8-sig')


def embed(template, marker, source):
    if template.count(marker) != 1:
        raise ValueError('Expected one marker ' + marker)
    if '</script' in source.lower():
        raise ValueError('Unsafe inline script at ' + marker)
    return template.replace(marker, source)


def build(test=False):
    # The city uses the campus mesh builders before batching. Terrain needs shore geometry.
    campus = embed(read('campus.js'), '/*__CITY__*/', ';\n' + read('west.js') + '\n' + read('city.js') + '\n;')
    for section in SECTIONS:
        campus = embed(campus, '/*__'+section.upper()+'__*/', read(section+'.js'))
    code = ';\n'.join([campus, 'scene.add(cam)', *(read(n) for n in MODULES)])
    engine = '/*\n' + read('THREE-LICENSE.txt') + '\n*/\n' + read('three.min.js')
    page = embed(read('game.html'), '/*__ENGINE__*/', engine)
    page = embed(page, '/*__GAME__*/', code)
    directory = ROOT
    if not test and ROOT.name == 'roamField' and ROOT.parent.name == 'work':
        directory = ROOT.parents[1] / 'outputs' / '城建漫游通行版'
    directory.mkdir(exist_ok=True)
    out = directory / ('roam.html' if test else '城建漫游.html')
    out.write_text(page, encoding='utf-8')
    print(out, out.stat().st_size)
    if test:
        return
    with zipfile.ZipFile(out.with_name('城建漫游-开发包.zip'), 'w', zipfile.ZIP_DEFLATED) as bundle:
        for name in SOURCES:
            bundle.write(ROOT / name, '城建漫游/' + name)
        bundle.write(out, '城建漫游/' + out.name)


if __name__ == '__main__':
    build('--test' in sys.argv)

