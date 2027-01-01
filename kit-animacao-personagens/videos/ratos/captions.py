import json, re, sys
src, out = sys.argv[1], sys.argv[2]
words = json.load(open(src))
for w in words: w['w'] = re.sub(r'Kah-kah-REH-koo', 'Cacareco', w['w'])
def t(s): h=int(s//3600); m=int(s%3600//60); return f"{h}:{m:02d}:{s%60:05.2f}"
groups=[]; cur=[]
for w in words:
    cur.append(w)
    if len(cur)>=3 or re.search(r'[.,:;!?]$', w['w']): groups.append(cur); cur=[]
if cur: groups.append(cur)
# merge a 1-word group into neighbour when short
hdr="""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: Cap,DejaVu Sans,86,&H00FFFFFF,&H00FFFFFF,&H00261724,&H00261724,1,0,0,0,100,100,0,0,1,10,5,2,60,60,560,1

[Events]
Format: Layer,Start,End,Style,Name,Text
"""
ev=[]
for gi,g in enumerate(groups):
    clean=lambda x: re.sub(r'[,.:;!?]+$','',x['w']).upper()
    for i,w in enumerate(g):
        s=w['s']; e=g[i+1]['s'] if i+1<len(g) else (groups[gi+1][0]['s'] if gi+1<len(groups) and groups[gi+1][0]['s']-w['e']<0.35 else w['e']+0.15)
        e=max(e,s+0.08)
        parts=[]
        for j,x in enumerate(g):
            parts.append(("{\\c&H0033CCFF&}" if j==i else "{\\c&H00FFFFFF&}")+clean(x))
        ev.append(f"Dialogue: 0,{t(s)},{t(e)},Cap,,{' '.join(parts)}")
open(out,'w').write(hdr+'\n'.join(ev)+'\n')
print(len(groups),'groups',len(ev),'events')
