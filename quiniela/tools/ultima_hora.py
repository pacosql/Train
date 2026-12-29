import os, glob, numpy as np, pandas as pd
FD=os.path.join(os.path.dirname(os.path.abspath(__file__)),'.cache','fd')
rows=[]
for p in glob.glob(FD+'/*.csv'):
    d,s=os.path.basename(p)[:-4].split('_')
    if s<'1920': continue
    try: x=pd.read_csv(p,encoding='latin-1',on_bad_lines='skip')
    except Exception: continue
    x.columns=[c.replace('ï»¿','') for c in x.columns]
    if 'AvgCH' not in x or 'AvgH' not in x: continue
    x=x.dropna(subset=['FTR','AvgH','AvgD','AvgA','AvgCH','AvgCD','AvgCA'])
    o=pd.DataFrame({'div':d,'season':s,'res':x.FTR.map({'H':0,'D':1,'A':2})})
    for pre,cols in (('e',['AvgH','AvgD','AvgA']),('c',['AvgCH','AvgCD','AvgCA'])):
        inv=1/x[cols].astype(float).to_numpy(); inv/=inv.sum(1,keepdims=True)
        for i,k in enumerate('HDA'): o[pre+k]=inv[:,i]
    rows.append(o)
D=pd.concat(rows,ignore_index=True).dropna(); y=D.res.astype(int).to_numpy(); n=len(D)
E=D[['eH','eD','eA']].to_numpy(); C=D[['cH','cD','cA']].to_numpy()
ll=lambda P,m=slice(None): -np.log(P[m][np.arange(len(y[m])),y[m]]).mean()
acc=lambda P,m=slice(None): (P[m].argmax(1)==y[m]).mean()
print('n',n,'ligas',D['div'].nunique())
print('antes: acc %.4f ll %.4f | cierre: acc %.4f ll %.4f'%(acc(E),ll(E),acc(C),ll(C)))
mv=np.abs(C-E).max(1)
print('movimiento medio (pts) %.2f, mediana %.2f'%(100*mv.mean(),100*np.median(mv)))
for lo,hi in ((0,.02),(.02,.04),(.04,.07),(.07,1)):
    m=(mv>=lo)&(mv<hi); print('mov %d-%d pts: %.1f%% de partidos | antes acc %.3f ll %.4f | cierre acc %.3f ll %.4f | cambia favorito %.1f%%'%(lo*100,hi*100,100*m.mean(),acc(E,m),ll(E,m),acc(C,m),ll(C,m),100*(E[m].argmax(1)!=C[m].argmax(1)).mean()))
for g,name in ((['E0'],'Premier'),(['I1'],'Serie A'),(['SP1'],'Primera'),(['SP2'],'Segunda')):
    m=D['div'].isin(g).to_numpy(); print(name,m.sum(),'antes %.4f/%.4f cierre %.4f/%.4f'%(acc(E,m),ll(E,m),acc(C,m),ll(C,m)))
d=ll(E)-ll(C); print('mejora ll por partido %.5f -> factor en prob de 14: %.3f'%(d,np.exp(14*d)))
# when the favourite flips
f=E.argmax(1)!=C.argmax(1); print('favorito cambia en %.1f%%; ahí acierta antes %.3f, cierre %.3f'%(100*f.mean(),acc(E,f),acc(C,f)))
# bootstrap CI for ll diff
rng=np.random.default_rng(1); li=-np.log(E[np.arange(n),y])+np.log(C[np.arange(n),y]); bs=[li[rng.integers(0,n,n)].mean() for _ in range(500)]
print('IC95 mejora ll: %.5f .. %.5f'%(np.percentile(bs,2.5),np.percentile(bs,97.5)))
