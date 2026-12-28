import os, glob

OLD = 'The Great Red Dragon from Maranatha: The End of Days, above the title of the mod'
NEW = 'Maranatha: The End of Days preview card, with the mod title and the line A psychological apocalypse drawn from the Book of Revelation'

changed = 0
for p in sorted(glob.glob('**/*.html', recursive=True)):
    if p.startswith('.github/'):
        continue
    s = open(p, encoding='utf-8').read()
    if OLD in s:
        s = s.replace(OLD, NEW)
        open(p, 'w', encoding='utf-8', newline='').write(s)
        changed += 1
        print('updated', p)
print('pages updated:', changed)
