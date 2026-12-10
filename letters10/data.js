// Letters10 — English spelling content, written by hand.
// Words whose spelling differs between British and American English are kept
// out of the right/wrong pools (they live in UKUS and BOTH), so every
// question has one answer on both sides of the Atlantic.

export const AREAS = {
  hom: "Words that sound the same",
  apo: "Apostrophes",
  dbl: "Double letters",
  ie: "ie or ei",
  sil: "Silent letters",
  end: "Word endings",
  suf: "Adding an ending",
  plu: "Plurals",
  one: "One word or two",
  cap: "Capital letters",
  pun: "Punctuation",
  trk: "Tricky words",
};

// id: [area, name, rule, tip, examples, watch out]
export const RULES = {
  "hom.their": ["hom", "their, there, they're", "Their shows that something belongs to them. There points to a place or introduces a sentence. They're is short for they are.", "If you can say “they are”, write they're. If you can swap in “here”, write there. Otherwise it is their.", ["their coats", "over there", "they're late"], ""],
  "hom.your": ["hom", "your, you're", "Your shows that something belongs to you. You're is short for you are.", "Say “you are” in its place. If the sentence still works, write you're.", ["your phone", "you're right"], ""],
  "hom.its": ["hom", "its, it's", "It's is always short for it is or it has. Its, with no apostrophe, shows that something belongs to it.", "Say “it is” in its place. If the sentence breaks, write its.", ["it's raining", "the dog wagged its tail"], "His, hers and its never take an apostrophe."],
  "hom.to": ["hom", "to, too, two", "To goes before a verb or shows direction. Too means also or more than enough. Two is the number.", "Too has one o too many: it means “also” or “too much”.", ["going to school", "too hot", "me too", "two tickets"], ""],
  "hom.whose": ["hom", "whose, who's", "Who's is short for who is or who has. Whose asks or tells who something belongs to.", "Say “who is” in its place. If the sentence breaks, write whose.", ["who's coming?", "whose bag is this?"], ""],
  "hom.then": ["hom", "then, than", "Then is about time or what comes next. Than is used to compare.", "Then goes with when (both have an e). Than goes with compare (both have an a).", ["first this, then that", "taller than me"], ""],
  "hom.affect": ["hom", "affect, effect", "Affect is usually a verb: to change something. Effect is usually a noun: the result of a change.", "A for action (affect), E for end result (effect).", ["the weather affects my mood", "the effect was huge"], "“To effect a change” (to bring it about) is correct but rare."],
  "hom.lose": ["hom", "lose, loose", "Lose is a verb: to misplace something or not to win. Loose is the opposite of tight.", "Lose has lost an o.", ["don't lose your keys", "a loose tooth"], ""],
  "hom.accept": ["hom", "accept, except", "Accept means to receive or agree to. Except means leaving out.", "Except starts like exclude: both leave something out.", ["I accept your apology", "everyone except me"], ""],
  "hom.have": ["hom", "could have, not “could of”", "After could, should, would, might and must, write have (or the short form 've), never of.", "Could've sounds like “could of”, but it is short for could have.", ["I should have known", "you could've called", "it must have rained"], ""],
  "hom.were": ["hom", "were, where, we're, wear", "Were is the past of are. Where asks about a place. We're is short for we are. Wear is what you do with clothes.", "Where has here inside it: both are about place.", ["we were tired", "where is it?", "we're ready", "wear a coat"], ""],
  "hom.pairs": ["hom", "Other pairs that sound the same", "Many pairs sound alike but are spelled differently because they mean different things. The sentence tells you which one you need.", "Learn each pair with a short phrase: “a piece of pie”, “hear with your ear”, “stationery has an e for envelope”.", ["a piece of cake / world peace", "hear a noise / come here", "brake the car / break a glass"], ""],
  "hom.verbs": ["hom", "advice or advise, breath or breathe", "In these pairs the noun and the verb are spelled differently: advice (noun) and advise (verb), breath (noun) and breathe (verb), choose (now) and chose (past), lead (now) and led (past).", "Ice is a noun, so advice is the noun. Breathe has an extra e because the verb is longer to say.", ["good advice", "I advise you to wait", "take a breath", "breathe in"], ""],
  "apo.poss": ["apo", "Apostrophe for one owner", "To show that something belongs to one person or thing, add an apostrophe and s.", "Write the owner first, then add 's: the dog + 's = the dog's bowl.", ["the dog's bowl", "Emma's phone", "the boss's office"], ""],
  "apo.plposs": ["apo", "Apostrophe for several owners", "When the owners are a plural ending in s, put the apostrophe after the s. If the plural does not end in s, add 's.", "Write the owners first, then add the apostrophe: the teachers + ' = the teachers' room.", ["the teachers' room", "my parents' car", "the children's toys", "women's football"], ""],
  "apo.noplural": ["apo", "No apostrophe in plain plurals", "A plural is not possession. Do not add an apostrophe just because a word ends in s.", "Ask “belonging to whom?” If nothing belongs to anyone, there is no apostrophe.", ["two coffees", "fresh apples", "the 1990s", "open Mondays"], ""],
  "apo.contr": ["apo", "Apostrophe in short forms", "In a short form, the apostrophe goes exactly where the letters are missing.", "Find the missing letter: do not becomes don't, so the apostrophe replaces the o.", ["don't", "can't", "I've", "wouldn't", "let's go"], "Won't is short for will not: it is irregular."],
  "dbl.words": ["dbl", "Words with double letters", "Some words have double letters that you cannot hear. They have to be learned one by one.", "Use a phrase: accommodate has room for two c's and two m's. Necessary has one collar and two sleeves (one c, two s's).", ["accommodate", "necessary", "embarrass", "recommend", "tomorrow"], ""],
  "dbl.single": ["dbl", "Words that look as if they need a double", "Some words are often given a double letter they do not have.", "Until has one l, although till has two. Always has one l, although all has two.", ["until", "always", "almost", "already", "welcome", "careful"], ""],
  "ie.rule": ["ie", "i before e, except after c", "When the sound is “ee”, write ie, except after c, where it is ei.", "The rule only works when the sound is “ee”: believe, but receive.", ["believe", "achieve", "piece", "receive", "ceiling", "deceive"], "It does not apply when the sound is not “ee”: friend, science, their."],
  "ie.exc": ["ie", "Words that break the ie rule", "A few common words have ei without a c before it, or ie after c. They must be learned.", "Weird is weird: it breaks the rule. So do seize, protein, caffeine, neither and leisure.", ["weird", "seize", "protein", "neither", "foreign", "height"], ""],
  "sil.kw": ["sil", "Silent k and w", "At the start of a word, k is silent before n and w is silent before r.", "They were once pronounced: a knight was a “k-nicht”. The letters stayed when the sound went.", ["knee", "knife", "know", "write", "wrong", "wrist"], ""],
  "sil.b": ["sil", "Silent b", "B is silent after m at the end of a word and before t in a few words.", "Think of related words where you can hear it: debt and debit, doubt and dubious.", ["climb", "thumb", "comb", "debt", "doubt", "subtle"], ""],
  "sil.other": ["sil", "Other silent letters", "Many common words keep a letter that is no longer pronounced: g in sign, t in listen, n in autumn, s in island, h in rhythm.", "Say the word the way it is spelled when you write it: Wed-nes-day, Feb-ru-ary.", ["sign", "listen", "autumn", "island", "Wednesday", "answer"], ""],
  "end.able": ["end", "-able or -ible", "-able is far more common and is usually added to a whole word. -ible usually follows a root that is not a word on its own.", "If you can see a whole word before the ending, it is usually -able: comfort, comfortable.", ["comfortable", "reasonable", "possible", "terrible", "visible"], "Exceptions include flexible, responsible, sensible and accessible."],
  "end.ance": ["end", "-ance or -ence, -ant or -ent", "There is no reliable rule you can hear: the vowel sounds the same. Related words help: if a relative has a clear a or e, keep it.", "Existence, like existential. Substance, like substantial.", ["appearance", "difference", "important", "independent", "relevant"], ""],
  "end.tion": ["end", "-tion, -sion, -ssion or -cian", "-tion is the most common. Use -sion after l, n or r, or when the sound is “zhun”. Use -ssion for words from -ss or -mit. Use -cian for people.", "A person with a job is -cian: musician, electrician, politician.", ["station", "decision", "discussion", "permission", "musician"], ""],
  "end.ous": ["end", "-ous, -ious and -eous", "The ending -ous makes adjectives. Humorous and glamorous have no u before the r. Keep the e after a soft g: courageous.", "Famous comes from fame: the e is dropped before -ous.", ["famous", "dangerous", "curious", "humorous", "courageous"], ""],
  "end.ful": ["end", "-ful and -fully", "The ending -ful has one l. When you add -ly, there are two: careful, carefully.", "Only the word full itself is full of l's.", ["careful", "beautiful", "grateful", "successfully", "hopefully"], ""],
  "end.ly": ["end", "Adding -ly", "Add -ly to the whole word and keep its final e. If the word ends in -ic, add -ally. If it ends in y, change y to i.", "Definite + ly. Complete + ly. Nothing is taken away.", ["definitely", "completely", "sincerely", "basically", "happily"], "Truly, duly and wholly drop the e. Publicly has no -ally."],
  "end.cede": ["end", "-cede, -ceed or -sede", "Only three words end in -ceed: succeed, proceed and exceed. Only one ends in -sede: supersede. The rest end in -cede.", "To succeed, proceed and exceed, you need double e.", ["succeed", "proceed", "exceed", "precede", "concede", "supersede"], "Procedure has one e, although proceed has two."],
  "end.er": ["end", "-er, -or or -ar", "The three endings sound the same. -er is the most common. -or is frequent in words from Latin, especially after t and ss. A few end in -ar.", "Grammar and calendar end in -ar. A doctor and an actor end in -or.", ["teacher", "doctor", "visitor", "calendar", "grammar", "similar"], ""],
  "end.ary": ["end", "-ary, -ery or -ory", "These endings sound alike in fast speech. Most adjectives take -ary. A few very common nouns take -ery or -ory.", "A cemetery has three e's. Stationery, the paper kind, has an e for envelope.", ["necessary", "library", "February", "cemetery", "category"], ""],
  "suf.drope": ["suf", "Drop the final e", "Drop the final e before an ending that starts with a vowel. Keep it before an ending that starts with a consonant.", "Make + ing = making. Hope + ful = hopeful.", ["making", "hoping", "famous", "excitement", "lovely"], "Keep the e after soft c or g before a or o: noticeable, courageous. Argument, truly and ninth drop it."],
  "suf.ytoi": ["suf", "Change y to i", "When a word ends in a consonant and y, change the y to i before an ending, unless the ending starts with i. When it ends in a vowel and y, keep the y.", "Try, tried, trying. Play, played, playing.", ["happiness", "tried", "easier", "carrying", "played"], "Said, paid and laid are irregular."],
  "suf.double": ["suf", "Double the last letter", "Double the final consonant before -ing, -ed, -er or -est when the word ends in one vowel and one consonant and the stress is on the last syllable.", "Begin is stressed at the end: beginning. Open is stressed at the start: opening.", ["stopped", "running", "beginning", "occurred", "opening", "visited"], ""],
  "plu.s": ["plu", "Plurals in -es", "Add -es, not just -s, after s, x, z, ch and sh.", "If you can hear an extra syllable, you need -es: box, box-es.", ["boxes", "churches", "wishes", "buses"], ""],
  "plu.y": ["plu", "Plurals of words in y", "After a consonant, change y to ies. After a vowel, just add s.", "Baby, babies. Monkey, monkeys.", ["babies", "cities", "stories", "monkeys", "days"], ""],
  "plu.f": ["plu", "Plurals of words in f", "Many words ending in f or fe change to ves. Some simply add s.", "Knife, knives. But roofs, chiefs and beliefs keep the f.", ["knives", "leaves", "shelves", "roofs", "chiefs"], ""],
  "plu.o": ["plu", "Plurals of words in o", "A few common words ending in o add -es. Most others, especially short forms and musical words, add only -s.", "Potatoes, tomatoes, heroes and echoes have toes.", ["potatoes", "tomatoes", "heroes", "photos", "pianos"], ""],
  "plu.irr": ["plu", "Irregular plurals", "Some plurals do not add s at all: they change a vowel, add -en or stay the same. Words from Greek and Latin may keep their old plural.", "One criterion, two criteria. One phenomenon, two phenomena.", ["children", "women", "teeth", "mice", "sheep", "criteria"], ""],
  "one.two": ["one", "Always two words", "Some very common expressions are always written as separate words, however fast we say them.", "A lot is two words, like a little.", ["a lot", "thank you", "as well", "in front", "each other", "in fact"], ""],
  "one.one": ["one", "Always one word", "Some words are often split by mistake. They are a single word.", "Cannot is one word. So are nevertheless, whereas and throughout.", ["cannot", "although", "instead", "tomorrow", "whereas", "another"], ""],
  "one.mean": ["one", "One word or two: the meaning changes", "Some pairs exist in both forms with different meanings: everyday (ordinary) and every day (each day), maybe (perhaps) and may be (might be).", "If you can put a word in the middle (“every single day”), write two words.", ["everyday clothes / every day", "maybe / it may be", "already / all ready"], ""],
  "cap.proper": ["cap", "Capital letters for names", "Use a capital for the names of people, places, days, months, languages, nationalities and the word I.", "Days and months always take a capital. So does English, even as a school subject.", ["Monday", "April", "French", "London", "I"], ""],
  "cap.not": ["cap", "No capital needed", "Seasons, school subjects that are not languages, and family words after my or your do not take a capital.", "My dad, but “Thanks, Dad”. A capital only when the word is used as a name.", ["spring", "history", "my dad", "the north of the country"], ""],
  "pun.comma": ["pun", "Commas that change the meaning", "Use a comma before or after the name of the person you are talking to, and after an opening phrase. A missing comma can change who does what.", "“Let's eat, Grandma” invites her to dinner. Without the comma, she is the dinner.", ["Let's eat, Grandma.", "After lunch, we left.", "Thanks, Tom."], ""],
  "pun.splice": ["pun", "Two sentences need more than a comma", "A comma cannot join two complete sentences. Use a full stop, a semicolon or a joining word such as and, but or so.", "If each half can stand alone, a comma alone is not enough.", ["I was tired, so I went home.", "I was tired; I went home.", "I was tired. I went home."], ""],
  "pun.end": ["pun", "Question marks and other end marks", "A direct question ends with a question mark. A reported question does not. One exclamation mark is enough.", "“Where is it?” is a question. “She asked where it was.” is a statement.", ["Where is it?", "She asked where it was.", "Watch out!"], ""],
  "trk.words": ["trk", "Words almost everyone gets wrong", "These words are among the most often misspelled in English. Each has one trap: learn where it is.", "There is “a rat” in separate. Definitely has “finite” inside it.", ["separate", "definitely", "rhythm", "calendar", "conscience"], ""],
  "trk.sound": ["trk", "Words we do not say the way we write them", "In fast speech we swallow letters and syllables that must still be written.", "Say it slowly, the way it is spelled: Feb-ru-ary, en-vi-ron-ment, prob-ab-ly.", ["February", "library", "environment", "probably", "different"], ""],
};

// rule: word=wrong/wrong ...  (!1 easy, !3 hard; default 2)
const W = `
dbl.words: accommodate=accomodate/acommodate!3 necessary=neccessary/necesary embarrass=embarass/embaras!3 recommend=reccomend/recomend tomorrow=tommorow/tomorow!1 address=adress!1 committee=commitee/comittee!3 occasion=occassion/ocasion possession=posession/possesion!3 success=sucess/succes successful=succesful/sucessful millennium=millenium!3 parallel=paralell/parralel!3 aggressive=agressive apparent=aparent/apparant disappoint=dissapoint/disapoint disappear=dissapear/disapear immediately=imediately/immediatly opposite=oposite exaggerate=exagerate!3 questionnaire=questionaire!3 misspell=mispell!3 professor=proffesor/proffessor tattoo=tatoo different=diferent!1 difficult=dificult!1 opportunity=oportunity appreciate=apreciate/appriciate communicate=comunicate excellent=excelent/exellent across=accross occur=ocur/occurr occurrence=occurence/occurance!3 assess=asess/asses annoy=anoy!1 approach=aproach attitude=atitude/attitide correct=corect!1 suggest=sugest support=suport!1 suppose=supose!1 sufficient=suficient/sufficent arrangement=arangement/arrangment collect=colect!1 college=colledge/colege connect=conect!1 essential=esential/essencial happen=hapen!1 illegal=ilegal immense=imense innocent=inocent/innocant intelligent=inteligent/intelligant irregular=iregular marriage=marrige/mariage mattress=matress!3 occupy=ocupy official=oficial passenger=pasenger/passanger pressure=presure really=realy!1 succeed=suceed/succede suddenly=suddenely/sudenly terrible=terible/terrable!1 village=vilage!1 accident=acident!1 according=acording account=acount!1 accurate=acurate/accurite announce=anounce appear=apear!1 arrive=arive!1 attack=atack!1 attempt=atempt attention=atention attract=atract balloon=baloon/ballon coffee=cofee/coffe!1 common=comon!1 challenge=chalenge!1 current=curent effort=efort!1 follow=folow!1 grammar=grammer/gramar happiness=hapiness lesson=leson!1 message=mesage!1 mirror=miror!1 narrow=narow offer=ofer!1 pattern=patern!1 possible=posible!1 puzzle=puzle!1 rabbit=rabit!1 summer=sumer!1 settle=setle bottle=botle!1 butter=buter!1 committed=commited/comitted assistant=asistant/assistent guarantee=garantee/guarentee!3 harass=harrass!3 recommendation=reccomendation/recomendation
dbl.single: until=untill always=allways!1 almost=allmost!1 already=allready although=allthough also=allso!1 welcome=wellcome!1 careful=carefull!1 fulfilment=fullfilment!3 helpful=helpfull!1 wonderful=wonderfull!1 imagine=immagine/imagin!1 banana=bananna!1 habit=habbit!1 limit=limmit!1 forty=fourty apartment=appartment!3 apology=appology/apollogy inoculate=innoculate!3 omit=ommit operate=opperate/operrate pastime=pasttime/passtime!3 preferable=preferrable!3 proper=propper!1 recover=reccover refer=reffer/referr tragedy=tradgedy/tragidy career=carreer/carrer during=durring!1 early=earlly!1 even=evven!1 holiday=holliday/holyday!1 open=oppen!1 very=verry!1 woman=wooman!1 disagree=dissagree!1 disappearance=dissapearance/disappearence!3 british=brittish!1 relevant=rellevant/relevent tomato=tomatto!1 develop=develope/devellop literature=litterature/literture
ie.rule: believe=beleive/belive receive=recieve/receeve achieve=acheive/achive ceiling=cieling/sealing piece=peice/peace niece=neice field=feild!1 chief=cheif thief=theif brief=breif relief=releif relieve=releive deceive=decieve receipt=reciept/receit!3 conceive=concieve!3 perceive=percieve!3 priest=preist shield=sheild shriek=shreik grief=greif retrieve=retreive!3 fierce=feirce pierce=peirce yield=yeild!3 siege=seige!3 diesel=deisel hygiene=hygeine/higiene!3 belief=beleif conceit=conciet!3 deceit=deciet!3
ie.exc: weird=wierd seize=sieze!3 protein=protien caffeine=caffiene/cafeine!3 neither=niether either=iether!1 leisure=liesure/leasure foreign=foriegn/foregn height=hieght/heigth friend=freind/frend!1 science=sceince/sience!1 their=thier!1 ancient=anceint/antient species=speceis/speces efficient=efficeint/eficient weight=wieght eight=ieght!1 neighbour=nieghbour vein=vien reign=riegn/rein counterfeit=counterfiet!3 forfeit=forfiet!3 sovereign=soveriegn/sovreign!3 view=veiw/vew!1 review=reveiw patient=paitent/pacient society=soceity conscience=concience/consience!3 glacier=glaceir!3 heir=hier!3 beige=biege
sil.kw: knee=nee!1 knife=nife!1 knock=nock!1 knowledge=knowlege/nowledge knight=knite knot=knott!1 kneel=kneal/neel knuckle=nuckle/knuckel wrong=rong!1 wrist=rist wreck=reck wrinkle=rinkle/wrinkel wrestle=wrestel/ressle answer=anser/answere!1 sword=sord/sward playwright=playwrite!3 acknowledge=acknowlege/aknowledge!3
sil.b: climb=clime/climbe!1 thumb=thum!1 comb=combe!1 lamb=lamm!1 crumb=crum bomb=bom!1 tomb=toomb/tombe numb=num plumber=plummer debt=dett/det doubt=dout/doubte subtle=suttle/subtel!3 limb=lim dumb=dum!1 womb=woom/wombe succumb=succum!3
sil.other: sign=sighn!1 design=desine/desighn foreigner=foriegner/forener campaign=campain/campagne!3 listen=lissen!1 castle=cassle/castel!1 whistle=wissle/whistel fasten=fassen often=offen!1 christmas=chrismas!1 mortgage=morgage!3 autumn=autum column=colum/collumn solemn=solem!3 condemn=condem!3 island=iland!1 aisle=isle/aile!3 debris=debree!3 rhythm=rythm/rhythym!3 rhyme=ryme/rhime ghost=gost!1 honest=onest!1 vehicle=vehical/veicle exhausted=exausted/exhaused exhibition=exibition psychology=sycology/phsycology!3 receipt=receit!3 pneumonia=neumonia!3 wednesday=wensday/wendsday handkerchief=hankerchief/handkercheif!3 handsome=hansome sandwich=sanwich/sandwitch salmon=sammon/samon!3 calm=carm/cam!1 half=harf!1 talk=tawk!1 walk=wawk!1 could=coud/culd!1 should=shoud!1 would=woud!1 muscle=mussle/muscel scissors=sissors/scisors science=sience!1 scene=sene/seen!1 fascinate=facinate/fasinate!3 yacht=yaht/yatch!3 guess=gess!1 guard=gard guitar=gitar/guitare!1 building=bilding!1 biscuit=biscit/bisket daughter=dauter/daugter!1 neighbour=naybour!1 straight=strait/straigt thought=thort/thougt!1 though=thogh/tho!1 through=thru/throught!1 enough=enuff/enought!1 cough=coff!1 tongue=tounge/tong
end.able: comfortable=comfertable/comfortible reasonable=reasonible acceptable=acceptible/exceptable available=availible/avalable reliable=relyable/reliible valuable=valueable/valuble!3 suitable=suitible/sutable considerable=considerible fashionable=fashionible remarkable=remarkible/remarkabel enjoyable=enjoyible/enjoiable capable=capible/capeable probable=probible vulnerable=vunerable/vulnerible!3 miserable=miserible/misrable inevitable=inevitible!3 possible=possable!1 terrible=terrable!1 horrible=horrable!1 visible=visable invisible=invisable incredible=incredable sensible=sensable responsible=responsable flexible=flexable accessible=accessable/accesible!3 eligible=eligable/elegible!3 edible=edable legible=legable!3 audible=audable!3 irresistible=irresistable!3 impossible=impossable!1 compatible=compatable!3 plausible=plausable!3 feasible=feasable!3 noticeable=noticable!3 manageable=managable!3 changeable=changable!3 knowledgeable=knowledgable!3 adorable=adoreable/adorible desirable=desireable!3 lovable=lovible debatable=debateable!3
end.ance: appearance=appearence/apearance difference=differance/diference!1 importance=importence!1 independent=independant/indipendent existence=existance!3 experience=experiance/expirience performance=performence/preformance relevant=relevent!3 persistent=persistant!3 excellent=excellant!1 apparent=apparant!3 consistent=consistant!3 audience=audiance/audiense confidence=confidance sentence=sentance!1 science=sciance!1 patience=patiance/paciense absence=absense/abscence!3 presence=presense/presance silence=silance!1 evidence=evidance/evidense intelligence=intelligance/inteligence!3 influence=influance/influense reference=referance/refference!3 preference=preferance/prefference!3 conference=conferance occurrence=occurrance!3 attendance=attendence!3 assistance=assistence/asistance balance=ballance/balence!1 distance=distence!1 entrance=enterance/entrence guidance=guidence/giudance ignorance=ignorence instance=instence insurance=insurence/inshurance maintenance=maintainance/maintenence!3 resistance=resistence!3 tolerance=tolerence/tollerance acquaintance=aquaintance/acquaintence!3 perseverance=perseverence/perserverance!3 ambulance=ambulence/amblance elegant=elegent/elligant pleasant=plesant/pleasent important=importent!1 significant=significent/signifigant!3 abundant=abundent!3 dominant=dominent!3 hesitant=hesitent!3 current=currant different=diffrent!1 permanent=permanant/perminent!3 prominent=prominant!3 confident=confidant convenient=conveniant/convinient!3 frequent=frequant violent=violant!1 equivalent=equivalant/equivelent!3
end.tion: station=stasion!1 education=educasion!1 information=informasion!1 attention=attension competition=compitition/competion pronunciation=pronounciation!3 explanation=explaination!3 repetition=repitition!3 description=discription/descripsion decision=desision/decission television=televission/telivision!1 conclusion=conclussion/conclution confusion=confussion/confution occasion=ocassion!3 collision=colission/collission!3 version=vertion!1 tension=tention extension=extention!3 dimension=dimention pension=pention!1 expansion=expantion comprehension=comprehention!3 discussion=discusion/discution permission=permision/permition profession=proffession/profesion!3 expression=expresion/exprestion impression=impresion session=sesion/sesshion!1 admission=admision/admition possession=possetion!3 mission=mision!1 passion=pasion!1 musician=musision/musition electrician=electrition/electrision politician=politition/polititian!3 magician=magition/magision optician=optition/optision!3 technician=technition/tecnician!3 mathematician=mathematition!3 physician=physition/phisician!3 beautician=beautition!3 suspicion=suspition/suspision!3 ocean=ocian/oshean!1 fashion=fasion/fashon!1 cushion=cusion/cushon complexion=complection!3
end.ous: famous=fameous/famus!1 dangerous=dangerus/dangerious!1 curious=curius/curiouse serious=serius/seriouse!1 various=varius/varyous obvious=obvius/obveous previous=previus/prevous nervous=nervus/nerveous!1 jealous=jelous/jealus!3 enormous=enormus/enourmous generous=generus/genrous humorous=humourous!3 courageous=couragous!3 gorgeous=gorgous/gorgeus!3 outrageous=outragous!3 advantageous=advantagous!3 mischievous=mischievious/mischevous!3 marvellously=marvelously ridiculous=rediculous/ridiculus!3 anonymous=anonimous/annonymous!3 anxious=anxius/ankshous!3 conscious=concious/consious!3 delicious=delisious/delicous precious=presious/precous spacious=spatious!3 suspicious=suspitious/suspiscious!3 ambitious=ambicious!3 cautious=caucious/cautous nutritious=nutricious!3 infectious=infecious religious=religous/religeous!3 hideous=hidious/hidous courteous=curteous/courtious!3 spontaneous=spontanious!3 simultaneous=simultanious!3 miscellaneous=miscellanious/miscelaneous!3 tremendous=tremendus/tremendious disastrous=disasterous!3 monstrous=monsterous!3 grievous=grievious!3 unanimous=unanimus/unanamous!3
end.ful: careful=carefull!1 beautiful=beautifull/beutiful!1 grateful=greatful/gratefull useful=usefull!1 awful=awfull/aweful peaceful=peacefull/pieceful!1 powerful=powerfull!1 successful=successfull!3 thoughtful=thoughtfull/thoughful painful=painfull!1 hopeful=hopefull!1 truthful=truthfull!1 doubtful=doubtfull/doutful faithful=faithfull!1 plentiful=plentifull/plentyful!3 carefully=carefuly/carfully!1 beautifully=beautifuly/beautifly gratefully=gratefuly/greatfully successfully=successfuly/succesfully!3 hopefully=hopefuly!1 peacefully=peacefuly!1 awfully=awfuly/awefully usefully=usefuly!1 truthfully=truthfuly!1 skilfully=skilfuly!3 spoonful=spoonfull!1 handful=handfull!1 mouthful=mouthfull!1 wonderfully=wonderfuly!1 dreadful=dreadfull/dredful!1
end.ly: definitely=definately/definitly/defiantly completely=completly/compleatly sincerely=sincerly/sincerley immediately=immediatly/imediately extremely=extremly/extreamly absolutely=absolutly/absolutley!1 lovely=lovly/lovley!1 lonely=lonly/lonley!1 safely=safly/safley!1 nicely=nicly!1 fortunately=fortunatly/fortunetly unfortunately=unfortunatly/unfortunetly separately=seperately/separatly!3 approximately=approximatly/aproximately!3 desperately=desparately/desperatly!3 accurately=accuratly/acurately entirely=entirly/intirely rarely=rarly/rarley!1 barely=barly/barley!1 merely=merly/meerly!3 likely=likly/likley!1 basically=basicly/basicaly!3 specifically=specificly/spesifically!3 automatically=automaticly!3 dramatically=dramaticly!3 enthusiastically=enthusiasticly!3 practically=practicly/practicaly!3 logically=logicly!1 magically=magicly!1 typically=typicly/tipically historically=historicly!3 truly=truely/truley duly=duely!3 wholly=wholely/wholy!3 happily=happyly/happilly!1 easily=easyly/easilly!1 angrily=angryly/angrilly luckily=luckyly/luckilly!1 necessarily=necessarly/neccessarily!3 temporarily=temporarly/temporarilly!3 ordinarily=ordinarly!3 primarily=primarly!3 usually=usualy/usally!1 finally=finaly/finnaly!1 really=realy/reely!1 generally=generaly/genrally!1 actually=actualy/acctually!1 eventually=eventualy/eventully especially=especialy/expecially!3 occasionally=occasionaly/ocasionally!3 accidentally=accidently/accidentaly!3 gradually=gradualy/gradully totally=totaly!1 equally=equaly!1 normally=normaly!1 originally=originaly/origionally personally=personaly/personnaly physically=physicaly/phisically!3 probably=probly/probally/propably possibly=possibley/posibly!1 terribly=terribley/terrably!1 simply=simpley/simplely!1 gently=gentley/gentely!1 politely=politly/politley!1
end.cede: succeed=succede!3 proceed=procede!3 exceed=excede!3 precede=preceed!3 concede=conceed!3 recede=receed!3 intercede=interceed!3 supersede=supercede/superceed!3 procedure=proceedure!3 succession=sucession!3 exceedingly=excedingly!3 proceeds=procedes!3 preceding=preceeding!3
end.er: calendar=calender/calandar!3 grammar=grammer!3 similar=similer/simular!3 particular=particuler!3 regular=reguler!1 popular=populer!1 familiar=familier/farmiliar peculiar=peculier!3 burglar=burgler!3 vinegar=vineger!3 pillar=piller!3 cellar=celler dollar=doller!1 collar=coller!1 sugar=suger!1 liar=lier!3 beggar=begger!3 scholar=scholer/schollar!3 doctor=docter!1 actor=acter!1 visitor=visiter author=auther/awthor mirror=mirrer!1 error=errer/eror!1 terror=terrer horror=horrer!1 motor=moter!1 professor=professer!3 sponsor=sponser!3 survivor=surviver!3 supervisor=superviser!3 competitor=competiter!3 spectator=spectater!3 radiator=radiater!3 calculator=calculater!3 escalator=escalater/esculator!3 elevator=elevater!3 refrigerator=refrigerater/refridgerator!3 ambassador=ambassader!3 governor=governer!3 emperor=emperer!3 conqueror=conquerer!3 inventor=inventer!3 investor=invester!3 editor=editer!1 creator=creater!1 director=directer!1 conductor=conducter!1 instructor=instructer!3 tractor=tracter!1 ancestor=ancester!3 bachelor=batchelor/bacheler!3 tailor=tailer/taylor!3 sailor=sailer!3 solicitor=soliciter!3 character=charecter/caracter!3 computer=computor!1 customer=custemer/customor!1 manager=manger/managor!1 teacher=teachor!1 passenger=passanger/passengor!3 messenger=messanger!3 prisoner=prisonor/prisioner!3 foreigner=foriegner!3 traveller=travelor!3 lawyer=lawer/loyer!3 shoulder=sholder/shouldor!1 soldier=soldger/solider!3 disaster=disastor/dissaster!3 register=registor!1 minister=ministor!1 character=charactor!3
end.ary: necessary=necessery!3 library=libary/librery!1 february=febuary/february!3 temporary=temporery/tempory!3 secretary=secretery/secratary!3 ordinary=ordinery/ordanary!1 dictionary=dictionery/dictionry!1 imaginary=imaginery!3 primary=primery!1 secondary=secondery!1 military=militery!3 voluntary=voluntery/volentary!3 salary=salery/sallary!3 diary=diery/dairy!1 boundary=boundry/boundery!3 anniversary=anniversery/aniversary!3 vocabulary=vocabulery/vocabluary!3 extraordinary=extrordinary/extraordinery!3 contemporary=contempory/contemporery!3 glossary=glossery!3 cemetery=cemetary/cematery!3 mystery=mystry/mistery!1 discovery=discovary/discovry!1 machinery=machinary!3 scenery=scenary/senery!3 bakery=bakary/bakry!1 battery=battary/batery!1 gallery=gallary/galery!1 jewellery=jewellary!3 slippery=slippary/slipery!1 delivery=delivary/delivry!1 nursery=nursary!1 surgery=surgary/surgury!3 bravery=bravary!1 misery=misary/mizery!1 category=catagory/categery!3 history=histery/histry!1 memory=memery/memry!1 factory=factery/factry!1 victory=victery/victry!1 territory=territery/teritory!3 laboratory=labratory/laboratery!3 compulsory=compulsary!3 satisfactory=satisfactary!3 directory=directery!3 mandatory=mandatary/manditory!3 advisory=advisary!3 accessory=accessary/accesory!3 inventory=inventary!3 dormitory=dormitary/dormatory!3 observatory=observatary!3
suf.drope: making=makeing!1 having=haveing!1 coming=comeing/comming!1 writing=writeing/writting!1 using=useing!1 hoping=hopeing!1 loving=loveing!1 taking=takeing!1 giving=giveing!1 living=liveing!1 leaving=leaveing!1 moving=moveing!1 driving=driveing!1 smiling=smileing!1 dancing=danceing!1 argument=arguement!3 truly=truely!3 ninth=nineth!3 famous=fameous!1 excitement=excitment/exitement!3 advertisement=advertisment/advertizement!3 achievement=achievment/acheivement!3 amusement=amusment!3 arrangement=arrangment!3 statement=statment!1 movement=movment!1 management=managment/manegement!3 encouragement=encouragment!3 replacement=replacment!3 requirement=requirment!3 engagement=engagment!3 lovely=lovly!1 hopeful=hopful!1 useful=usful!1 careless=carless!1 homeless=homless!1 safety=safty/saftey!3 ninety=ninty!3 nineteen=ninteen!3 immediately=immediatly!3 valuable=valueable!3 noticeable=noticable!3 courageous=couragous!3 believable=believeable!3 achievable=achieveable!3 advisable=adviseable!3 excitable=exciteable!3 usable=useible!3 arrival=arriveal/arival!1 removal=removeal!1 approval=approveal/aproval!1 survival=surviveal!1 creative=createive!1 imagination=imagineation/immagination!1 continuous=continueous/continous!3 guidance=guideance!3 scarcity=scarceity!3 awful=aweful!3 dying=dieing!3 lying=lieing!3 tying=tieing!3 dyeing=dying!3 seeing=seing!1 agreeing=agreing!3 canoeing=canoing!3
suf.ytoi: happiness=happyness!1 tried=tryed!1 cried=cryed!1 carried=carryed/caried!1 studied=studyed/studdied!1 easier=easyer!1 beautiful=beautyful!1 replied=replyed!1 worried=worryed/woried!1 married=marryed/maried!1 loneliness=lonelyness/lonliness!3 heaviest=heavyest!1 earlier=earlyer!1 funniest=funnyest/funiest!1 luckily=luckyly!1 hurried=hurryed/huried!1 copied=copyed/coppied!1 denied=denyed!1 supplied=supplyed/suplied!3 applied=applyed/aplied!3 satisfied=satisfyed!3 identified=identifyed!3 occupied=occupyed/ocupied!3 emptied=emptyed!1 laziness=lazyness!1 business=buisness/bussiness!3 readiness=readyness!1 friendliness=friendlyness!3 penniless=pennyless!3 merciful=mercyful!1 plentiful=plentyful!1 dutiful=dutyful!3 pitiful=pityful!3 reliable=relyable!3 enviable=envyable!3 variable=varyable!3 justifiable=justifyable!3 marriage=marryage!3 carriage=carryage/carrige!3 studying=studing/studiing!1 carrying=carring/carriing!1 trying=triing!1 crying=criing!1 worrying=worring/worriing!1 copying=coping/copiing!1 replying=repling!1 hurrying=hurring!1 played=plaied!1 enjoyed=enjoied!1 stayed=staied!1 destroyed=destroied!1 employed=emploied!1 annoyed=annoied!1 delayed=delaied!1 said=sayed!1 laid=layed!3 daily=dayly!3 gaily=gayly!3
suf.double: stopped=stoped!1 running=runing!1 beginning=begining/beggining!3 occurred=occured/ocurred!3 referred=refered/reffered!3 preferred=prefered/preffered!3 transferred=transfered!3 committed=commited!3 admitted=admited!3 regretted=regreted!3 forgotten=forgoten!1 swimming=swiming!1 shopping=shoping!1 dropped=droped!1 bigger=biger!1 hottest=hotest!1 getting=geting!1 written=writen!1 hidden=hiden!1 beginner=beginer!1 forbidden=forbiden!3 permitted=permited!3 submitted=submited!3 omitted=omited/ommitted!3 equipped=equiped!3 controlled=controled!3 patrolled=patroled!3 propelled=propeled!3 compelled=compeled!3 rebelled=rebeled!3 expelled=expeled!3 upsetting=upseting!3 forgetting=forgeting!1 regrettable=regretable!3 occurring=occuring!3 referring=refering!3 preferring=prefering!3 deterred=detered!3 happened=happenned!1 opened=openned!1 visited=visitted!1 listening=listenning!1 offered=offerred!1 developed=developped!3 entered=enterred!1 answered=answerred!1 gardening=gardenning!1 limited=limitted!3 edited=editted!3 exhibited=exhibitted!3 profited=profitted!3 orbiting=orbitting!3 reference=referrence!3 preference=preferrence!3 conference=conferrence!3 preferable=preferrable!3 suffered=sufferred!3 differed=differred!3 gathered=gatherred!1 wandered=wanderred!1 remembered=rememberred!1 considered=considerred!1 delivered=deliverred!1 thundering=thunderring!1 budgeted=budgetted!3 marketing=marketting!3 targeted=targetted!3 looked=lookked!1 raining=rainning!1 cleaned=cleanned!1 sleeping=sleepping!1 eating=eatting!1 jumped=jumpped!1 helped=helpped!1 fixed=fixxed!1 boxing=boxxing!1
trk.words: separate=seperate/seperete definitely=definately rhythm=rythm!3 calendar=calender!3 conscience=concience!3 conscious=concious!3 desperate=desparate/desprate!3 existence=existance!3 cemetery=cemetary!3 privilege=priviledge/privelege!3 liaison=liason/liasion!3 queue=que/queu bureaucracy=beaurocracy/bureaucrasy!3 mischievous=mischievious!3 consensus=concensus!3 vacuum=vaccum/vacume!3 supersede=supercede!3 because=becuase/becouse!1 beautiful=beutiful/beautifull!1 friend=freind!1 people=peple/poeple!1 which=wich!1 again=agian/agen!1 said=sed!1 many=meny!1 once=wonce!1 thought=thort!1 through=throgh!1 country=contry/cuntry!1 answer=anser!1 minute=minit/minuit!1 height=hight/heigth!1 guess=gess!1 busy=bizzy/buisy!1 build=bild!1 heart=hart!1 laugh=laff/lagh!1 special=speshal/specail!1 trouble=truble/troubel!1 breakfast=brekfast/breakfest!1 experience=experiance exercise=excercise/exersise!3 embarrassed=embarassed/embarrased!3 beginning=begining achieve=acheive appearance=appearence category=catagory!3 colleague=collegue/colleauge!3 curiosity=curiousity!3 dilemma=dilemna!3 ecstasy=ecstacy/extasy!3 fluorescent=flourescent!3 gauge=guage!3 grateful=greatful guarantee=garantee!3 hierarchy=heirarchy/hierachy!3 humorous=humourous!3 immediately=immediatly knowledge=knowlege!1 maintenance=maintainance!3 medicine=medecine/medisine memento=momento!3 necessary=neccessary nuisance=nusance/nuisence!3 occasionally=occasionaly!3 parliament=parliment/parlament!3 persuade=pursuade/perswade!3 phenomenon=phenomenom/phenominon!3 playwright=playwrite!3 possession=posession!3 pronunciation=pronounciation!3 questionnaire=questionaire!3 receive=recieve restaurant=restaraunt/resturant!3 schedule=shedule/scedule!3 sergeant=sargent/sergent!3 successful=succesful threshold=threshhold!3 tomorrow=tommorow tongue=tounge!3 twelfth=twelth!3 tyranny=tyrany/tyrrany!3 unnecessary=unecessary/unneccessary!3 vegetable=vegtable/vegetible!1 weird=wierd yacht=yatch!3 zucchini=zuchini!3 awkward=akward/awkard!3 bizarre=bizzare/bizare!3 broccoli=brocolli/brocoli!3 Caribbean=Carribean!3 Mediterranean=Mediterranian/Mediteranean!3 chauffeur=chauffer/shofer!3 connoisseur=connaisseur/conoisseur!3 entrepreneur=entrepeneur/enterpreneur!3 Portuguese=Portugese!3 pharaoh=pharoah!3 pigeon=pidgeon/pigon!3 potato=potatoe!1 sacrilegious=sacreligious!3 siege=seige!3 souvenir=souvenier/suvenir!3 spaghetti=spagetti/spagheti!3 strength=strenth/strengh!1 length=lenth/lengh!1 truly=truely until=untill wherever=whereever!3 acquire=aquire!3 acquaintance=aquaintance!3 amateur=amature/amatuer!3 atheist=athiest!3 basically=basicly!3 believe=beleive committee=commitee!3 concede=conceed!3 definite=definate drunkenness=drunkeness!3 dumbbell=dumbell!3 equipment=equiptment!3 exhilarate=exilarate/exhilerate!3 foreseeable=forseeable!3 gist=jist!3 handkerchief=hankerchief!3 hygiene=hygeine!3 ignorance=ignorence!3 independent=independant indispensable=indispensible!3 intelligence=inteligence!3 jewel=jewl!1 kernel=kernal!3 library=libary!1 lieutenant=leutenant/liutenant!3 millionaire=millionnaire/milionaire!3 neighbour=nieghbour occurred=occured!3 perseverance=perseverence!3 personnel=personel/personell!3 precede=preceed!3 receipt=reciept!3 recommend=recomend referred=refered!3 relevant=relevent!3 religious=religous!3 ridiculous=rediculous!3 sentence=sentance!1 similar=similer!3 sincerely=sincerly!1 speech=speach!1 surprise=suprise/surprize!3 tendency=tendancy!3 therefore=therfore/therefour!1 tragedy=tradgedy!3 undoubtedly=undoubtably/undoutedly!3 variety=vareity/variaty!3 villain=villian/villan!3
trk.sound: february=febuary!3 library=libary!1 environment=enviroment/enviornment!3 government=goverment/govenment!3 probably=probly/probaly!1 different=diffrent!1 interesting=intresting/interisting!1 temperature=temprature/temperture!3 restaurant=restrant!3 pronunciation=pronounciation!3 mischievous=mischevious!3 athlete=athelete!3 sandwich=sanwich!1 particularly=particuly/particularily!3 secretary=secertary/secratary!3 surprise=suprise!3 arctic=artic!3 candidate=canidate!3 chocolate=choclate/chocolat!1 comfortable=comftable/comfterble!3 definitely=definetly!3 every=evry!1 family=famly!1 favourite=favrite!1 general=genral!1 literature=litrature!3 miniature=miniture/minature!3 ordinary=ordnary!1 parliament=parlament!3 quantity=quanity!3 recognise=reconise!3 several=sevral!1 separate=seprate!3 usually=usully/usualy!1 vegetable=vegtable!1 wednesday=wensday!1 camera=camra!1 history=histry!1 memory=memry!1 mystery=mystry!1 average=avrage!1 beverage=bevrage!3 boundary=boundry!3 business=bisness/busness!3 deteriorate=deteriate!3 jewellery=jewlery/jewelry!3 laboratory=labratory!3 mathematics=mathmatics!3 medieval=medeval/midevil!3 nuclear=nucular!3 often=offen!1 prescription=perscription!3 privilege=privlege!3 realise=relise!1 sophomore=sophmore!3 strictly=stricly!3 strength=strenth!1 twelfth=twelth!3 width=widht/witdh!1 asked=askt/axed!1 cupboard=cubbard/cuboard!3 raspberry=rasberry!3 handsome=hansome!3 grandfather=granfather!1 postpone=pospone!3 empty=emty!1 tempt=temt!1 exactly=exacly!1 perfectly=perfecly!1 mostly=mosly!1 lastly=lasly!1 months=munths!1 sixth=sixt/sikth!1 fifth=fith!1
`;

// Words whose spelling differs across the Atlantic never go into right/wrong pools.
const NOT_NEUTRAL = new Set(["neighbour", "favourite", "jewellery", "realise", "recognise", "traveller", "skilfully", "fulfilment", "marvellously", "sophomore", "zucchini", "dyeing", "apologise"]);
// Real words and spellings that some dictionaries accept are never offered as wrong answers.
const NOT_WRONG = new Set("sealing peace hole wright rap nit rote our seen isle currant confidant summery dairy quite dose with cloths close fax axed barley desert defiantly taylor manger solider strait lightening rein sward coping lam sine thru tong cam finnish therefor asses accidently publically supposably undoubtably glamourous wonderous miniscule expresso benefitting incidently princaple usd their".split(" "));
const PROPER = { british: "British", christmas: "Christmas", wednesday: "Wednesday", february: "February", arctic: "Arctic" };

export const WORDS = [];
for (const line of W.trim().split("\n")) {
  const k = line.indexOf(":"), rule = line.slice(0, k).trim();
  for (const item of line.slice(k + 1).trim().split(/\s+(?=[A-Za-z-]+=)/)) {
    let [w, rest] = item.split("=");
    let d = 2; const m = rest.match(/!(\d)$/); if (m) { d = +m[1]; rest = rest.slice(0, -2); }
    if (NOT_NEUTRAL.has(w)) continue;
    const cap = PROPER[w];
    const alts = rest.split("/").filter((a) => a.toLowerCase() !== w.toLowerCase() && !NOT_WRONG.has(a.toLowerCase())).map((a) => cap ? a[0].toUpperCase() + a.slice(1) : a);
    if (alts.length) WORDS.push({ w: cap || w, alts, r: rule, d });
  }
}

// Sentences with a gap. sentence | right | wrong[/wrong] | rule
const G = `
___ going to love this film.|You're|Your|hom.your
Is this ___ jacket?|your|you're|hom.your
I think ___ right about that.|you're|your|hom.your
Don't forget ___ keys.|your|you're|hom.your
___ welcome.|You're|Your|hom.your
What's ___ name?|your|you're|hom.your
Tell me when ___ ready.|you're|your|hom.your
___ dinner is getting cold.|Your|You're|hom.your
___ not listening to me.|You're|Your|hom.your
I love ___ new haircut.|your|you're|hom.your
They left ___ coats in the car.|their|there/they're|hom.their
___ coming at eight.|They're|Their/There|hom.their
Put it over ___.|there|their/they're|hom.their
___ is no milk left.|There|Their/They're|hom.their
I think ___ lost.|they're|their/there|hom.their
The children have finished ___ homework.|their|there/they're|hom.their
___ house is bigger than ours.|Their|There/They're|hom.their
Is anybody ___?|there|their/they're|hom.their
___ not going to like this.|They're|Their/There|hom.their
We went ___ last summer.|there|their/they're|hom.their
___ raining again.|It's|Its|hom.its
The cat licked ___ paw.|its|it's|hom.its
I think ___ broken.|it's|its|hom.its
The company changed ___ logo.|its|it's|hom.its
___ been a long day.|It's|Its|hom.its
The phone is on ___ last bar of battery.|its|it's|hom.its
___ not my fault.|It's|Its|hom.its
Every country has ___ own traditions.|its|it's|hom.its
Do you know what time ___ on?|it's|its|hom.its
The tree lost ___ leaves early this year.|its|it's|hom.its
It's ___ late to call them now.|too|to/two|hom.to
I want ___ go home.|to|too/two|hom.to
Can I come ___?|too|to/two|hom.to
We need ___ more chairs.|two|to/too|hom.to
This soup is ___ salty.|too|to/two|hom.to
She gave the book ___ her brother.|to|too/two|hom.to
I ate ___ much cake.|too|to/two|hom.to
___ jacket is this?|Whose|Who's|hom.whose
___ coming to the party?|Who's|Whose|hom.whose
I know a girl ___ father is a pilot.|whose|who's|hom.whose
___ been eating my chocolate?|Who's|Whose|hom.whose
___ turn is it?|Whose|Who's|hom.whose
Guess ___ back.|who's|whose|hom.whose
She is taller ___ her brother.|than|then|hom.then
We had dinner and ___ watched a film.|then|than|hom.then
It was better ___ I expected.|than|then|hom.then
Finish your homework, ___ you can go out.|then|than|hom.then
I would rather walk ___ wait for the bus.|than|then|hom.then
Back ___, phones had buttons.|then|than|hom.then
More ___ a hundred people came.|than|then|hom.then
The cold weather did not ___ the match.|affect|effect|hom.affect
The medicine had no ___.|effect|affect|hom.affect
Lack of sleep can ___ your memory.|affect|effect|hom.affect
The special ___ were amazing.|effects|affects|hom.affect
How will this ___ my grade?|affect|effect|hom.affect
The new rule takes ___ on Monday.|effect|affect|hom.affect
Try not to ___ your ticket.|lose|loose|hom.lose
This screw is ___.|loose|lose|hom.lose
We cannot ___ this game.|lose|loose|hom.lose
I always ___ my keys.|lose|loose|hom.lose
She wore a ___ shirt.|loose|lose|hom.lose
You have nothing to ___.|lose|loose|hom.lose
Please ___ my apology.|accept|except|hom.accept
Everyone came ___ Tom.|except|accept|hom.accept
We ___ card payments.|accept|except|hom.accept
The shop is open every day ___ Sunday.|except|accept|hom.accept
She did not ___ the job offer.|accept|except|hom.accept
I should ___ told you earlier.|have|of|hom.have
You could ___ warned me.|have|of|hom.have
It must ___ been the wind.|have|of|hom.have
She would ___ loved this.|have|of|hom.have
They might ___ missed the train.|have|of|hom.have
We should ___ left earlier.|have|of|hom.have
___ are my glasses?|Where|Were/We're|hom.were
We ___ late for school.|were|where/we're|hom.were
___ going to the beach tomorrow.|We're|Were/Where|hom.were
What should I ___ to the wedding?|wear|where/were|hom.were
I do not know ___ he lives.|where|were/wear|hom.were
The shops ___ closed.|were|where/we're|hom.were
___ almost there.|We're|Were/Where|hom.were
Can I have a ___ of cake?|piece|peace|hom.pairs
I can't ___ you.|hear|here|hom.pairs
Come over ___.|here|hear|hom.pairs
Be careful not to ___ the glass.|break|brake|hom.pairs
She hit the ___ just in time.|brake|break|hom.pairs
We walked ___ the church.|past|passed|hom.pairs
She ___ all her exams.|passed|past|hom.pairs
I don't know ___ to laugh or cry.|whether|weather|hom.pairs
The ___ is lovely today.|weather|whether|hom.pairs
The school ___ gave a speech.|principal|principle|hom.pairs
It's a matter of ___.|principle|principal|hom.pairs
The car was ___ at the lights.|stationary|stationery|hom.pairs
I bought pens and paper at the ___ shop.|stationery|stationary|hom.pairs
She paid me a lovely ___.|compliment|complement|hom.pairs
Dogs are not ___ in the restaurant.|allowed|aloud|hom.pairs
He read the letter ___.|aloud|allowed|hom.pairs
I can't ___ the suspense.|bear|bare|hom.pairs
Please be ___ in the library.|quiet|quite|hom.pairs
It's ___ cold today.|quite|quiet|hom.pairs
We had ice cream for ___.|dessert|desert|hom.pairs
Camels live in the ___.|desert|dessert|hom.pairs
I ___ the answer.|knew|new|hom.pairs
He ___ the ball over the fence.|threw|through|hom.pairs
We drove ___ the tunnel.|through|threw|hom.pairs
___ one do you want?|Which|Witch|hom.pairs
I'll ___ you an email.|write|right|hom.pairs
Turn ___ at the lights.|right|write|hom.pairs
What a ___ of time.|waste|waist|hom.pairs
See you next ___.|week|weak|hom.pairs
I ate the ___ pizza.|whole|hole|hom.pairs
Our ___ lands at noon.|plane|plain|hom.pairs
I'm ___ of this game.|bored|board|hom.pairs
Of ___ I'll help.|course|coarse|hom.pairs
Take the lid ___ the jar.|off|of|hom.pairs
A cup ___ tea, please.|of|off|hom.pairs
I need to ___ some bread.|buy|by|hom.pairs
We need some ___ and quiet.|peace|piece|hom.pairs
Can you ___ the difference?|see|sea|hom.pairs
Let me give you some ___.|advice|advise|hom.verbs
I ___ you to say nothing.|advise|advice|hom.verbs
Take a deep ___.|breath|breathe|hom.verbs
I can't ___ in here.|breathe|breath|hom.verbs
Yesterday I ___ the blue one.|chose|choose|hom.verbs
You can ___ any seat you like.|choose|chose|hom.verbs
She ___ the team to victory last year.|led|lead|hom.verbs
The path ___ to the beach, so follow it.|leads|leds|hom.verbs
The ___ bowl is empty.|dog's|dogs/dogs'|apo.poss
That is ___ bike.|Emma's|Emmas/Emmas'|apo.poss
My ___ car is red.|sister's|sisters/sister|apo.poss
I borrowed my ___ laptop.|friend's|friends/freinds|apo.poss
Have you seen the ___ new office?|manager's|managers/manager|apo.poss
It was the ___ idea, not mine.|teacher's|teachers/teacher|apo.poss
Both ___ parents came to the meeting.|girls'|girl's/girls|apo.plposs
The ___ changing room is on the left.|men's|mens/mens'|apo.plposs
My ___ house is by the sea.|grandparents'|grandparent's/grandparents|apo.plposs
The ___ toys were all over the floor.|children's|childrens/childrens'|apo.plposs
All the ___ uniforms are blue.|players'|player's/players|apo.plposs
It is a ___ football club.|women's|womens/womens'|apo.plposs
We sell fresh ___.|apples|apple's/apples'|apo.noplural
Two ___, please.|coffees|coffee's/coffees'|apo.noplural
The shop is closed on ___.|Sundays|Sunday's/Sundays'|apo.noplural
I love your ___.|photos|photo's/photos'|apo.noplural
I grew up in the ___.|1990s|1990's/1990s'|apo.noplural
Both ___ were late.|trains|train's/trains'|apo.noplural
All ___ must be paid in cash.|tickets|ticket's/tickets'|apo.noplural
Tomatoes and ___ are half price.|bananas|banana's/bananas'|apo.noplural
I ___ know the answer.|don't|dont/do'nt|apo.contr
She ___ come tonight.|can't|cant/ca'nt|apo.contr
___ go to the park.|Let's|Lets/Lets'|apo.contr
___ seen that film twice.|I've|Ive/I'ev|apo.contr
He ___ be late.|won't|wont/wo'nt|apo.contr
You ___ have said that.|shouldn't|shouldnt/should'nt|apo.contr
___ not here yet.|She's|Shes/Shes'|apo.contr
It ___ work.|doesn't|doesnt/does'nt|apo.contr
___ be fine.|We'll|Well/Wel'l|apo.contr
___ the time?|What's|Whats/Whats'|apo.contr
Thanks ___ for your help.|a lot|alot/allot|one.two
___ very much for the present.|Thank you|Thankyou/Thankyou's|one.two
I'd like chips ___.|as well|aswell/as-well|one.two
The car is parked ___ of the house.|in front|infront/in-front|one.two
They really love ___.|each other|eachother/each-other|one.two
___, I have never been there.|In fact|Infact/In-fact|one.two
Take an umbrella ___ it rains.|in case|incase/in-case|one.two
___ I'll come.|Of course|Ofcourse/Off course|one.two
There were ___ fifty people.|at least|atleast/at-least|one.two
She went out ___ it was raining.|even though|eventhough/even-though|one.two
We played ___ of the rain.|in spite|inspite/in-spite|one.two
___ knows the answer.|No one|Noone/No-one's|one.two
I ___ believe it.|cannot|can not/canot|one.one
___ it was late, we carried on.|Although|All though/Altho|one.one
Can I have water ___ of juice?|instead|in stead/insted|one.one
See you ___.|tomorrow|to morrow/tommorow|one.one
I like tea, ___ my brother prefers coffee.|whereas|where as/wereas|one.one
Can I have ___ biscuit?|another|an other/a nother|one.one
It rained ___ the night.|throughout|through out/thruout|one.one
___, we finished on time.|Nevertheless|Never the less/Neverthless|one.one
I can't go ___ my phone.|without|with out/whithout|one.one
We go out ___ at the weekend.|sometimes|some times/sometime's|one.one
I walk to school ___.|every day|everyday/every-day|one.mean
These are my ___ shoes.|everyday|every day/every-day|one.mean
___ she forgot.|Maybe|May be/Mabye|one.mean
It ___ too late.|may be|maybe/mabye|one.mean
We have ___ eaten.|already|all ready/allready|one.mean
Are we ___ to go?|all ready|already/allready|one.mean
I am not ___ sure.|altogether|all together/alltogether|one.mean
Let's sing ___.|all together|altogether/alltogether|one.mean
I am proud to be ___ of this team.|a part|apart/appart|one.mean
The twins were kept ___.|apart|a part/appart|one.mean
She walked ___ the room.|into|in to/in-to|one.mean
Has ___ seen my keys?|anyone|any one/any-one|one.mean
`;
export const GAPS = G.trim().split("\n").map((l) => { const [s, ok, bad, r] = l.split("|"); return { s, ok, bad: bad.split("/"), r }; });

// Signs, menus and notices with one mistake. text | wrong token | right | rule
const S = `
FRESH APPLE'S £1 A BAG|APPLE'S|APPLES|apo.noplural
YOUR NEVER TOO OLD TO LEARN|YOUR|YOU'RE|hom.your
PLEASE BE QUITE IN THE LIBRARY|QUITE|QUIET|hom.pairs
STAFF ONLY BEYOND THIS POINT. NO ACCEPTIONS|ACCEPTIONS|EXCEPTIONS|hom.accept
CLOSED ON MONDAY'S|MONDAY'S|MONDAYS|apo.noplural
DOGS MUST BE KEPT ON THEIR LEAD AT ALL TIME'S|TIME'S|TIMES|apo.noplural
TEA, COFFEE AND DESERTS|DESERTS|DESSERTS|hom.pairs
WE ARE OPEN TOMMOROW FROM NINE|TOMMOROW|TOMORROW|dbl.words
LADIES AND MENS TOILETS UPSTAIRS|MENS|MEN'S|apo.plposs
THERE BACK! HOT CROSS BUNS|THERE|THEY'RE|hom.their
NO ENTRY EXCEPT FOR RESIDENCE|RESIDENCE|RESIDENTS|hom.pairs
THIS DOOR IS ALARMED. DO NOT USE UNLESS ITS AN EMERGENCY|ITS|IT'S|hom.its
SALE: EVERYTHING MUST GO. HUGE DISCOUNT'S|DISCOUNT'S|DISCOUNTS|apo.noplural
PLEASE DO NOT LOOSE YOUR TICKET|LOOSE|LOSE|hom.lose
BREAKFAST SERVED EVERYDAY UNTIL NOON|EVERYDAY|EVERY DAY|one.mean
CAR PARK FOR CUSTOMER'S ONLY|CUSTOMER'S|CUSTOMERS|apo.noplural
WE DO NOT EXCEPT CARDS|EXCEPT|ACCEPT|hom.accept
STATIONARY: PENS, PAPER AND ENVELOPES|STATIONARY|STATIONERY|hom.pairs
SLOW DOWN. CHILDREN CROSSING. BRAKE EARLY, DONT BE SORRY|DONT|DON'T|apo.contr
THE BEST PIZZA'S IN TOWN|PIZZA'S|PIZZAS|apo.noplural
ALOT OF LOVE GOES INTO OUR BREAD|ALOT|A LOT|one.two
THANKYOU FOR NOT SMOKING|THANKYOU|THANK YOU|one.two
OUR STAFF ARE HERE TO HELP. YOUR IN SAFE HANDS|YOUR|YOU'RE|hom.your
SEPERATE BINS FOR GLASS AND PAPER|SEPERATE|SEPARATE|trk.words
DEFINATELY THE BEST COFFEE IN TOWN|DEFINATELY|DEFINITELY|end.ly
ACCOMODATION AVAILABLE. ASK INSIDE|ACCOMODATION|ACCOMMODATION|dbl.words
PLEASE WAIT HERE UNTILL YOU ARE CALLED|UNTILL|UNTIL|dbl.single
VEGTABLE SOUP WITH FRESH BREAD|VEGTABLE|VEGETABLE|trk.sound
WHO'S COAT IS THIS? ASK AT RECEPTION|WHO'S|WHOSE|hom.whose
CHILDRENS' MENU AVAILABLE|CHILDRENS'|CHILDREN'S|apo.plposs
THE LIBARY CLOSES AT SIX|LIBARY|LIBRARY|trk.sound
OPEN ALL DAY WENSDAY|WENSDAY|WEDNESDAY|sil.other
PLEASE RECIEVE YOUR TICKET BEFORE YOU BOARD|RECIEVE|RECEIVE|ie.rule
BUSSINESS HOURS: NINE TO FIVE|BUSSINESS|BUSINESS|suf.ytoi
YOU COULD OF WON A HOLIDAY. ENTER TODAY|OF|HAVE|hom.have
FRESH POTATOS AND TOMATOES|POTATOS|POTATOES|plu.o
`;
export const SIGNS = S.trim().split("\n").map((l) => { const [t, bad, ok, r] = l.split("|"); return { t, bad, ok, r }; });

// Are both correct? [a, b, answer: 0 = only a, 1 = only b, 2 = both, note]
export const BOTH = [
  ["learnt", "learned", 2, "Both are correct. Learnt is more common in British English; learned is used everywhere."],
  ["spelt", "spelled", 2, "Both are correct. Spelt is mainly British; spelled is used everywhere."],
  ["judgement", "judgment", 2, "Both are correct. Judgment is the usual American spelling and the one used in law."],
  ["OK", "okay", 2, "Both are correct. The only mistake is “ok” in lower case."],
  ["grey", "gray", 2, "Both are correct: grey in British English, gray in American English."],
  ["adviser", "advisor", 2, "Both are correct. Dictionaries list both spellings."],
  ["among", "amongst", 2, "Both are correct. Amongst is more formal and more British."],
  ["towards", "toward", 2, "Both are correct: towards in British English, toward in American English."],
  ["dreamt", "dreamed", 2, "Both are correct."],
  ["burnt", "burned", 2, "Both are correct as the past of burn."],
  ["enquiry", "inquiry", 2, "Both are correct. In British English an inquiry is often a formal investigation."],
  ["a lot", "alot", 0, "A lot is always two words."],
  ["definitely", "definately", 0, "Definitely has “finite” inside it."],
  ["could have", "could of", 0, "It is always could have. “Could of” is how could've sounds."],
  ["separate", "seperate", 0, "There is “a rat” in separate."],
  ["cannot", "can not", 2, "Both exist, but cannot is the normal form. “Can not” is used only for emphasis."],
  ["thank you", "thankyou", 0, "Thank you is two words."],
  ["no one", "noone", 0, "No one is two words."],
  ["all right", "allright", 0, "“Allright” does not exist. All right is always safe."],
  ["until", "untill", 0, "Until has one l."],
  ["yoghurt", "yogurt", 2, "Both are correct. Yogurt is the usual American spelling."],
  ["ageing", "aging", 2, "Both are correct: ageing in British English, aging in American English."],
  ["doughnut", "donut", 2, "Both are found in dictionaries. Doughnut is the traditional spelling."],
  ["whisky", "whiskey", 2, "Both are correct: whisky from Scotland, whiskey from Ireland and the United States."],
  ["tomorrow", "tommorow", 0, "Tomorrow has one m and two r's."],
  ["weird", "wierd", 0, "Weird breaks the “i before e” rule."],
  ["focused", "focussed", 2, "Both are correct. Focused is far more common."],
  ["leapt", "leaped", 2, "Both are correct."],
  ["truely", "truly", 1, "Truly drops the e of true."],
  ["arguement", "argument", 1, "Argument drops the e of argue."],
  ["goverment", "government", 1, "Government has the n of govern."],
  ["occured", "occurred", 1, "Occurred doubles the r: the stress is on the last syllable of occur."],
  ["recieve", "receive", 1, "After c, the “ee” sound is spelled ei."],
  ["wich", "which", 1, "Which begins with wh, like what, when and where."],
];

// British and American spellings: [British, American]
export const UKUS = [
  ["colour", "color"], ["favourite", "favorite"], ["neighbour", "neighbor"], ["honour", "honor"], ["humour", "humor"], ["behaviour", "behavior"], ["flavour", "flavor"], ["labour", "labor"], ["rumour", "rumor"], ["harbour", "harbor"],
  ["centre", "center"], ["theatre", "theater"], ["metre", "meter"], ["litre", "liter"], ["fibre", "fiber"],
  ["realise", "realize"], ["organise", "organize"], ["recognise", "recognize"], ["apologise", "apologize"], ["analyse", "analyze"],
  ["travelling", "traveling"], ["cancelled", "canceled"], ["jewellery", "jewelry"], ["marvellous", "marvelous"], ["counsellor", "counselor"],
  ["defence", "defense"], ["licence", "license"], ["offence", "offense"], ["catalogue", "catalog"], ["dialogue", "dialog"],
  ["programme", "program"], ["cheque", "check"], ["tyre", "tire"], ["pyjamas", "pajamas"], ["aluminium", "aluminum"], ["plough", "plow"], ["sceptical", "skeptical"], ["mum", "mom"], ["maths", "math"], ["storey", "story"], ["kerb", "curb"], ["skilful", "skillful"], ["enrol", "enroll"], ["fulfil", "fulfill"],
];

// The comma (or other mark) that changes the meaning.
export const COMMAS = [
  { q: "You are calling your grandmother to the table.", ops: ["Let's eat, Grandma.", "Let's eat Grandma."], why: "The comma separates the person you are talking to. Without it, Grandma is what you eat.", r: "pun.comma" },
  { q: "You enjoy three things: cooking, your family and your dog.", ops: ["I love cooking, my family and my dog.", "I love cooking my family and my dog."], why: "Without the comma, you cook your family and your dog.", r: "pun.comma" },
  { q: "You are telling Tom that it is time to leave.", ops: ["It's time to go, Tom.", "It's time to go Tom."], why: "A comma goes before the name of the person you are speaking to.", r: "pun.comma" },
  { q: "You are asking the children to stop and then clap.", ops: ["Stop, clap and smile.", "Stop clap and smile."], why: "Commas separate the items in a list of actions.", r: "pun.comma" },
  { q: "You do not know the answer, and you say so to Sarah.", ops: ["I don't know, Sarah.", "I don't know Sarah."], why: "Without the comma, you are saying you have never met Sarah.", r: "pun.comma" },
  { q: "The sign should tell drivers to go slowly because children are crossing.", ops: ["Slow, children crossing.", "Slow children crossing."], why: "Without the comma, the sign describes slow children.", r: "pun.comma" },
  { q: "You want two complete sentences joined correctly.", ops: ["I was tired, so I went to bed.", "I was tired, I went to bed."], why: "A comma alone cannot join two complete sentences. Add so, and or but, or use a full stop.", r: "pun.splice" },
  { q: "You want two complete sentences joined correctly.", ops: ["It was late; we went home.", "It was late, we went home."], why: "A semicolon can join two complete sentences. A comma cannot.", r: "pun.splice" },
  { q: "You want two complete sentences joined correctly.", ops: ["She loves football, but he prefers tennis.", "She loves football, he prefers tennis."], why: "Two complete sentences need a joining word after the comma.", r: "pun.splice" },
  { q: "You want correct punctuation at the end.", ops: ["She asked where the station was.", "She asked where the station was?"], why: "A reported question is a statement: it ends with a full stop.", r: "pun.end" },
  { q: "You want correct punctuation at the end.", ops: ["Where is the station?", "Where is the station."], why: "A direct question ends with a question mark.", r: "pun.end" },
  { q: "You want correct punctuation at the end.", ops: ["I wonder what time it is.", "I wonder what time it is?"], why: "“I wonder” makes it a statement, not a direct question.", r: "pun.end" },
  { q: "You are thanking your father.", ops: ["Thanks, Dad.", "Thanks dad."], why: "Use a comma before the name, and a capital because Dad is used as a name.", r: "pun.comma" },
];

// Is it the same? [a, b, same, why]
export const SAME = [
  ["A woman, without her man, is nothing.", "A woman: without her, man is nothing.", false, "The punctuation changes who is nothing without whom."],
  ["I'm sorry I love you.", "I'm sorry; I love you.", false, "In the first you regret loving. In the second you say sorry and then say you love."],
  ["The teacher's books are here.", "The teachers' books are here.", false, "One teacher in the first sentence, several teachers in the second."],
  ["My brother who lives in Leeds is a vet.", "My brother, who lives in Leeds, is a vet.", false, "Without commas, you have several brothers and mean the one in Leeds. With commas, you have one brother."],
  ["I learnt it at school.", "I learned it at school.", true, "Learnt and learned are both correct past forms."],
  ["She can not come.", "She cannot come.", true, "Same meaning. Cannot is the usual form."],
  ["We meet every day.", "We meet everyday.", false, "Only the first is correct. Everyday, one word, is an adjective: everyday life."],
  ["It's time to eat, children.", "It's time to eat children.", false, "The comma shows you are talking to the children, not eating them."],
  ["He walked towards the door.", "He walked toward the door.", true, "Towards and toward mean the same."],
  ["The dog's dinner is ready.", "The dogs' dinner is ready.", false, "One dog in the first sentence, more than one in the second."],
  ["You're dinner.", "Your dinner.", false, "The first says that you are the dinner."],
  ["Let's eat out tonight.", "Lets eat out tonight.", false, "Only the first is correct: let's is short for let us."],
  ["I like grey skies.", "I like gray skies.", true, "Grey is the British spelling and gray the American one."],
  ["Who's shoes are these?", "Whose shoes are these?", false, "Only the second is correct: whose asks about the owner."],
  ["No more dogs, please.", "No, more dogs please.", false, "The first asks for the dogs to stop. The second asks for more of them."],
  ["The panda eats shoots and leaves.", "The panda eats, shoots and leaves.", false, "With the comma, the panda has a meal, fires a gun and goes."],
];

// Plurals: singular | plural | wrong[/wrong] | rule
const PL = `box|boxes|boxs|plu.s
church|churches|churchs|plu.s
fox|foxes|foxs|plu.s
dish|dishes|dishs|plu.s
watch|watches|watchs|plu.s
bus|buses|buss/bus's|plu.s
glass|glasses|glass's/glasss|plu.s
quiz|quizzes|quizes/quizs|plu.s
baby|babies|babys/babyes|plu.y
city|cities|citys/cityes|plu.y
party|parties|partys/partyes|plu.y
story|stories|storys/storyes|plu.y
country|countries|countrys/countryes|plu.y
family|families|familys/familyes|plu.y
enemy|enemies|enemys/enemyes|plu.y
puppy|puppies|puppys/puppyes|plu.y
day|days|daies/dayes|plu.y
key|keys|kies/keyes|plu.y
monkey|monkeys|monkies/monkeyes|plu.y
valley|valleys|vallies/valleyes|plu.y
journey|journeys|journies/journeyes|plu.y
toy|toys|toies/toyes|plu.y
chimney|chimneys|chimnies|plu.y
donkey|donkeys|donkies|plu.y
knife|knives|knifes/knivs|plu.f
leaf|leaves|leafs/leafes|plu.f
wolf|wolves|wolfs/wolfes|plu.f
life|lives|lifes/livs|plu.f
wife|wives|wifes/wivs|plu.f
shelf|shelves|shelfs/shelfes|plu.f
half|halves|halfs/halfes|plu.f
loaf|loaves|loafs/loafes|plu.f
thief|thieves|thiefs/theives|plu.f
chief|chiefs|chieves/chiefes|plu.f
cliff|cliffs|clives/cliffes|plu.f
belief|beliefs|believes/beleifs|plu.f
potato|potatoes|potatos/potato's|plu.o
tomato|tomatoes|tomatos/tomato's|plu.o
hero|heroes|heros/hero's|plu.o
echo|echoes|echos/echo's|plu.o
photo|photos|photoes/photo's|plu.o
piano|pianos|pianoes/piano's|plu.o
video|videos|videoes/video's|plu.o
radio|radios|radioes/radio's|plu.o
kangaroo|kangaroos|kangarooes/kangaroo's|plu.o
child|children|childs/childrens|plu.irr
woman|women|womans/womens|plu.irr
man|men|mans/mens|plu.irr
tooth|teeth|tooths/teeths|plu.irr
foot|feet|foots/feets|plu.irr
mouse|mice|mouses/mices|plu.irr
goose|geese|gooses/geeses|plu.irr
sheep|sheep|sheeps/sheepes|plu.irr
deer|deer|deers/deeres|plu.irr
ox|oxen|oxes/oxs|plu.irr
crisis|crises|crisises/crisis's|plu.irr
criterion|criteria|criterions/criterias|plu.irr
phenomenon|phenomena|phenomenons/phenomenas|plu.irr
analysis|analyses|analysises/analysis's|plu.irr
mother-in-law|mothers-in-law|mother-in-laws/mothers-in-laws|plu.irr
passer-by|passers-by|passer-bys/passers-bys|plu.irr`;
export const PLURALS = PL.split("\n").map((l) => { const [s, p, bad, r] = l.split("|"); return { s, p, bad: bad.split("/"), r }; });

// Adding an ending: base | ending | result | wrong[/wrong] | rule
const SU = `begin|ing|beginning|begining/beginng|suf.double
stop|ed|stopped|stoped/stopt|suf.double
run|ing|running|runing/runnning|suf.double
occur|ed|occurred|occured/ocurred|suf.double
refer|ed|referred|refered/reffered|suf.double
prefer|ed|preferred|prefered/preffered|suf.double
forget|ing|forgetting|forgeting/forgettting|suf.double
admit|ed|admitted|admited/addmitted|suf.double
big|er|bigger|biger/biggar|suf.double
swim|ing|swimming|swiming/swimmming|suf.double
open|ed|opened|openned/opend|suf.double
visit|ed|visited|visitted/visitid|suf.double
listen|ing|listening|listenning/listning|suf.double
happen|ed|happened|happenned/happend|suf.double
offer|ed|offered|offerred/offerd|suf.double
rain|ing|raining|rainning/rainin|suf.double
make|ing|making|makeing/makking|suf.drope
hope|ing|hoping|hopeing/hopping|suf.drope
write|ing|writing|writeing/writting|suf.drope
come|ing|coming|comeing/comming|suf.drope
fame|ous|famous|fameous/famus|suf.drope
argue|ment|argument|arguement/argumant|suf.drope
true|ly|truly|truely/truley|suf.drope
nine|th|ninth|nineth/ninthe|suf.drope
excite|ment|excitement|excitment/exitement|suf.drope
love|ly|lovely|lovly/lovley|suf.drope
hope|ful|hopeful|hopful/hopefull|suf.drope
notice|able|noticeable|noticable/noticible|suf.drope
courage|ous|courageous|couragous/couragious|suf.drope
safe|ty|safety|safty/saftey|suf.drope
die|ing|dying|dieing/diing|suf.drope
happy|ness|happiness|happyness/hapiness|suf.ytoi
try|ed|tried|tryed/tride|suf.ytoi
carry|ed|carried|carryed/caried|suf.ytoi
easy|er|easier|easyer/easyier|suf.ytoi
study|ing|studying|studing/studiing|suf.ytoi
play|ed|played|plaied/playd|suf.ytoi
enjoy|ed|enjoyed|enjoied/enjoyd|suf.ytoi
lucky|ly|luckily|luckyly/luckilly|suf.ytoi
beauty|ful|beautiful|beautyful/beautifull|suf.ytoi
rely|able|reliable|relyable/reliible|suf.ytoi
marry|age|marriage|marryage/marrige|suf.ytoi
lonely|ness|loneliness|lonelyness/lonliness|suf.ytoi
care|ful|careful|carefull/carful|end.ful
careful|ly|carefully|carefuly/carefullly|end.ful
success|ful|successful|successfull/succesful|end.ful
definite|ly|definitely|definitly/definately|end.ly
complete|ly|completely|completly/compleatly|end.ly
basic|ly|basically|basicly/basicaly|end.ly
whole|ly|wholly|wholely/wholy|end.ly
happy|ly|happily|happyly/happilly|end.ly
comfort|able|comfortable|comfortible/comfertable|end.able`;
export const SUFFIX = SU.split("\n").map((l) => { const [b, e, ok, bad, r] = l.split("|"); return { b, e, ok, bad: bad.split("/"), r }; });

// Capital letters: [right, wrong, rule, why]
export const CAPS = [
  ["See you on Monday.", "See you on monday.", "cap.proper", "Days of the week always take a capital."],
  ["My birthday is in April.", "My birthday is in april.", "cap.proper", "Months always take a capital."],
  ["She speaks French and Spanish.", "She speaks french and spanish.", "cap.proper", "Languages always take a capital."],
  ["I think I left it at home.", "I think i left it at home.", "cap.proper", "The word I is always a capital."],
  ["We flew to Paris in June.", "We flew to paris in June.", "cap.proper", "Names of places take a capital."],
  ["He has an Italian car.", "He has an italian car.", "cap.proper", "Nationalities take a capital, even as adjectives."],
  ["I have English after lunch.", "I have english after lunch.", "cap.proper", "English is a language, so it takes a capital even as a school subject."],
  ["We went skiing last winter.", "We went skiing last Winter.", "cap.not", "Seasons do not take a capital."],
  ["I love history and physics.", "I love History and Physics.", "cap.not", "School subjects that are not languages do not take a capital."],
  ["My aunt is a nurse.", "My Aunt is a nurse.", "cap.not", "After my, aunt is an ordinary word and needs no capital."],
  ["Thanks, Dad.", "Thanks, dad.", "cap.proper", "Here Dad is used as a name, so it takes a capital."],
  ["It gets cold in the north of the country.", "It gets cold in the North of the country.", "cap.not", "A compass direction is not a name."],
  ["We met on Christmas Day.", "We met on christmas day.", "cap.proper", "Names of festivals take a capital."],
  ["I read it in The Times.", "I read it in the times.", "cap.proper", "Titles of newspapers take capitals."],
  ["The River Thames runs through London.", "The river thames runs through London.", "cap.proper", "Names of rivers take capitals."],
  ["She studies biology at university.", "She studies Biology at University.", "cap.not", "Neither the subject nor the word university needs a capital here."],
  ["The best season is autumn.", "The best season is Autumn.", "cap.not", "Seasons do not take a capital."],
  ["We have a meeting next Tuesday.", "We have a Meeting next Tuesday.", "cap.not", "Only the day takes a capital."],
  ["He was born in the United States.", "He was born in the united states.", "cap.proper", "Names of countries take capitals."],
  ["Queen Victoria reigned for sixty-three years.", "queen Victoria reigned for sixty-three years.", "cap.proper", "A title before a name takes a capital."],
  ["Are you coming on Saturday, Grandma?", "Are you coming on saturday, grandma?", "cap.proper", "The day takes a capital, and so does Grandma when it is used as a name."],
  ["I am learning German this summer.", "I am learning german this Summer.", "cap.proper", "The language takes a capital; the season does not."],
];

// Which letter is silent? [word, index of silent letter]
export const SILENT = [
  ["knife", 0], ["knee", 0], ["write", 0], ["wrong", 0], ["wrist", 0], ["climb", 4], ["thumb", 4], ["comb", 3], ["lamb", 3], ["debt", 2], ["doubt", 3], ["subtle", 2],
  ["sign", 2], ["listen", 3], ["castle", 3], ["autumn", 5], ["column", 5], ["island", 1], ["answer", 3], ["sword", 1], ["hour", 0], ["honest", 0], ["ghost", 1], ["rhyme", 1], ["salmon", 2], ["half", 2], ["calm", 2],
  ["receipt", 5], ["fasten", 3], ["muscle", 3], ["scissors", 1], ["plumber", 4], ["mortgage", 3], ["design", 4], ["foreign", 5], ["Wednesday", 2], ["handsome", 3],
];

// What does it mean? [word, meaning, twin, twin's meaning]
export const MEANING = [
  ["stationary", "not moving", "stationery", "paper, pens and envelopes"],
  ["principal", "the head of a school; main", "principle", "a rule or belief"],
  ["complement", "something that completes", "compliment", "a kind remark"],
  ["dessert", "the sweet course of a meal", "desert", "a dry, sandy region"],
  ["brake", "what stops a car", "break", "to smash; a pause"],
  ["aloud", "in a voice that can be heard", "allowed", "permitted"],
  ["bare", "uncovered", "bear", "a large animal; to put up with"],
  ["peace", "the absence of war", "piece", "a part of something"],
  ["waist", "the middle of the body", "waste", "to use carelessly; rubbish"],
  ["weather", "rain, sun and wind", "whether", "if"],
  ["affect", "to change something", "effect", "a result"],
  ["accept", "to receive or agree", "except", "leaving out"],
  ["loose", "not tight", "lose", "to fail to keep or win"],
  ["advice", "a suggestion (noun)", "advise", "to suggest (verb)"],
  ["breath", "the air you take in (noun)", "breathe", "to take in air (verb)"],
  ["quiet", "making little noise", "quite", "fairly; completely"],
  ["coarse", "rough", "course", "a series of lessons; a direction"],
  ["heal", "to get better", "heel", "the back of the foot"],
  ["steal", "to take what is not yours", "steel", "a strong metal"],
  ["flour", "powder used to make bread", "flower", "the coloured part of a plant"],
  ["sight", "the ability to see", "site", "a place"],
  ["pray", "to speak to a god", "prey", "an animal that is hunted"],
  ["duel", "a fight between two people", "dual", "having two parts"],
  ["cereal", "a breakfast food made from grain", "serial", "a story told in parts"],
  ["currant", "a small dried fruit", "current", "happening now; a flow"],
  ["lightning", "a flash in the sky during a storm", "lightening", "making lighter"],
  ["personnel", "the staff of a company", "personal", "private; your own"],
  ["dairy", "milk products", "diary", "a book for daily notes"],
  ["angel", "a heavenly messenger", "angle", "the space between two lines"],
  ["rein", "a strap for guiding a horse", "reign", "the rule of a king or queen"],
  ["sole", "the bottom of a foot; only", "soul", "the spirit of a person"],
];

// Messages: [context, text, wrong token or "", right form, rule]
export const MESSAGES = [
  ["Your date", "Your really funny, you know that?", "Your", "You're", "hom.your"],
  ["Your date", "I had a great time tonight. Same again next week?", "", "", ""],
  ["Your date", "Their is a new pizza place we should try.", "Their", "There", "hom.their"],
  ["Your date", "I should of kissed you.", "of", "have", "hom.have"],
  ["Your date", "You looked beautiful tonight.", "", "", ""],
  ["Your date", "Its been ages since I laughed that much.", "Its", "It's", "hom.its"],
  ["Your date", "I definately want to see you again.", "definately", "definitely", "end.ly"],
  ["Your date", "Whose turn is it to choose the film?", "", "", ""],
  ["Your boss", "Please send me the report by tomorrow morning.", "", "", ""],
  ["Your boss", "We need to discuss you're performance.", "you're", "your", "hom.your"],
  ["Your boss", "The meeting has been moved to Wensday.", "Wensday", "Wednesday", "sil.other"],
  ["Your boss", "Thank you for your patience. I really appreciate it.", "", "", ""],
  ["Your boss", "This will not effect your salary.", "effect", "affect", "hom.affect"],
  ["Your boss", "Please except my apologies for the delay.", "except", "accept", "hom.accept"],
  ["Your boss", "I will be out of the office untill Friday.", "untill", "until", "dbl.single"],
  ["Your boss", "Could you recommend a good restaurant for the client dinner?", "", "", ""],
  ["Your boss", "We have recieved your application.", "recieved", "received", "ie.rule"],
  ["Group chat", "Who's bringing the drinks?", "", "", ""],
  ["Group chat", "I'm to tired to come out tonight.", "to", "too", "hom.to"],
  ["Group chat", "Alot of people are coming, apparently.", "Alot", "A lot", "one.two"],
  ["Group chat", "We're leaving at eight. Don't be late.", "", "", ""],
  ["Group chat", "Lets meet outside the cinema.", "Lets", "Let's", "apo.contr"],
  ["Group chat", "Tom's party was better then mine.", "then", "than", "hom.then"],
  ["Group chat", "I can't find my keys anywhere.", "", "", ""],
  ["Group chat", "Did anyone loose a black scarf last night?", "loose", "lose", "hom.lose"],
  ["Group chat", "See you tommorow, everyone.", "tommorow", "tomorrow", "dbl.words"],
  ["Email", "I look forward to hearing from you.", "", "", ""],
  ["Email", "Please find attached the seperate invoices.", "seperate", "separate", "trk.words"],
  ["Email", "I would be greatful for a quick reply.", "greatful", "grateful", "end.ful"],
  ["Email", "Unfortunately, the item is out of stock.", "", "", ""],
  ["Email", "We apologise for any inconvenience this may of caused.", "of", "have", "hom.have"],
  ["Email", "Yours sincerly, Anna Reed", "sincerly", "sincerely", "end.ly"],
];

// Who is right? [question, A says, B says, who (0/1), why, rule]
export const ARGUE = [
  ["Is “alot” a word?", "Yes, everyone writes it.", "No, it is always two words: a lot.", 1, "A lot is two words, like a little.", "one.two"],
  ["“Could of” or “could have”?", "Could have. “Could of” is just how could've sounds.", "Both are fine these days.", 0, "After could, should and would, the verb is have.", "hom.have"],
  ["Does “its” ever take an apostrophe when it shows possession?", "Yes: the dog wagged it's tail.", "No: it's only means it is or it has.", 1, "Possessive its has no apostrophe, like his and hers.", "hom.its"],
  ["Is it “definately” or “definitely”?", "Definitely. It has “finite” inside it.", "Definately. You can hear the a.", 0, "Definitely comes from definite.", "end.ly"],
  ["Do you write “apple's” for more than one apple?", "Yes, the apostrophe shows the plural.", "No, a plural never needs an apostrophe.", 1, "Apostrophes show possession or missing letters, never a simple plural.", "apo.noplural"],
  ["“Less people” or “fewer people”?", "Fewer people, because you can count them.", "Less people. Fewer sounds old-fashioned.", 0, "Fewer for things you can count; less for things you cannot.", ""],
  ["Is “gray” a spelling mistake?", "Yes, it is always grey.", "No, gray is the American spelling.", 1, "Both are correct: grey in Britain, gray in America.", ""],
  ["Does “weird” follow “i before e”?", "Yes, so it is “wierd”.", "No, weird is one of the exceptions.", 1, "Weird is spelled ei.", "ie.exc"],
  ["“Whose” or “who's” in “___ phone is ringing?”", "Whose: it asks about the owner.", "Who's: it has an apostrophe, so it is possessive.", 0, "Who's is only who is or who has.", "hom.whose"],
  ["How many c's and m's in “accommodate”?", "Two c's and one m.", "Two c's and two m's.", 1, "Accommodate has room for two of each.", "dbl.words"],
  ["Is it “seperate” or “separate”?", "Separate. There is “a rat” in it.", "Seperate, with three e's.", 0, "Separate: e, a, a, e.", "trk.words"],
  ["Is “learnt” wrong?", "Yes, the only past form is learned.", "No, learnt and learned are both correct.", 1, "Learnt is common in British English.", ""],
  ["Does “a teachers' meeting” need that apostrophe after the s?", "Yes, the meeting belongs to several teachers.", "No, it should be teacher's.", 0, "Several owners ending in s: the apostrophe goes after the s.", "apo.plposs"],
  ["“Everyday” or “every day” in “I run ___”?", "Everyday, one word.", "Every day, two words.", 1, "Everyday is an adjective: everyday clothes.", "one.mean"],
];

// Three sentences, one is perfect: [right, wrong, wrong, rule]
export const TRIPLE = [
  ["They're leaving their bags over there.", "Their leaving they're bags over there.", "There leaving their bags over they're.", "hom.their"],
  ["It's a shame the dog hurt its paw.", "Its a shame the dog hurt it's paw.", "It's a shame the dog hurt it's paw.", "hom.its"],
  ["You're going to lose your keys.", "Your going to lose you're keys.", "You're going to loose your keys.", "hom.your"],
  ["I would have come if you had asked.", "I would of come if you had asked.", "I would have came if you had asked.", "hom.have"],
  ["The children's coats are in the teachers' room.", "The childrens' coats are in the teacher's room.", "The childrens coats are in the teachers room.", "apo.plposs"],
  ["We definitely need a separate room.", "We definately need a separate room.", "We definitely need a seperate room.", "trk.words"],
  ["She has more experience than I do.", "She has more experiance than I do.", "She has more experience then I do.", "hom.then"],
  ["Whose idea was it to go there?", "Who's idea was it to go there?", "Whose idea was it to go their?", "hom.whose"],
  ["The weather will affect our plans.", "The whether will affect our plans.", "The weather will effect our plans.", "hom.affect"],
  ["I received a lot of messages yesterday.", "I recieved a lot of messages yesterday.", "I received alot of messages yesterday.", "ie.rule"],
  ["Tomorrow is the beginning of the holidays.", "Tommorow is the beginning of the holidays.", "Tomorrow is the begining of the holidays.", "dbl.words"],
  ["Everyone except Tom has accepted the invitation.", "Everyone accept Tom has excepted the invitation.", "Everyone except Tom has excepted the invitation.", "hom.accept"],
  ["Let's meet on Wednesday in front of the library.", "Lets meet on Wednesday in front of the library.", "Let's meet on Wednesday infront of the library.", "one.two"],
  ["It's too late to go to the shops.", "It's to late to go to the shops.", "Its too late to go to the shops.", "hom.to"],
  ["The two heroes ate potatoes and tomatoes.", "The two heros ate potatoes and tomatoes.", "The two heroes ate potatos and tomatoes.", "plu.o"],
  ["I believe my friend is truly sorry.", "I beleive my friend is truly sorry.", "I believe my friend is truely sorry.", "ie.rule"],
];

// Mnemonics worth sharing: [word, trick]
export const TRICKS = [
  ["separate", "There is “a rat” in sep-a-rat-e."],
  ["necessary", "One collar, two sleeves: one c, two s's."],
  ["accommodate", "It is big enough to accommodate two c's and two m's."],
  ["definitely", "It has “finite” in the middle."],
  ["believe", "Never believe a lie: be-lie-ve."],
  ["piece", "A piece of pie."],
  ["friend", "A friend is there to the end: fri-end."],
  ["stationery", "E for envelope: stationery is paper."],
  ["dessert", "Two s's, because you always want seconds."],
  ["rhythm", "Rhythm Helps Your Two Hips Move."],
  ["because", "Big Elephants Can Always Understand Small Elephants."],
  ["island", "An island “is land” surrounded by water."],
  ["hear", "You hear with your ear."],
  ["here", "Here, there and where all have “here” in them: they are places."],
  ["principal", "The principal is your pal."],
  ["weird", "“We” are weird: it starts with we."],
  ["embarrass", "You go Really Red And Smile Shyly: two r's, two s's."],
  ["cemetery", "Three e's, as in “eee!”, the scream you hear there."],
  ["calendar", "A calendar has days: it ends in -dar."],
  ["grammar", "Bad grammar will “mar” your writing: it ends in -mar."],
  ["tomorrow", "Tom or row: one m, two r's."],
  ["together", "To get her: to-get-her."],
  ["business", "There is a “bus” and an “i” in business."],
  ["lose", "Lose has lost an o."],
  ["affect", "A for action: to affect is a verb."],
  ["said", "Sally Ann Is Dancing."],
  ["conscience", "Con-science: it has “science” inside."],
  ["desert", "The Sahara has one s, like desert."],
  ["special", "The CIA have special agents: spe-cia-l."],
  ["knowledge", "You “know” the “ledge”: know-ledge."],
];

// Short forms: [full, short, wrong, wrong]
export const SHORT = [
  ["will not", "won't", "willn't", "wo'nt"], ["do not", "don't", "do'nt", "dont"], ["cannot", "can't", "ca'nt", "cant"], ["I am", "I'm", "Im", "I'am"], ["they are", "they're", "theyr'e", "there"], ["you are", "you're", "your", "youre"],
  ["it is", "it's", "its", "its'"], ["should have", "should've", "should of", "shouldv'e"], ["would not", "wouldn't", "would'nt", "wouldnt"], ["let us", "let's", "lets", "lets'"], ["who is", "who's", "whose", "whos"], ["we have", "we've", "weve", "we'have"],
  ["she will", "she'll", "shell", "she'l"], ["is not", "isn't", "is'nt", "isnt"], ["they have", "they've", "theyve", "they'have"], ["does not", "doesn't", "does'nt", "dosen't"], ["I would", "I'd", "Id", "I'ld"], ["shall not", "shan't", "sha'nt", "shalln't"],
];
// Irregular past forms: [verb, past, wrong, wrong]
export const PAST = [
  ["pay", "paid", "payed", "paied"], ["say", "said", "sayed", "sed"], ["lay", "laid", "layed", "lade"], ["lead", "led", "lead", "leaded"], ["choose", "chose", "choosed", "choze"], ["catch", "caught", "catched", "cought"],
  ["teach", "taught", "teached", "tought"], ["buy", "bought", "buyed", "baught"], ["bring", "brought", "brang", "braught"], ["think", "thought", "thinked", "thort"], ["write", "wrote", "writed", "wroat"], ["lose", "lost", "losed", "loosed"],
  ["mean", "meant", "ment", "meaned"], ["hear", "heard", "heared", "herd"], ["build", "built", "builded", "bilt"], ["feel", "felt", "feeled", "fealt"], ["fly", "flew", "flied", "flue"], ["throw", "threw", "throwed", "through"],
  ["know", "knew", "knowed", "new"], ["grow", "grew", "growed", "grue"], ["fight", "fought", "fighted", "faught"], ["seek", "sought", "seeked", "saught"], ["sleep", "slept", "sleeped", "sleept"], ["keep", "kept", "keeped", "keept"],
  ["break", "broke", "breaked", "brake"], ["begin", "began", "beginned", "begun"], ["swim", "swam", "swimmed", "swum"], ["read", "read", "red", "readed"],
];
// True or false? [statement, true?, why, rule]
export const TRUEFALSE = [
  ["“It's” can mean “belonging to it”.", false, "It's only ever means it is or it has. The possessive is its.", "hom.its"],
  ["“A lot” is always two words.", true, "A lot, like a little.", "one.two"],
  ["Every English word follows “i before e, except after c”.", false, "Weird, seize, science and many others do not.", "ie.exc"],
  ["Only three common words end in -ceed.", true, "Succeed, proceed and exceed.", "end.cede"],
  ["The plural of “photo” is “photoes”.", false, "It is photos. Potatoes and tomatoes take -es, but photos does not.", "plu.o"],
  ["“Could of” is correct in informal writing.", false, "It is always could have, or could've.", "hom.have"],
  ["“Separate” has two a's.", true, "Sep-a-r-a-te: there is “a rat” in it.", "trk.words"],
  ["Seasons are written with a capital letter.", false, "Spring, summer, autumn and winter take no capital.", "cap.not"],
  ["“Accommodate” has two c's and two m's.", true, "It has room for two of each.", "dbl.words"],
  ["The ending -full has two l's, as in “carefull”.", false, "The ending is -ful, with one l: careful.", "end.ful"],
  ["“Cannot” is normally written as one word.", true, "Cannot is the usual form.", "one.one"],
  ["“Definately” is an accepted spelling.", false, "It is definitely, from definite.", "end.ly"],
  ["Languages take a capital letter even as school subjects.", true, "English, French and Spanish always take a capital.", "cap.proper"],
  ["“Whose” is short for “who is”.", false, "Who's is short for who is. Whose shows possession.", "hom.whose"],
  ["“Truly” keeps the e of “true”.", false, "Truly drops the e.", "end.ly"],
  ["The plural of “child” is “childs”.", false, "It is children.", "plu.irr"],
  ["A comma on its own can join two complete sentences.", false, "That is a comma splice. Use a full stop, a semicolon or a joining word.", "pun.splice"],
  ["“Until” has one l.", true, "Until has one l, although till has two.", "dbl.single"],
  ["“Grammar” ends in -ar.", true, "Bad grammar will mar your writing.", "end.er"],
  ["“Tomorrow” has two m's.", false, "One m, two r's: tom-or-row.", "dbl.words"],
];
// Definition first, then the spelling: [definition, word, wrong, wrong]
export const DEFINE = [
  ["A place where the dead are buried", "cemetery", "cemetary", "cematery"], ["A table of the days and months of the year", "calendar", "calender", "calandar"], ["Feeling awkward and ashamed", "embarrassed", "embarassed", "embarrased"],
  ["A regular repeated pattern of beats", "rhythm", "rythm", "rhythym"], ["A person who works with you", "colleague", "collegue", "colleauge"], ["A line of people waiting", "queue", "que", "queu"],
  ["A place where you pay to eat", "restaurant", "restaraunt", "resturant"], ["A special right that few people have", "privilege", "priviledge", "privelege"], ["The inner sense of right and wrong", "conscience", "concience", "conscence"],
  ["Awake and aware", "conscious", "concious", "consious"], ["A flash of light in a storm", "lightning", "lightening", "lightnin"], ["Something that annoys you", "nuisance", "nusance", "nuisence"],
  ["To convince someone", "persuade", "pursuade", "perswade"], ["A list of questions for a survey", "questionnaire", "questionaire", "questionnair"], ["A plan of times and events", "schedule", "shedule", "scedule"],
  ["The opposite of professional", "amateur", "amature", "amatuer"], ["Very strange", "bizarre", "bizzare", "bizare"], ["The people who rule a country", "government", "goverment", "govenment"],
  ["Something you keep to remember a place", "souvenir", "souvenier", "suvenir"], ["A person who starts a business", "entrepreneur", "entrepeneur", "enterpreneur"], ["Happening now and then", "occasional", "occassional", "ocasional"],
  ["Not needed", "unnecessary", "unecessary", "unneccessary"], ["The second month of the year", "February", "Febuary", "Feburary"], ["A room where scientists work", "laboratory", "labratory", "laboratery"],
];
