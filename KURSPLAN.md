# Grön Signal – Kursplan & Checklista (Mål: ~1 021 handskrivna frågor + generatorer)

## Rutin för varje ny modul (i ny eller pågående chattråd)
1. Välj modell **4 Carbon** (tänkenivå **Medel** för frågemoduler, **Hög** för JavaScript/SVG/generatorer).
2. Kopiera **Överlämningskortet** längst ner i denna fil, klistra in i chatten och fyll i nästa modul ur tabellen.
3. Skapa filen `data/modul_XX.json` på GitHub med koden du får.
4. Öppna `data/index.json` och lägg till `"modul_XX.json"` i listan `"files"`.
5. Ladda om appen efter ~1 min och kolla i Console (`Ctrl + Shift + I`) att totalantalet ökat med 18 frågor utan dubblettvarningar. Ändra `[ ]` till `[x]` nedan.

---

## Checklista moduler (18 frågor per modul som riktvärde)

### Baspaket – Redan klart (85 frågor)
- [x] Startfrågor i `js/app.js` (10 st) + `vagmarken.json` (15), `trafikregler.json` (15), `sakerhet_risk.json` (15), `fordon_slap.json` (15), `miljo_person.json` (15)

### Del A – Vägmärken, markeringar & tecken (`category: "trafikregler"`)
- [ ] **M06** `modul_06.json` (`m06-01..18`): Varningsmärken del 1 – kurvor, brant lutning, avsmalnande/ojämn väg, vägbulor, stenskott, ras, kaj
- [ ] **M07** `modul_07.json` (`m07-01..18`): Varningsmärken del 2 – korsning, rondell-/signalvarning, bro, tunnel, sidvind, cyklister, ridande, kö/olycka
- [ ] **M08** `modul_08.json` (`m08-01..18`): Väjnings- & påbudsmärken – B7 mötande väjer, påbjuden körriktning/bana, delad vs gemensam gång/cykelbana
- [ ] **M09** `modul_09.json` (`m09-01..18`): Förbudsmärken del 1 – fordonsslag, dubbdäcksförbud, bredd/höjd/längd, bruttovikt, axel-/boggitryck
- [ ] **M10** `modul_10.json` (`m10-01..18`): Förbudsmärken del 2 – sväng-/U-svängsförbud, omkörning lastbil, upphör-märken, P-zon, hastighetszon, tull/kontroll
- [ ] **M11** `modul_11.json` (`m11-01..18`): Upplysningsmärken – motortrafikled, enkelriktat, återvändsväg, tätort, gågata, M-mötesplats, miljözon 1–3
- [ ] **M12** `modul_12.json` (`m12-01..18`): Vägvisning & service – färgkoder på vägvisare, vägnummer (fast vs streckad ram), omledning, avfart, service
- [ ] **M13** `modul_13.json` (`m13-01..18`): Tilläggstavlor – sträckans längd (med pilar) vs avstånd, utsträckningspilar, P-skiva/avgift, kurvande huvudled
- [ ] **M14** `modul_14.json` (`m14-01..18`): Vägmarkeringar & kantstolpar – mitt-/varnings-/ledlinje, spärrområde, gul kantlinje, kantstolpars reflexer
- [ ] **M15** `modul_15.json` (`m15-01..18`): Trafiksignaler & polistecken – röd+gul, grön pil, kollektivsignal, körfältssignal, polismans alla tecken

### Del B – Trafikregler i praktiken (`category: "trafikregler"`)
- [ ] **M16** `modul_16.json` (`m16-01..18`): Grundregeln, hänsyn mot barn/äldre/vit käpp, obehindrad passage för kolonn/grupp, vägarbetare
- [ ] **M17** `modul_17.json` (`m17-01..18`): Placering på väg, vägrenskörning, flerfältsväg, kollektivkörfält, placering inför sväng
- [ ] **M18** `modul_18.json` (`m18-01..18`): Högerregeln i sammansatta korsningar (3–4 bilar, grusväg mot asfalt, torg/öppen plats, efter upphör-skylt)
- [ ] **M19** `modul_19.json` (`m19-01..18`): Huvudled (inkl. svängande huvudled), väjningsplikt & stopplikt i kombination, slocknad trafiksignal
- [ ] **M20** `modul_20.json` (`m20-01..18`): Utfartsregeln (fastighet, mack, ägoväg, trottoarpassage) & svängningsregeln vid möte
- [ ] **M21** `modul_21.json` (`m21-01..18`): Cirkulationsplats på djupet – tvåfältsrondell, körfältsbyte i rondell, tecken samt gående/cykel vid utfart
- [ ] **M22** `modul_22.json` (`m22-01..18`): Körfältsbyte vs sammangående körfält, vändning, U-sväng, backning och teckengivning
- [ ] **M23** `modul_23.json` (`m23-01..18`): Möte på smal väg & omkörningsregler (villkor, 4 undantag i korsning, krön, järnväg, den omkördes ansvar)
- [ ] **M24** `modul_24.json` (`m24-01..18`): Motorväg, motortrafikled & 2+1-väg – påfart utan accelerationsfält, retardationsfält, nödstopp/bogsering
- [ ] **M25** `modul_25.json` (`m25-01..18`): Hastighetsregler per fordonsslag (obromsat släp 80/40, A-traktor, traktor, bogsering 30) & fartanpassning
- [ ] **M26** `modul_26.json` (`m26-01..18`): Stanna vs parkera – definitioner, krön, kurva, tunnel, 3 m till spärrlinje, dubbelparkering, enkelriktat
- [ ] **M27** `modul_27.json` (`m27-01..18`): Stanna & parkera – 10 m / 30 m järnväg, busshållplats (20 m före / 5 m efter), P-skiva, datumparkering, terräng
- [ ] **M28** `modul_28.json` (`m28-01..18`): Gående, bevakat vs obevakat övergångsställe (svängande bil), refug, skolskjuts, gåendes sida på väg
- [ ] **M29** `modul_29.json` (`m29-01..18`): Cykelpassage vs cykelöverfart (B8), cykelfält, elsparkcykel, moped klass I & II, MC-placering
- [ ] **M30** `modul_30.json` (`m30-01..18`): Spårvagn, järnvägskorsning & tunga fordon (spårvagns företräde, hållplats utan refug, lastbils utsvängning)

### Del C – Trafiksäkerhet & riskmedvetenhet (`category: "trafiksakerhet"`)
- [ ] **M31** `modul_31.json` (`m31-01..18`): Reaktionstid, bromssträcka på våt väg/snö/is/backe & total stoppsträcka
- [ ] **M32** `modul_32.json` (`m32-01..18`): Tidsavstånd, fartblindhet, tidsvinst per mil & hantering av bakomvarande som ligger för nära
- [ ] **M33** `modul_33.json` (`m33-01..18`): Blickteknik – centralt vs perifert seende, blick i kurva, skymda vinklar, avsökning i stad vs landsväg
- [ ] **M34** `modul_34.json` (`m34-01..18`): Mörkerkörning – ljusväxling vid omkörning och på krön, möte med tåg/båt vid väg, räckvidd i mörker
- [ ] **M35** `modul_35.json` (`m35-01..18`): Dimma, snörök, kraftigt regn, låg sol mot våt väg, egenbländning & imma/smuts på rutor
- [ ] **M36** `modul_36.json` (`m36-01..18`): Vinterväglag – underkylt regn, svarthalka, snösträng mellan körfält, saltets temperaturgräns, provbromsning
- [ ] **M37** `modul_37.json` (`m37-01..18`): Kurvkrafter, understyrning vs överstyrning, häva sladd & fysikens gränser för antisladd (ESC)
- [ ] **M38** `modul_38.json` (`m38-01..18`): Skydd i bil – bältesansvar <15 år, krockkudde + bakåtvänd barnstol, ålder bakåtvänt, lösa föremåls krockvikt
- [ ] **M39** `modul_39.json` (`m39-01..18`): Oskyddade trafikanter – barns mognad/syn/hörsel, äldre i trafiken, vingelutrymme
- [ ] **M40** `modul_40.json` (`m40-01..18`): Djur – älg vs rådjur/vildsvin/ren, viltstängslets slut, passera häst med ryttare, påkörd hund/katt
- [ ] **M41** `modul_41.json` (`m41-01..18`): Landsvägsrisker – flygande vs accelererande omkörning, mötandes fartbedömning, säker vänstersväng på landsväg
- [ ] **M42** `modul_42.json` (`m42-01..18`): Olycksplats, L-ABC, stabilt sidoläge, MC-hjälm, brand/stopp i tunnel & stopp på järnvägsspår

### Del D – Fordon, manövrering & släp (`category: "fordon"`)
- [ ] **M43** `modul_43.json` (`m43-01..18`): Tvåkrets bromssystem, broms-/styrservo vid bogsering, parkeringsbroms, ABS/ESC/autobroms
- [ ] **M44** `modul_44.json` (`m44-01..18`): Däckmärkning, sned-/mitt-/kantslitage, efterdra hjulbultar, nödhjul, däckålder
- [ ] **M45** `modul_45.json` (`m45-01..18`): Vätskor, säkringar, startkablar i rätt ordning, el-/hybridbil (regenerering, tyst gång, orange högspänning)
- [ ] **M46** `modul_46.json` (`m46-01..18`): Säkerhetskontroll inför körprov, släckta bakljus vid DRL/varselljus, trasig blinkerslampa, rena rutor/skyltar
- [ ] **M47** `modul_47.json` (`m47-01..18`): Lastsäkring, max bredd 260 cm, utskjutande last fram/bak/sida, taklast & tyngdpunkt
- [ ] **M48** `modul_48.json` (`m48-01..18`): B (3 500 kg) vs B96 (4 250 kg) vs BE, registrerat släp vs efterfordon (30 km/h + LGF), kulhandske & speglar
- [ ] **M49** `modul_49.json` (`m49-01..18`): Körförbud vs ombesiktning, avställning, skatt, trafik-/halv-/helförsäkring & ägarbyte inom 10 dagar

### Del E & F – Miljö (`miljo`), Personligt (`person`) & Generatorer
- [ ] **M50** `modul_50.json` (`m50-01..18`, `miljo`): EcoDriving i stad, rondell och backar, AC/elförbrukning, farthållare i kuperad terräng
- [ ] **M51** `modul_51.json` (`m51-01..18`, `miljo`): Förnybara vs fossila drivmedel (el, biogas, HVO100, E85), verkningsgrad & EU-däckmärkning
- [ ] **M52** `modul_52.json` (`m52-01..18`, `miljo`): Avgasämnen (CO2, NOx, HC, livsfarlig CO inomhus), slitagepartiklar & miljözonskrav
- [ ] **M53** `modul_53.json` (`m53-01..18`, `miljo`): Biltvätt & dagvatten, miljöfarliga bilkemikalier, återvinning & korta kallstartsresor
- [ ] **M54** `modul_54.json` (`m54-01..18`, `person`): Alkoholpåverkan under 0,2 ‰, dagen-efter-uträkning, nollgräns narkotika & villkorat alkolås
- [ ] **M55** `modul_55.json` (`m55-01..18`, `person`): Dygnsrytm (02–05), mikrosömn, sömnapné, negativ stress, aggressivitet & läkemedel
- [ ] **M56** `modul_56.json` (`m56-01..18`, `person`): Unga förares riskprofil, riskkompensation, grupptryck, överkonfidens & självvärdering
- [ ] **M57** `modul_57.json` (`m57-01..18`, `person`): Synkrav/glasögonvillkor, kognitiv distraktion, varning vs körkortsåterkallelse & spärrtid
- [ ] **M58** `js/generators.js` (`gen-*`): Dynamisk siffergenerator för släpvikter, stoppsträckor, maxlast, tidsvinst & P-skiva

---

## Överlämningskort (kopiera till nya chattrådar)

PROJEKT: "Grön Signal" – svensk B-körkortsteoriapp (PWA på GitHub Pages).
UPPGIFT: Skapa EN giltig JSON-fil med 18 nya teorifrågor för den modul jag anger längst ner. Ingen annan kod.

KVALITETSKRAV:
1. Språk: Klar, naturlig svenska på rätt saklig nivå för B-körkort.
2. Nivåfördelning: 6 st "grund", 7 st "medel", 5 st "prov".
3. Svarsalternativ: Exakt 4 alternativ i "options". Variera "correctIndex" (0–3) jämnt och gör inte rätt svar systematiskt längst.
4. Förklaring & Lagstöd: "explanation" förklarar tydligt varför svaret gäller. "lawRef" anger verklig svensk lag/förordning (Trafikförordningen 1998:1276, Vägmärkesförordningen 2007:90, Körkortslagen 1998:488, Fordonsförordningen 2009:211, TSFS 2011:20 m.fl.). Undvik gissade paragrafnummer.
5. Undvik överlapp mot baspaketet (85 frågor): Upprepa inte basfrågorna om 3,0/1,6 mm mönsterdjup, dubbdäcksdatum 1 okt–15 apr, dubbat släp bakom dubbad bil, bästa däck bak, B-kort 3 500 kg grundfråga, släp 80 km/h, last >1,0 m bak, besiktning 36-24-14, gul Del 2, katastrofwire, 0,2/1,0 promille, 2 års prövotid, handhållen mobil, tomgång 1 min, motorvärmare 1–1,5 h, motorbroms 0,0 L/mil, buss 50 vs 70-väg, 10 m korsning, 24-timmarsregeln, bashastighet 50/70, barn <135 cm, varningstriangel >50-väg eller viltolycka 112. Håll dig strikt till modulens ämne!

TILLÅTNA VÄRDEN:
- "category": "trafikregler" | "trafiksakerhet" | "fordon" | "miljo" | "person"
- "level": "grund" | "medel" | "prov"
- Befintliga "sceneId": "sign-stop", "sign-main-road", "sign-main-road-end", "sign-no-entry", "sign-no-vehicles", "sign-no-parking", "sign-no-stopping", "sign-no-overtaking", "sign-living-street", "sign-living-street-end", "sign-motorway", "sign-children", "sign-roadworks", "sign-priority-oncoming", "sign-railway", "sign-parking-times", "sign-crosswalk", "sign-wildlife", "sign-slippery", "sign-trailer", "scene-right-rule", "scene-t-junction", "scene-stop-10m", "scene-bicycle-passage", "scene-bus-70", "scene-highway-merge", "scene-zipper-merge", "scene-right-overtake", "scene-police-priority", "scene-solid-line", "scene-default-speed", "scene-parking-24h", "scene-emergency-vehicle", "scene-3sec-distance", "scene-reaction-stop", "scene-dark-headlights", "scene-aquaplaning", "scene-blind-spot", "scene-accident-warn", "scene-winter-studs", "scene-car-lights-fog", "scene-dashboard-lights", "scene-reg-weights", "scene-load-overhang", "scene-eco", "scene-alcohol", "scene-driver-focus"

JSON-MALL (avsluta med giltig ] utan extra komma, följt av en kort 18-raders innehållskvittens utanför kodblocket):
[
  {
    "id": "mXX-01",
    "category": "trafikregler",
    "level": "grund",
    "sceneId": "sign-roadworks",
    "question": "...",
    "options": ["...", "...", "...", "..."],
    "correctIndex": 1,
    "explanation": "...",
    "lawRef": "..."
  }
]

SKAPA NU DENNA MODUL:
[Klistra in raden för vald modul ur checklistan här]
