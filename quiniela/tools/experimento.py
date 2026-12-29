"""Experimento de mejora del modelo (29-12-2026): 18 ligas, variables nuevas (goles
esperados por media móvil, tiros, córners, cuota de más de 2,5 goles) y gradient boosting.
Necesita scikit-learn y haber bajado antes los CSV de esas ligas a tools/.cache/fd."""
import os, sys, time, numpy as np, pandas as pd
from collections import defaultdict, deque
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
FD=os.path.join(os.path.dirname(os.path.abspath(__file__)),'.cache','fd')
TOP=['SP1','E0','D1','I1','F1','N1','P1','B1','T1','G1','SC0']; SEC=['SP2','E1','D2','I2','F2','SC1']; THIRD=['E2']
DIVS=TOP+SEC+THIRD; QDIV=['SP1','SP2','E0','E1','SC0']
SEASONS=[f"{y%100:02d}{(y+1)%100:02d}" for y in range(2005,2027)]
def base(d): return 1500 if d in TOP else 1380 if d in SEC else 1280
def num(x,c): return pd.to_numeric(x[c],errors='coerce') if c in x else pd.Series(np.nan,index=x.index)
def first(x,cs):
    o=pd.Series(np.nan,index=x.index)
    for c in cs:
        if c in x: o=o.fillna(pd.to_numeric(x[c],errors='coerce'))
    return o
def load():
    fr=[]
    for s in SEASONS:
        for d in DIVS:
            p=f'{FD}/{d}_{s}.csv'
            if not os.path.exists(p) or os.path.getsize(p)<500: continue
            try: x=pd.read_csv(p,encoding='latin-1',on_bad_lines='skip')
            except Exception as e: print('bad',p,e); continue
            x.columns=[c.replace('ï»¿','') for c in x.columns]
            x=x.dropna(subset=['HomeTeam','AwayTeam','FTR','Date'])
            o=pd.DataFrame({'div':d,'season':s,'home':x.HomeTeam.str.strip(),'away':x.AwayTeam.str.strip(),'gh':x.FTHG.astype(int),'ga':x.FTAG.astype(int),'res':x.FTR})
            o['date']=pd.to_datetime(x.Date,dayfirst=True,format='mixed')
            for a,b in (('HST','sth'),('AST','sta'),('HS','sh'),('AS','sa'),('HC','ch'),('AC','ca')): o[b]=num(x,a)
            for k in 'HDA': o['odd'+k]=first(x,[f'Avg{k}',f'BbAv{k}',f'B365{k}',f'PS{k}',f'BW{k}',f'IW{k}'])
            o['oo']=first(x,['Avg>2.5','BbAv>2.5','B365>2.5','P>2.5']); o['ou']=first(x,['Avg<2.5','BbAv<2.5','B365<2.5','P<2.5'])
            fr.append(o)
    df=pd.concat(fr,ignore_index=True).sort_values(['date','div','home']).reset_index(drop=True)
    inv=1/df[['oddH','oddD','oddA']]; t=inv.sum(axis=1,skipna=False)
    df['mH'],df['mD'],df['mA']=inv.oddH/t,inv.oddD/t,inv.oddA/t
    df['over']=(1/df.oo)/((1/df.oo)+(1/df.ou))
    return df
class T:
    __slots__=('elo','gf','ga','sf','sa','stf','sta','cf','ca','pts','hp','ap','last','n','sn','season')
    def __init__(s,elo):
        s.elo=elo; s.gf=1.3; s.ga=1.3; s.sf=s.sa=s.stf=s.sta=s.cf=s.ca=np.nan
        s.pts=deque(maxlen=5); s.hp=deque(maxlen=10); s.ap=deque(maxlen=10); s.last=None; s.n=0; s.sn=0; s.season=None
def ew(old,new,a):
    if np.isnan(new): return old
    return new if np.isnan(old) else old+a*(new-old)
def feats(df,K=20,HFA=60,A=0.08):
    teams={}; seen=set(); rows=[]
    m=lambda q,d: float(np.mean(q)) if q else d
    for r in df.itertuples(index=False):
        for t in (r.home,r.away):
            if t not in teams: teams[t]=T(base(r.div)-(60 if r.div in seen else 0))
            if teams[t].season!=r.season: teams[t].season=r.season; teams[t].sn=0
        h,a=teams[r.home],teams[r.away]
        e=(h.elo-a.elo)/100
        f={'elo':e,'abs_elo':abs(e),'forma5':m(h.pts,1.35)-m(a.pts,1.35),'casa_fuera10':m(h.hp,1.6)-m(a.ap,1.1),
           'xg_h':h.gf+a.ga,'xg_a':a.gf+h.ga,'tiros':(h.sf-h.sa)-(a.sf-a.sa),'tiros_p':(h.stf-h.sta)-(a.stf-a.sta),
           'corners':(h.cf-h.ca)-(a.cf-a.ca),'jug':min(h.sn,a.sn),'nuevo':float(h.n<20)-float(a.n<20),
           'descanso':float(min((r.date-h.last).days,10)-min((r.date-a.last).days,10)) if h.last is not None and a.last is not None else 0.0}
        if not np.isnan(r.mH): f['merc_1_2']=np.log(r.mH/r.mA); f['merc_x']=np.log(r.mD/(1-r.mD))
        rows.append(f)
        seen.add(r.div)
        ex=1/(1+10**(-(h.elo+HFA-a.elo)/400)); s=1.0 if r.gh>r.ga else .5 if r.gh==r.ga else 0.0
        gd=abs(r.gh-r.ga); mult=1 if gd<=1 else 1.5 if gd==2 else 1.75+(gd-3)/8
        d=K*mult*(s-ex); h.elo+=d; a.elo-=d
        h.gf=ew(h.gf,r.gh,A); h.ga=ew(h.ga,r.ga,A); a.gf=ew(a.gf,r.ga,A); a.ga=ew(a.ga,r.gh,A)
        h.sf=ew(h.sf,r.sh,A); h.sa=ew(h.sa,r.sa,A); a.sf=ew(a.sf,r.sa,A); a.sa=ew(a.sa,r.sh,A)
        h.stf=ew(h.stf,r.sth,A); h.sta=ew(h.sta,r.sta,A); a.stf=ew(a.stf,r.sta,A); a.sta=ew(a.sta,r.sth,A)
        h.cf=ew(h.cf,r.ch,A); h.ca=ew(h.ca,r.ca,A); a.cf=ew(a.cf,r.ca,A); a.ca=ew(a.ca,r.ch,A)
        ph=3 if r.gh>r.ga else 1 if r.gh==r.ga else 0; pa=3 if r.gh<r.ga else 1 if r.gh==r.ga else 0
        h.pts.append(ph); a.pts.append(pa); h.hp.append(ph); a.ap.append(pa); h.last=a.last=r.date; h.n+=1; a.n+=1; h.sn+=1; a.sn+=1
    return pd.concat([df,pd.DataFrame(rows)],axis=1)
if __name__=='__main__':
    t=time.time(); df=load(); print(len(df),df.groupby('div').size().to_dict())
    F=feats(df).reset_index(drop=True); print('feats',time.time()-t)
    F['tier']=F['div'].map(lambda d:0 if d in TOP else 1 if d in SEC else 2).astype(float)
    y=F.res.map({'H':0,'D':1,'A':2}).to_numpy()
    OWN_OLD=['elo','abs_elo','forma5','casa_fuera10','descanso']
    OWN=['elo','abs_elo','forma5','casa_fuera10','xg_h','xg_a','tiros','tiros_p','corners','jug','nuevo','descanso','tier']
    MK=['merc_1_2','merc_x','over']
    ok=(F.mH.notna()&(F.season>='0607')).to_numpy(); q=F['div'].isin(QDIV).to_numpy()
    def ll(P,yy): return -np.log(np.clip(P[np.arange(len(yy)),yy],1e-12,1)).mean()
    agg=defaultdict(lambda:[0,0.0,0.0])
    for s in SEASONS[-8:]:
        te=ok&q&(F.season==s).to_numpy()
        for scope,tr in (('5ligas',ok&q&(F.season<s).to_numpy()),('todas',ok&(F.season<s).to_numpy())):
            for nm,cols in (('propio_viejo',OWN_OLD),('propio',OWN),('mezcla',OWN+MK)):
                Xtr,Xte=F.loc[tr,cols].to_numpy(float),F.loc[te,cols].to_numpy(float)
                lr=make_pipeline(StandardScaler(),LogisticRegression(C=0.3,max_iter=400)).fit(np.nan_to_num(Xtr),y[tr]); Pl=lr.predict_proba(np.nan_to_num(Xte))
                res={'lr':Pl}
                if nm!='propio_viejo':
                    gb=HistGradientBoostingClassifier(max_depth=3,learning_rate=0.04,max_iter=250,l2_regularization=1.0,min_samples_leaf=200).fit(Xtr,y[tr]); Pg=gb.predict_proba(Xte)
                    res['gb']=Pg; res['media']=(Pl+Pg)/2
                for k,P in res.items():
                    a=agg[(scope,nm,k)]; a[0]+=te.sum(); a[1]+=(P.argmax(1)==y[te]).sum(); a[2]+=ll(P,y[te])*te.sum()
        Pm=F.loc[te,['mH','mD','mA']].to_numpy(); a=agg[('-','mercado','-')]; a[0]+=te.sum(); a[1]+=(Pm.argmax(1)==y[te]).sum(); a[2]+=ll(Pm,y[te])*te.sum()
        print(s,time.time()-t)
    for k,a in sorted(agg.items()): print(k,'acc %.4f ll %.4f n %d'%(a[1]/a[0],a[2]/a[0],a[0]))
