#!/usr/bin/env python3
"""cozum-src/NN.txt dosyalarından bolumler/cozumNN.tex üretir.
Soru metinleri ana kitaptaki alıştırmalardan alınır; böylece iki kitap hep aynı kalır.
Biçim:  @G  giriş maddeleri      @A  sıradaki alıştırmanın çözümü      @S  sonuç kutusu"""
import re,sys,os
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.join(H,'../../araclar'))
from texparse import strip_comments, find_env_end, replace_cmd, read_group
def atif(s):
    s=re.sub(r'\\eqref\{([^}]*)\}',r'\\dneq{\1}',s); return re.sub(r'\\ref\{([^}]*)\}',r'\\dn{\1}',s)
for n in ([int(a) for a in sys.argv[1:]] or range(1,11)):
    src=os.path.join(H,'cozum-src/%02d.txt'%n)
    if not os.path.exists(src): continue
    t=strip_comments(open(os.path.join(H,'../kitap/bolumler/bolum%02d.tex'%n),encoding='utf-8').read())
    title=re.search(r'\\chapter\{([^}]*)\}',t).group(1)
    ex=[]
    for m in re.finditer(r'\\subsection\*\{([^}]*)\}|\\begin\{alistirma\}',t):
        if m.group(1): ex.append(('k',m.group(1))); continue
        b,e=find_env_end(t,'alistirma',m.end()); body=t[m.end():b]
        z,i=read_group(body,0); body=body[i:]
        body=replace_cmd(body,'cevap',1,lambda a:''); body=re.sub(r'\\label\{[^}]*\}','',body)
        ex.append(('a',z,atif(body.strip())))
    s=open(src,encoding='utf-8').read()
    parts=re.split(r'^@A[^\n]*\n',s,flags=re.M); g=parts[0].split('@G',1)[1].strip(); sol=parts[1:]
    na=sum(1 for x in ex if x[0]=='a')
    if na!=len(sol): print('!! Bölüm',n,'alıştırma',na,'çözüm',len(sol))
    out=['\\chapter{%s}\n'%title,'\\begin{kullanilan}\n\\begin{itemize}[leftmargin=1.2em,itemsep=1pt]\n%s\n\\end{itemize}\n\\end{kullanilan}\n'%atif(g)]
    k=0
    for x in ex:
        if x[0]=='k': out.append('\\kisim{%s}\n'%x[1]); continue
        if k>=len(sol): break
        c=sol[k]; k+=1
        a,_,r=c.partition('\n@S'); 
        if not r: print('!! sonuç yok',n,k)
        out.append('\\begin{soru}{%s}\n%s\n\\end{soru}\n\n\\cozum\n%s\n\n\\begin{sonuc}\n%s\n\\end{sonuc}\n'%(x[1],x[2],atif(a.strip()),atif(r.strip())))
    open(os.path.join(H,'bolumler/cozum%02d.tex'%n),'w',encoding='utf-8').write('\n'.join(out))
    print(n,na,'alıştırma')
