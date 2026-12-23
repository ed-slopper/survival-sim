# name:(prompt, clap words, seconds, takes, mode, max length s, how many files, loudness dB relative, instant)
T=', close up foley, dry clean recording'
F={
'shake':('Shaking a small leafy bush by hand, short leaf rustles repeated with pauses'+T,'leaves rustling when a bush is shaken',6,4,'multi',.55,4,-3,1),
'pick':('Plucking a berry from a stem, soft small snap and pop, repeated with pauses'+T,'a soft small pop or snap',5,4,'multi',.25,4,-5,1),
'plant':('Pressing a seed into soft soil with a finger, soft earthy pat, repeated with pauses'+T,'patting soft soil',5,4,'multi',.4,3,-3,1),
'dig':('A shovel digs into dry earth, single thrusts repeated with pauses'+T,'digging with a shovel in dirt',6,4,'multi',.6,4,0,1),
'crumble':('Dry clay and small stones crumble and fall apart'+T,'rocks and dirt crumbling',3,4,'one',1.1,3,-1,1),
'pour':('Water pouring gently from a watering can onto soil'+T,'water pouring',4,4,'one',1.2,3,-3,1),
'fill':('Filling a metal watering can with water from a stream, gulping water'+T,'filling a container with water',4,4,'one',1.3,2,-3,1),
'snip':('Garden pruning shears snip a twig, repeated with pauses'+T,'scissors or garden shears cutting',5,4,'multi',.3,4,-3,1),
'place':('Placing a wooden block down on earth, soft wooden thump, repeated with pauses'+T,'putting down a wooden object with a soft thud',5,4,'multi',.35,3,-2,1),
'swing':('Swinging a wooden stick quickly through the air, short whoosh, repeated with pauses'+T,'a quick whoosh of a stick through the air',5,4,'multi',.35,4,-5,1),
'hit':('A wooden club hits a sack, dull heavy thud, repeated with pauses'+T,'a dull heavy thud, hitting something',5,4,'multi',.4,4,0,1),
'squish':('Wet squishy mud splat, repeated with pauses'+T,'a wet squishy splat',5,4,'multi',.45,3,-2,1),
'spit':('A small creature spits, short wet pop, repeated with pauses'+T,'spitting',5,4,'multi',.3,3,-5,1),
'hurt':('A person grunts softly from pain, short oof, repeated with pauses'+T,'a person grunting in pain',5,4,'multi',.45,3,-3,1),
'step0':('Footsteps on dry dusty dirt, slow single steps'+T,'footsteps on dirt',7,3,'multi',.22,6,-12,1),
'step1':('Footsteps in long soft grass, slow single steps'+T,'footsteps walking in grass',7,3,'multi',.26,6,-12,1),
'door':('A simple wooden door opens with a latch click and closes'+T,'a wooden door opening or closing',3,5,'one',1.2,2,-2,1),
'creak':('Old wood creaks slowly under weight'+T,'wood creaking',4,5,'one',1.5,3,-5,1),
'capsule':('Futuristic capsule opens, long pneumatic hiss of air, heavy lid unlocks and slides, low electric hum fades','a pneumatic hiss of air and a sci-fi door opening',6,5,'one',4.5,1,0,1),
'cry':('A person cries quietly, soft sobbing and sniffing','a person crying softly',5,5,'one',2.4,2,-6,1),
'laugh':('A person laughs warmly, short friendly chuckle','a person laughing',4,6,'one',1.6,3,-5,1),
'baby':('A happy baby coos and babbles','a happy baby cooing',4,5,'one',1.9,3,-5,1),
'kiss':('A single soft kiss, light lip smack, repeated with pauses'+T,'a kiss',4,5,'multi',.3,2,-8,1),
'bow':('A wooden bow releases an arrow, string twang and whoosh, repeated with pauses'+T,'a bow shooting an arrow',5,4,'multi',.5,3,-2,1),
'splash':('A small stone drops into water, plunk splash, repeated with pauses'+T,'something splashing into water',5,4,'splash',.9,3,-2,1),
'reel':('Fishing reel winding quickly, ratchet clicks'+T,'a fishing reel winding',4,4,'one',1.1,2,-6,1),
'bite':('A fish tugs at a fishing line, quick small water plops','small water plops, bubbling water',4,4,'one',.8,2,-3,1),
'cook':('Food sizzles in a hot pan over a fire'+T,'food sizzling in a pan',4,4,'one',2.2,2,-6,1),
'eat':('A person bites and chews a crunchy apple'+T,'someone eating a crunchy apple',5,4,'one',1.3,3,-5,1),
'fire':('A campfire lights with a soft whoosh and starts to crackle','a fire igniting and crackling',4,4,'one',2.4,2,-2,1),
'steps':('Footsteps walk down stone stairs in an echoing underground hall','footsteps on stone stairs with echo',5,4,'one',3.2,1,-5,1),
'stone':('A heavy stone slab slides and grinds across stone, then stops with a thud','a heavy stone slab grinding and sliding',5,5,'one',2.8,2,0,1),
'trap':('A hidden mechanical trap springs, sharp metal clack and stone clunk','a metal trap snapping shut',3,5,'one',.9,2,1,1),
'chop':('An axe chops into a tree trunk, repeated with pauses'+T,'chopping wood with an axe',6,4,'multi',.45,4,0,1),
'fall':('A tall tree cracks, falls and crashes to the ground with rustling leaves','a tree falling and crashing down',5,5,'one',3.6,2,2,0),
'wind':('A lonely gust of wind passes over open ground','a gust of wind',6,4,'one',4.5,2,-6,0),
'quarrel':('Two people argue loudly behind a wall, muffled voices, no clear words','people arguing',5,5,'one',2.6,2,-7,1),
'fruit':('A ripe fruit drops onto grass, soft thump with a small leaf rustle, repeated with pauses'+T,'a soft thump of a fruit falling on grass',5,4,'multi',.45,3,-3,1),
'roar':('A large animal roars, deep growling roar, in a cave','a monster or large animal roaring',4,6,'one',2.4,2,2,1),
}
AMB={
'dust':('Dry wind blowing over an empty desert plain, soft and steady, sand hiss, field recording','wind blowing in a desert'),
'green':('Peaceful garden in the morning, small birds singing, light breeze in leaves, field recording','birds singing in a garden'),
'night':('Quiet summer night, crickets and insects, soft breeze, field recording','crickets at night'),
'cave':('Inside a cave, slow water drips with echo, low quiet air tone, field recording','water dripping in a cave'),
'rain':('Gentle steady rain falling on leaves and soil, no thunder, field recording','rain falling'),
'house':('Inside a cozy wooden cabin, fireplace crackling steadily, quiet, field recording','fireplace crackling')}
if __name__=='__main__':
  import json,os;S='/tmp/claude-0/s/948338513693/scratchpad/SOUND';j=[]
  for k,(p,q,s,n,*_) in F.items():
    for i in range(n):j.append(dict(out=f'{S}/fx/{k}.{i}.wav',prompt=p,sec=s,seed=100+i*37+len(k),model='sm-sfx'))
  json.dump(j,open(S+'/t/jfx.json','w'));print(len(j))
  j=[dict(out=f'{S}/fx/amb_{k}.{i}.wav',prompt=p,sec=46,seed=50+i,model='sm-sfx') for k,(p,q) in AMB.items() for i in range(3)];json.dump(j,open(S+'/t/jamb.json','w'))
