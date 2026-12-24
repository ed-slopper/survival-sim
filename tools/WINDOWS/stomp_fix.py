# py stomp_fix.py <game folder>: hold an empty hand on a plant to stamp it out. Needs stomp.js beside this script
import sys,os,shutil
G=sys.argv[1];D=G+'/src/'
def edit(f,*rs):
    s=open(f,encoding='utf8',newline='').read()
    for a,b in rs:
        assert s.count(a)==1,(f,s.count(a),a[:80]);s=s.replace(a,b)
    open(f,'w',encoding='utf8',newline='').write(s)
if not os.path.exists(D+'stomp.js'):shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)),'stomp.js'),D+'stomp.js')
edit(G+'/index.html',("<script src=src/tapgo.js></script>","<script src=src/tapgo.js></script><script src=src/stomp.js></script>"))
edit(D+'main.js',("typeof Water!=='undefined'&&Water,","typeof Water!=='undefined'&&Water,typeof Stomp!=='undefined'&&Stomp,"),
 (":typeof Water!=='undefined'&&Water.pose()||",":typeof Stomp!=='undefined'&&Stomp.pose()||typeof Water!=='undefined'&&Water.pose()||"),
 ("*(typeof Water!=='undefined'?Water.pace():1)*G.speed","*(typeof Water!=='undefined'?Water.pace():1)*(typeof Stomp!=='undefined'?Stomp.pace():1)*G.speed"),
 ("/^(cup|flick)/","/^(cup|flick|stomp)/"))
edit(D+'figures.js',("'cup','flick'].includes(act)","'cup','flick','stomp'].includes(act)"),
 (" if(act==='low'){p.dy",""" // stamping, always from the side: 0 to 3 the knee comes up and trembles there, 4 down hard, 5 and 6 the foot turns on it, 7 done
 if(act==='stomp'){const n=(fr||0)|0,q=[[[5,-4,-.1],-.6,0,[3,11],[-4,10.4]],[[7,-9,-.2],-1.6,0,[-4,9.4],[6,8]],[[8,-14,-.35],-2.8,-.6,[-7,6],[7.4,3.4]],[[8,-15,-.45],-3.1,-.9,[-7.6,5],[7.8,2.4]],[[9.4,0,0],3.4,2.8,[-6.4,6],[-3,9]],[[10,0,.42],1.6,1.6,[-6.6,5.4],[7,6.4]],[[8.6,0,-.42],2.6,1.6,[6.6,6.2],[-6.4,6.4]],[[7,0,0],.6,.4,[2,11.4],[-1,11.4]]][n];if(side){p.fL=q[0];p.fR=[-2.6,0,0];p.lean=q[1];p.dy=q[2];p.aL=q[3];p.aR=q[4];p.hip=n===5?-1.4:n===6?1.2:n>1&&n<4?-1.6:0;if(n>3&&n<7)p.hy=1;hn.L=hn.R=n>1&&n<7?'fist':'rest'}}
 if(act==='low'){p.dy"""))
# a bed beside the spring is a bed, not the spring
edit(D+'start.js',("if(l.live[o.i])return null;let b=null,bd=9;","if(l.live[o.i]||l.plots.has(o.i))return null;let b=null,bd=9;"))
