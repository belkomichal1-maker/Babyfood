"""Generuje www/js/data/foods.js.

Nutričné hodnoty: USDA National Nutrient Database for Standard Reference, Release 28 (2015),
súbor ABBREV.txt (balík npm fda-nutrient-database 1.0.2). Hodnoty SR28 sú v FoodData Central
dostupné ako "SR Legacy". Každá potravina nesie NDB číslo, aby bola dohľadateľná.

Použitie: python3 -I gen_foods.py <cesta k ABBREV.txt> <výstupný .js>
"""
import json, sys

ABBREV, OUT = sys.argv[1], sys.argv[2]

# stĺpce ABBREV.txt (SR28 dokumentácia)
COLS = {
    'water': 2, 'kcal': 3, 'protein': 4, 'fat': 5, 'carbs': 7, 'fiber': 8, 'sugar': 9,
    'ca': 10, 'fe': 11, 'mg': 12, 'k': 14, 'na': 15, 'zn': 16, 'vitC': 20,
    'folate': 29, 'b12': 31, 'vitA': 33, 'vitD': 41,
}
rows = {}
for line in open(ABBREV, encoding='latin-1'):
    f = line.rstrip('\r\n').split('^')
    ndb = f[0].strip('~')
    vals = {}
    for k, i in COLS.items():
        v = f[i].strip()
        vals[k] = None if v == '' else round(float(v), 3)
    vals['desc'] = f[1].strip('~')
    rows[ndb] = vals

def nut(ndb):
    if ndb is None:
        return None
    r = dict(rows[ndb])
    r['ndb'] = ndb
    return r

# Spoločné texty podľa kategórie ------------------------------------------------
SOFT = 'Mäkkosť over stlačením medzi palcom a ukazovákom – kúsok sa musí ľahko roztlačiť.'

F = []
def food(id, name, cat, cooked=None, raw=None, minM=6, allergen=None, choke=0, prep='', serve='', note='',
         src=None, intro=None, default=None, chokeNote=None, extraSrc=None, tags=None, rawLabel=None, cookedLabel=None):
    F.append(dict(id=id, name=name, cat=cat, cooked=cooked, raw=raw, minM=minM, allergen=allergen,
                  choke=choke, rawLabel=rawLabel, cookedLabel=cookedLabel, prep=prep, serve=serve, note=note, src=src or [], intro=intro,
                  default=default or ('cooked' if cooked else 'raw'), chokeNote=chokeNote, tags=tags or []))

# ZELENINA --------------------------------------------------------------------
VEG_SRC = ['ESPGHAN2017_CF', 'WHO2023', 'MAIER2007']
food('mrkva', 'Mrkva', 'zelenina', '11125', '11124', choke=0, intro=1,
     prep='Ošúpať, nakrájať, variť alebo dusiť do úplnej mäkkosti (cca 15–20 min).',
     serve='Hladké pyré; pri BLW mäkko uvarené hranolčeky veľkosti prsta.',
     chokeNote='Surová mrkva je pre dojča vysoko riziková – podávať iba uvarenú do mäkka alebo jemne nastrúhanú.',
     src=VEG_SRC + ['CDC_CHOKING'])
food('tekvica', 'Tekvica (hokkaido)', 'zelenina', '11423', '11422', intro=2,
     prep='Vydlabať, nakrájať, upiecť alebo uvariť do mäkka.', serve='Pyré alebo mäkké mesiačiky bez šupky.', src=VEG_SRC)
food('zemiak', 'Zemiak', 'zelenina', '11367', '11352', intro=3,
     prep='Ošúpať, uvariť do mäkka bez soli. Nepodávať surový ani zelené časti.', serve='Roztlačený, pyré alebo mäkké kúsky.', src=VEG_SRC)
food('cuketa', 'Cuketa', 'zelenina', '11478', '11477', intro=6,
     prep='Umyť, nakrájať, krátko podusiť alebo uvariť do mäkka.', serve='Pyré alebo mäkké hranolčeky so šupkou.', src=VEG_SRC)
food('brokolica', 'Brokolica', 'zelenina', '11091', '11090', intro=7,
     prep='Ružičky uvariť v pare do mäkka (cca 8–10 min).', serve='Pyré; pri BLW celá mäkká ružička so stonkou ako „rúčkou“.',
     note='Dobrý zdroj vitamínu C – podporuje vstrebávanie železa z rastlinných zdrojov.', src=VEG_SRC + ['ESPGHAN2014_IRON'])
food('batat', 'Batát (sladký zemiak)', 'zelenina', '11508', '11507', intro=10,
     prep='Upiecť alebo uvariť v šupke, potom ošúpať.', serve='Pyré alebo mäkké hranolčeky.', src=VEG_SRC)
food('hrasok', 'Hrášok zelený', 'zelenina', '11313', None, minM=6, choke=1, intro=13,
     prep='Uvariť do mäkka a rozmixovať alebo roztlačiť.', serve='Pyré alebo roztlačený. Celé guľôčky až keď dieťa zvláda drobné kúsky a vždy roztlačené.',
     chokeNote='Celý hrášok je malý a okrúhly – v prvých mesiacoch roztlačiť.', src=VEG_SRC + ['CDC_CHOKING'])
food('karfiol', 'Karfiol', 'zelenina', '11136', '11135', intro=21,
     prep='Ružičky uvariť v pare do mäkka.', serve='Pyré alebo mäkká ružička.', src=VEG_SRC)
food('spenat', 'Špenát', 'zelenina', '11458', '11457', minM=6, intro=33,
     prep='Čerstvý alebo mrazený uvariť a rozmixovať. Pripravený pokrm podať hneď, neohrievať opakovane.',
     serve='Primiešať do pyré, kaše alebo zemiakov.',
     note='Listová zelenina obsahuje dusičnany – pripravené jedlo nenechávajte dlho stáť v teple a opakovane neohrievajte.', src=VEG_SRC + ['EFSA2010_NITRATE'])
food('pastrnak', 'Paštrnák', 'zelenina', '11299', '11298', intro=44,
     prep='Ošúpať, uvariť do mäkka.', serve='Pyré alebo mäkké hranolčeky.', src=VEG_SRC)
food('cvikla', 'Cvikla', 'zelenina', '11081', '11080', minM=7, intro=48,
     prep='Uvariť alebo upiecť v šupke, ošúpať.', serve='Pyré alebo mäkké kúsky; stolica a moč môžu sfarbiť do červena (neškodné).',
     note='Červené sfarbenie stolice po cvikle je neškodné – nezamieňať s krvou.', src=VEG_SRC + ['EFSA2010_NITRATE'])
food('fazulka', 'Zelená fazuľka', 'zelenina', '11053', None, intro=50,
     prep='Uvariť do úplnej mäkkosti.', serve='Pyré alebo celé mäkké struky ako prstové jedlo.', src=VEG_SRC)
food('kalerab', 'Kaleráb', 'zelenina', '11242', '11241', intro=40,
     prep='Ošúpať, uvariť do mäkka.', serve='Pyré alebo mäkké hranolčeky. Surový tvrdý kaleráb nepodávať.',
     chokeNote='Surový kaleráb je tvrdý – riziko dusenia.', src=VEG_SRC)
food('avokado', 'Avokádo', 'zelenina', None, '09037', intro=19, default='raw',
     prep='Zrelé avokádo bez kôstky a šupky.', serve='Roztlačené alebo široké mäkké pásiky (môžu sa obaliť v mletých ovsených vločkách pre lepší úchop).',
     note='Ovocie botanicky; nutrične bohaté na tuky.', src=VEG_SRC)
food('paradajka', 'Paradajka', 'zelenina', None, '11529', minM=7, choke=1, intro=58, default='raw',
     prep='Umyť; cherry paradajky vždy pozdĺžne štvrtiť.', serve='Bez šupky nakrájaná alebo pozdĺžne na štvrtiny (cherry).',
     chokeNote='Celé cherry paradajky sú rizikom dusenia – pozdĺžne na štvrtiny.', src=VEG_SRC + ['CDC_CHOKING', 'NHS_AVOID'])
food('uhorka', 'Uhorka', 'zelenina', None, '11205', minM=8, choke=1, default='raw', intro=None,
     prep='Umyť, ošúpať.', serve='Dlhé tenké pásiky (na hryzkanie) pod dohľadom; neskôr malé kúsky.',
     chokeNote='Surová – tvrdšia, podávať v dlhých pásikoch, nie v kolieskach či kockách.', src=VEG_SRC + ['CDC_CHOKING'])
food('paprika', 'Paprika červená', 'zelenina', None, '11821', minM=8, choke=1, default='raw', intro=None,
     prep='Upečená a ošúpaná je mäkká; surová len v širokých pásikoch.', serve='Pečené mäkké pásiky.',
     note='Veľmi bohatá na vitamín C.', src=VEG_SRC)

# OVOCIE ----------------------------------------------------------------------
FR_SRC = ['ESPGHAN2017_CF', 'WHO2023']
food('jablko', 'Jablko', 'ovocie', '09005', '09003', choke=2, intro=12,
     prep='Ošúpať a podusiť do mäkka; surové iba jemne nastrúhané.', serve='Pyré z dusených jabĺk; surové len nastrúhané.',
     chokeNote='Surové kúsky jablka patria k najčastejším príčinám dusenia – podávať dusené alebo nastrúhané.',
     src=FR_SRC + ['CDC_CHOKING', 'ERC2025_PLS'])
food('hruska', 'Hruška', 'ovocie', None, '09252', choke=1, intro=14, default='raw',
     prep='Úplne zrelá ošúpaná alebo podusená.', serve='Pyré, prípadne veľmi zrelé mäkké pásiky.',
     chokeNote='Tvrdá nezrelá hruška – riziko; podávať len mäkkú alebo dusenú.', src=FR_SRC)
food('banan', 'Banán', 'ovocie', None, '09040', intro=16, default='raw',
     prep='Zrelý banán ošúpať.', serve='Roztlačený, alebo polovica banánu s časťou šupky ako držadlo (BLW).', src=FR_SRC)
food('broskyna', 'Broskyňa', 'ovocie', None, '09236', intro=27, default='raw',
     prep='Zrelú ošúpať, odstrániť kôstku.', serve='Pyré alebo mäkké pásiky.', src=FR_SRC)
food('marhula', 'Marhuľa', 'ovocie', None, '09021', intro=None, default='raw',
     prep='Zrelú bez kôstky, prípadne podusiť.', serve='Pyré alebo mäkké kúsky.', src=FR_SRC)
food('slivka', 'Slivka', 'ovocie', None, '09279', intro=26, default='raw',
     prep='Zrelú ošúpať, bez kôstky, prípadne podusiť.', serve='Pyré. Pomáha pri tvrdšej stolici.', src=FR_SRC + ['TABBERS2014'])
food('cucoriedky', 'Čučoriedky', 'ovocie', None, '09050', minM=6, choke=2, intro=41, default='raw',
     prep='Umyť.', serve='Roztlačené alebo rozpolené; celé až keď dieťa bezpečne žuje – a aj vtedy roztlačiť.',
     chokeNote='Malé okrúhle plody – roztlačiť alebo rozpoliť.', src=FR_SRC + ['CDC_CHOKING'])
food('jahody', 'Jahody', 'ovocie', None, '09316', minM=7, choke=1, intro=45, default='raw',
     prep='Umyť, odstrániť stopku.', serve='Roztlačené alebo veľká jahoda celá (na cmúľanie) / pozdĺžne nakrájaná.', src=FR_SRC)
food('maliny', 'Maliny', 'ovocie', None, '09302', minM=7, intro=None, default='raw',
     prep='Umyť.', serve='Roztlačené alebo celé mäkké maliny.', src=FR_SRC)
food('mango', 'Mango', 'ovocie', None, '09176', intro=43, default='raw',
     prep='Zrelé ošúpať.', serve='Pyré alebo široké mäkké pásiky.', src=FR_SRC)
food('melon', 'Melón cukrový', 'ovocie', None, '09181', minM=7, intro=None, default='raw',
     prep='Bez šupky a jadier.', serve='Mäkké pásiky alebo roztlačený.', src=FR_SRC)
food('hrozno', 'Hrozno', 'ovocie', None, '09132', minM=8, choke=2, intro=None, default='raw',
     prep='Umyť.', serve='VŽDY pozdĺžne na štvrtiny (u malých detí aj ošúpané).',
     chokeNote='Celé hrozno je jednou z najrizikovejších potravín pre dusenie u detí – nikdy nepodávať celé.',
     src=FR_SRC + ['CDC_CHOKING', 'NHS_AVOID'])
food('kiwi', 'Kiwi', 'ovocie', None, '09148', minM=7, intro=None, default='raw',
     prep='Zrelé ošúpať.', serve='Mäkké pásiky alebo roztlačené. Kyslosť môže spôsobiť začervenanie okolo úst (zvyčajne neškodné).',
     note='Veľmi bohaté na vitamín C.', src=FR_SRC)
food('pomaranc', 'Pomaranč', 'ovocie', None, '09200', minM=8, intro=None, default='raw',
     prep='Ošúpať, odstrániť blany a kôstky.', serve='Malé kúsky dužiny bez blán. Môže začervenať pokožku okolo úst (kontaktné podráždenie).',
     note='Zdroj vitamínu C – vhodný k jedlám s rastlinným železom.', src=FR_SRC)

# OBILNINY --------------------------------------------------------------------
GR_SRC = ['ESPGHAN2017_CF', 'WHO2023']
food('ovos', 'Ovsené vločky (kaša)', 'obilniny', '08121', '08120', intro=8, allergen=None, rawLabel='suché vločky', cookedLabel='uvarené vo vode',
     prep='Jemné vločky uvariť vo vode alebo v materskom mlieku do mäkka.', serve='Hladká kaša; neskôr hustejšia. Pri BLW ovsené placky bez soli a cukru.',
     note='Ovos môže obsahovať stopy lepku (kontaminácia pšenicou).', src=GR_SRC)
food('psenica', 'Pšeničná krupica', 'obilniny', None, '08172', allergen='psenica', intro=15, default='raw', rawLabel='suchá (pred varením)',
     prep='Krupicu uvariť v mlieku/vode do hladka.', serve='Krupicová kaša; malé množstvo na začiatok.',
     note='Lepok: ESPGHAN 2024 – zaviesť medzi 4. a 12. mesiacom; množstvo v 1. roku zatiaľ nebolo stanovené, vyhnúť sa veľkým dávkam v prvých týždňoch.',
     src=['ESPGHAN2024_CD', 'EAACI2021_PREV'] + GR_SRC)
food('cestoviny', 'Cestoviny (pšeničné)', 'obilniny', '20421', None, minM=7, allergen='psenica', intro=34,
     prep='Uvariť dlhšie, do mäkka, bez soli.', serve='Malé cestoviny alebo väčšie tvary (penne/fusilli) ako prstové jedlo.', src=GR_SRC + ['ESPGHAN2024_CD'])
food('chlieb', 'Celozrnný chlieb', 'obilniny', None, '18075', minM=8, allergen='psenica', choke=1, intro=None, default='raw',
     prep='Mierne opečený prúžok.', serve='Prúžky opečeného chleba s nátierkou. Pozor na obsah soli – vyberať chlieb s nízkym obsahom soli.',
     chokeNote='Mäkká striedka sa môže zlepiť do „gule“ v ústach – lepšie mierne opečený prúžok.', src=GR_SRC + ['NHS_AVOID'])
food('pseno', 'Pšeno (proso)', 'obilniny', '20032', None, intro=23,
     prep='Prepláchnuť horúcou vodou, uvariť do mäkka.', serve='Kaša alebo prídavok do zeleniny.', src=GR_SRC)
food('pohanka', 'Pohánka', 'obilniny', '20010', None, intro=28,
     prep='Prepláchnuť, uvariť do mäkka.', serve='Kaša, prípadne rozmixovaná so zeleninou.', src=GR_SRC)
food('ryza', 'Ryža', 'obilniny', '20445', None, intro=32,
     prep='Prepláchnuť, variť vo väčšom množstve vody a prebytok sliať (znižuje arzén).', serve='Rozmixovaná alebo mäkko uvarená.',
     note='ESPGHAN: kvôli anorganickému arzénu ryžu striedať s inými obilninami; ryžové nápoje pre dojčatá a malé deti nepoužívať.',
     src=['ESPGHAN2015_ARSENIC'] + GR_SRC)
food('quinoa', 'Quinoa', 'obilniny', '20137', None, minM=7, intro=36,
     prep='Dôkladne prepláchnuť (saponíny), uvariť do mäkka.', serve='Primiešať do pyré alebo tvarovať placky.', src=GR_SRC)
food('kuskus', 'Kuskus', 'obilniny', '20029', None, minM=8, allergen='psenica', intro=51,
     prep='Zaliať horúcou vodou bez soli.', serve='Primiešať do zeleniny alebo mäsa.', src=GR_SRC)
food('jacmen', 'Jačmeň (krúpy)', 'obilniny', '20006', None, minM=8, intro=None,
     prep='Uvariť do úplnej mäkkosti.', serve='Do polievky alebo rozmixovaný so zeleninou. Obsahuje lepok.', src=GR_SRC + ['ESPGHAN2024_CD'])
food('amarant', 'Amarant', 'obilniny', '20002', None, minM=7, intro=None,
     prep='Uvariť do mäkka.', serve='Kaša.', src=GR_SRC)
food('kukurica', 'Kukuričná krupica (polenta)', 'obilniny', None, '20020', minM=6, intro=None, default='raw', rawLabel='suchá (pred varením)',
     prep='Uvariť vo vode do hustej kaše.', serve='Kaša alebo stuhnuté prúžky polenty.',
     note='Nutričné hodnoty sú pre suchú krupicu – pri uvarenom jedle ich prepočíta recept.', src=GR_SRC)

# MÄSO ------------------------------------------------------------------------
MEAT_SRC = ['ESPGHAN2017_CF', 'ESPGHAN2014_IRON', 'WHO2023']
food('kuracie', 'Kuracie mäso (prsia)', 'maso', '05064', None, intro=4,
     prep='Uvariť alebo podusiť do úplného prepečenia (bez ružových častí), rozmixovať s vývarom.',
     serve='Pyré so zeleninou; neskôr jemne nasekané alebo natrhané mäkké vlákna.',
     chokeNote='Suché, tuhé kúsky mäsa sú rizikové – mäso musí byť mäkké, šťavnaté, jemne nasekané.',
     note='Zdroj hemového železa a zinku.', src=MEAT_SRC + ['CDC_CHOKING'])
food('kuracie_stehno', 'Kuracie stehno', 'maso', '05098', None, minM=7, intro=None,
     prep='Dusiť do mäkka, odstrániť kosti a kožu.', serve='Natrhané mäkké mäso.', src=MEAT_SRC)
food('hovadzie', 'Hovädzie mäso', 'maso', '13438', None, intro=8.5,
     prep='Dusiť pomaly do mäkka (1,5–2 h), rozmixovať.', serve='Pyré; neskôr mleté mäso v omáčke, mäkké fašírky bez soli.',
     note='Jeden z najlepších zdrojov dobre vstrebateľného železa a zinku.', src=MEAT_SRC)
food('hovadzie_mlete', 'Hovädzie mleté mäso', 'maso', '23568', None, minM=7, intro=None,
     prep='Dôkladne prepečiť, bez soli.', serve='V omáčke alebo ako mäkké fašírky.', src=MEAT_SRC)
food('morcacie', 'Morčacie mäso', 'maso', '05168', None, intro=20,
     prep='Uvariť alebo podusiť do mäkka.', serve='Pyré alebo jemne nasekané.', src=MEAT_SRC)
food('teletina', 'Teľacie mäso', 'maso', '17100', None, minM=6, intro=None,
     prep='Dusiť do mäkka.', serve='Pyré alebo jemne nasekané.', src=MEAT_SRC)
food('bravcove', 'Bravčová panenka', 'maso', '10061', None, minM=7, intro=52,
     prep='Úplne prepečiť, dusiť do mäkka.', serve='Jemne nasekané v omáčke.', src=MEAT_SRC)
food('jahnacie', 'Jahňacie mäso', 'maso', '17014', None, minM=7, intro=None,
     prep='Dusiť do mäkka.', serve='Jemne nasekané alebo mleté.', src=MEAT_SRC)
food('kralik', 'Králičie mäso', 'maso', '17179', None, minM=6, intro=53,
     prep='Dusiť do mäkka, starostlivo vybrať drobné kosti.', serve='Pyré alebo natrhané.',
     chokeNote='Drobné kostičky – mäso dôkladne prebrať.', src=MEAT_SRC)

# RYBY ------------------------------------------------------------------------
FISH_SRC = ['EAACI2021_PREV', 'EFSA2015_FISH', 'ESPGHAN2017_CF']
food('losos', 'Losos', 'ryby', '15237', None, allergen='ryby', intro=22,
     prep='Upiecť alebo uvariť v pare do prepečenia, starostlivo odstrániť všetky kosti.',
     serve='Rozdrobený do pyré alebo mäkké vločky.', chokeNote='Kosti! Rybu vždy prebrať prstami.',
     note='Tučná ryba – zdroj omega-3 (DHA) a vitamínu D.', src=FISH_SRC + ['CDC_CHOKING'])
food('treska', 'Treska', 'ryby', '15016', None, allergen='ryby', intro=35,
     prep='Uvariť v pare, odstrániť kosti.', serve='Rozdrobená do zemiakov alebo zeleniny.', src=FISH_SRC)
food('pstruh', 'Pstruh', 'ryby', '15241', None, allergen='ryby', minM=7, intro=54,
     prep='Upiecť, dôkladne vybrať kosti.', serve='Rozdrobený.', chokeNote='Množstvo drobných kostí.', src=FISH_SRC)
food('sardinky', 'Sardinky (konzerva, s kosťami)', 'ryby', None, '15088', allergen='ryby', minM=8, default='raw', intro=None,
     prep='Vybrať z oleja, roztlačiť aj s mäkkými kosťami.', serve='Roztlačené na chlebíku. Konzervy obsahujú soľ – nepodávať denne.', src=FISH_SRC)
food('makrela', 'Makrela atlantická', 'ryby', '15047', None, allergen='ryby', minM=8, intro=None,
     prep='Upiecť, odstrániť kosti.', serve='Rozdrobená. Nezamieňať s kráľovskou makrelou (vysoký obsah ortuti).', src=FISH_SRC)
food('tuniak', 'Tuniak (konzerva vo vode)', 'ryby', None, '15121', allergen='ryby', minM=8, default='raw', intro=None,
     prep='Scediť.', serve='Malé množstvo, nie často – obsahuje viac ortuti než losos či treska.',
     note='Tuniak obmedziť kvôli metylortuti.', src=FISH_SRC)
food('krevety', 'Krevety', 'ostatne', '15151', None, allergen='korovce', minM=9, choke=1, intro=59,
     prep='Úplne prevariť, nasekať najemno.', serve='Jemne nasekané v rizote alebo cestovinách.',
     chokeNote='Celá kreveta je pružná – nasekať.', src=['EAACI2021_PREV'])

# VAJCIA ----------------------------------------------------------------------
food('vajce', 'Vajce (natvrdo uvarené)', 'vajcia', '01129', '01123', allergen='vajce', intro=10,
     prep='Variť 10 min natvrdo – žĺtok aj bielok musia byť pevné. Nepodávať surové ani nedovarené.',
     serve='Roztlačené s trochou vody/mlieka do pyré; pri BLW štvrtinky. Neskôr omeleta.',
     note='EAACI 2021: zaviesť dobre tepelne upravené vajce ako súčasť príkrmov – nie surové ani pasterizované surové.',
     src=['EAACI2021_PREV', 'EAT2016', 'NHS_AVOID'])

# STRUKOVINY ------------------------------------------------------------------
LEG_SRC = ['ESPGHAN2017_CF', 'ESPGHAN2014_IRON']
food('sosovica', 'Šošovica', 'strukoviny', '16070', None, intro=17,
     prep='Červenú šošovicu prepláchnuť, uvariť do rozpadnutia (15–20 min).', serve='Pyré alebo dal so zeleninou.',
     note='Rastlinné železo – podávať s ovocím/zeleninou s vitamínom C.', src=LEG_SRC)
food('cicer', 'Cícer', 'strukoviny', '16057', None, minM=7, choke=1, intro=29,
     prep='Namočený uvariť do mäkka, ošúpať šupky; alebo hummus bez soli.', serve='Roztlačený alebo hummus. Celé cícery nepodávať.',
     chokeNote='Celý cícer je okrúhly a tvrdý – vždy roztlačiť.', src=LEG_SRC + ['CDC_CHOKING'])
food('fazula', 'Fazuľa červená', 'strukoviny', '16028', None, minM=8, intro=None,
     prep='Namočiť cez noc, vodu vyliať, variť min. 10 min prudko a potom do mäkka (surová obsahuje lektíny).',
     serve='Roztlačená.', src=LEG_SRC)
food('fazula_cierna', 'Fazuľa čierna', 'strukoviny', '16015', None, minM=8, intro=49,
     prep='Namočiť, dôkladne uvariť do mäkka.', serve='Roztlačená.', src=LEG_SRC)
food('hrach', 'Hrach lúpaný', 'strukoviny', '16086', None, minM=7, intro=None,
     prep='Uvariť do rozpadnutia.', serve='Hrachová kaša.', src=LEG_SRC)
food('tofu', 'Tofu', 'strukoviny', None, '16426', allergen='soja', minM=6, intro=31, default='raw',
     prep='Pevné tofu krátko povariť alebo opiecť bez soli.', serve='Hranolčeky alebo roztlačené v zelenine.', src=['EAACI2021_PREV'] + LEG_SRC)
food('hummus', 'Hummus', 'strukoviny', None, '16158', allergen='sezam', minM=7, intro=None, default='raw',
     prep='Najlepšie domáci bez soli (cícer + tahini + olej + citrón).', serve='Nátierka alebo dip.',
     note='Kupovaný hummus obsahuje soľ – uprednostniť domáci. Obsahuje sezam (tahini).', src=['EAACI2021_PREV'] + LEG_SRC)

# MLIEČNE VÝROBKY -------------------------------------------------------------
DAIRY_SRC = ['ESPGHAN2017_CF', 'EAACI2021_PREV']
food('jogurt', 'Biely jogurt (plnotučný)', 'mliecne', None, '01116', allergen='mlieko', intro=18, default='raw',
     prep='Biely, nesladený, z pasterizovaného mlieka.', serve='Lyžičkou samotný alebo s ovocným pyré.',
     note='Mliečne výrobky sú v malých množstvách vhodné; kravské mlieko ako hlavný nápoj až po 12. mesiaci.', src=DAIRY_SRC)
food('tvaroh', 'Tvaroh / cottage', 'mliecne', None, '01012', allergen='mlieko', minM=7, intro=37, default='raw',
     prep='Z pasterizovaného mlieka.', serve='Zmiešaný s ovocím alebo zeleninou.', src=DAIRY_SRC)
food('mozzarella', 'Mozzarella', 'mliecne', None, '01026', allergen='mlieko', minM=8, choke=1, intro=46, default='raw',
     prep='Pasterizovaná.', serve='Nastrúhaná alebo tenké pásiky; malé kocky nie.',
     chokeNote='Kocky syra môžu zapadnúť – strúhať alebo tenké pásiky.', src=DAIRY_SRC + ['CDC_CHOKING'])
food('cheddar', 'Tvrdý syr (eidam/cheddar)', 'mliecne', None, '01009', allergen='mlieko', minM=8, choke=1, intro=None, default='raw',
     prep='Pasterizovaný.', serve='Nastrúhaný do jedla. Obsahuje soľ – v malom množstve.', src=DAIRY_SRC + ['CDC_CHOKING'])
food('ricotta', 'Ricotta', 'mliecne', None, '01036', allergen='mlieko', minM=7, intro=None, default='raw',
     prep='Pasterizovaná.', serve='Do kaše alebo na chlebík.', src=DAIRY_SRC)
food('mlieko', 'Kravské mlieko (do jedla)', 'mliecne', None, '01077', allergen='mlieko', minM=6, intro=None, default='raw',
     prep='Pasterizované, plnotučné.', serve='Iba malé množstvo na prípravu kaše. Ako hlavný nápoj až po 12. mesiaci.',
     note='ESPGHAN 2017: kravské mlieko nepoužívať ako hlavný nápoj pred 12. mesiacom.', src=['ESPGHAN2017_CF', 'NHS_AVOID'])
food('maslo', 'Maslo nesolené', 'oleje', None, '01145', allergen='mlieko', minM=6, intro=None, default='raw',
     prep='Nesolené.', serve='Malé množstvo do kaše alebo zeleniny.', src=DAIRY_SRC)

# ORECHY A SEMENÁ -------------------------------------------------------------
NUT_SRC = ['EAACI2021_PREV', 'LEAP2015', 'NIAID2017_PEANUT', 'CDC_CHOKING']
food('arasidy', 'Arašidové maslo (100 %, bez soli)', 'orechy', None, '16398', allergen='arasidy', intro=17.5, default='raw',
     prep='Hladké 100 % arašidové maslo bez soli a cukru. Riediť vodou alebo materským mliekom, alebo primiešať do kaše.',
     serve='Na začiatok cca 1/4 čajovej lyžičky zamiešanej do kaše. NIKDY nie celé arašidy a nie hrudka masla na lyžičke.',
     chokeNote='Celé arašidy a hutné orechové maslo (hrudka) sú vysoko rizikové.', src=NUT_SRC)
food('mandle', 'Mandľové maslo / mleté mandle', 'orechy', None, '12195', allergen='orechy', minM=6, intro=30, default='raw',
     prep='Jemne mleté alebo 100 % mandľové maslo, riedené.', serve='Primiešať do kaše. Nie celé mandle.',
     chokeNote='Celé alebo kúskované orechy nepodávať do 5 rokov.', src=NUT_SRC)
food('kesu', 'Kešu maslo', 'orechy', None, '12088', allergen='orechy', minM=6, intro=38, default='raw',
     prep='100 % kešu maslo, riedené.', serve='Primiešať do kaše.', src=NUT_SRC)
food('vlasske', 'Vlašské orechy (mleté)', 'orechy', None, '12155', allergen='orechy', minM=7, intro=55, default='raw',
     prep='Najemno zomleté.', serve='Primiešať do kaše. Obsahujú ALA omega-3.', src=NUT_SRC)
food('lieskove', 'Lieskové orechy (mleté)', 'orechy', None, '12120', allergen='orechy', minM=7, intro=56, default='raw',
     prep='Najemno zomleté.', serve='Primiešať do kaše.', src=NUT_SRC)
food('tahini', 'Sezamová pasta (tahini)', 'orechy', None, '12166', allergen='sezam', minM=6, intro=24, default='raw',
     prep='100 % sezamová pasta, riedená.', serve='Malé množstvo do zeleninového pyré alebo kaše.', src=['EAACI2021_PREV'])
food('chia', 'Chia semienka (namočené)', 'orechy', None, '12006', minM=7, intro=None, default='raw',
     prep='Namočiť aspoň 15 min (napučia) alebo zomlieť.', serve='Do kaše; suché semienka nepodávať.', src=['ESPGHAN2017_CF'])
food('lan', 'Ľanové semienko (mleté)', 'orechy', None, '12220', minM=7, intro=None, default='raw',
     prep='Čerstvo zomleté.', serve='Lyžička do kaše. Obsahuje ALA omega-3.', src=['ESPGHAN2017_CF'])
food('tekvicove', 'Tekvicové semienka (mleté)', 'orechy', None, '12014', minM=7, intro=57, default='raw',
     prep='Najemno zomleté.', serve='Do kaše. Dobrý rastlinný zdroj železa a zinku.', src=['ESPGHAN2017_CF', 'CDC_CHOKING'])
food('slnecnicove', 'Slnečnicové semienka (mleté)', 'orechy', None, '12036', minM=7, intro=None, default='raw',
     prep='Najemno zomleté.', serve='Do kaše.', src=['ESPGHAN2017_CF'])

# OLEJE A TUKY ----------------------------------------------------------------
food('repkovy', 'Repkový olej', 'oleje', None, '04582', intro=5, default='raw',
     prep='Za studena lisovaný alebo rafinovaný.', serve='Čajová lyžička (cca 5 g) do zeleninovo-mäsového pyré.',
     note='Obsahuje ALA (omega-3). Tuky sú dôležitým zdrojom energie v príkrmoch.', src=['ESPGHAN2017_CF'])
food('olivovy', 'Olivový olej', 'oleje', None, '04053', intro=11, default='raw',
     prep='Extra panenský.', serve='Čajová lyžička do pyré.', src=['ESPGHAN2017_CF'])
food('slnecnicovy', 'Slnečnicový olej', 'oleje', None, '04060', minM=6, intro=None, default='raw',
     prep='—', serve='Na prípravu jedál.', src=['ESPGHAN2017_CF'])

# ĎALŠIE ----------------------------------------------------------------------
food('sojove_mlieko', 'Sójový nápoj (do jedla)', 'ostatne', None, '16120', allergen='soja', minM=8, intro=None, default='raw',
     prep='Neochutený.', serve='Len do jedál; nie ako náhrada materského mlieka ani hlavný nápoj pred 12. mesiacom.', src=['ESPGHAN2017_CF'])

for f in F:
    f['nut'] = {}
    if f['cooked']:
        f['nut']['cooked'] = nut(f['cooked'])
    if f['raw']:
        f['nut']['raw'] = nut(f['raw'])
    del f['cooked']; del f['raw']

with open(OUT, 'w', encoding='utf-8') as fh:
    fh.write('// AUTOGENEROVANÉ nástrojom tools/gen_foods.py – neupravovať ručne.\n')
    fh.write('// Nutričné hodnoty na 100 g: USDA SR28 (2015), dostupné aj vo FoodData Central ako SR Legacy.\n')
    fh.write('// Jednotky: kcal; g (bielkoviny, tuky, sacharidy, vláknina, cukry); mg (ca, fe, mg, k, na, zn, vitC); µg (folate DFE, b12, vitA RAE, vitD).\n')
    fh.write('export const FOODS = ' + json.dumps(F, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(F), 'foods')
