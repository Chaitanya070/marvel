export const journeys={
  Space:{origins:'The Space Stone forms.', 'first-avenger':'Red Skull takes the Tesseract from Tønsberg. Howard Stark later finds it at sea.', 'captain-marvel':'Mar-Vell hides the cube. Goose carries it back to Fury.',avengers:'Loki steals it from S.H.I.E.L.D. Thor takes it to Asgard.',ragnarok:'Loki saves the cube from the vault.'},
  Mind:{origins:'The Mind Stone forms.',avengers:'Thanos lends Loki the scepter. It falls into HYDRA’s hands.',ultron:'The Avengers recover the scepter. The Stone powers Vision.', 'civil-war':'Vision carries the Stone during the split.'},
  Reality:{origins:'The Reality Stone forms.',aether:'Bor seals the liquid Aether away.', 'dark-world':'Jane becomes its host before Malekith extracts it. The Collector takes custody.'},
  Power:{origins:'The Power Stone forms.',guardians:'Peter retrieves the Orb. After Ronan takes it, the Guardians recover it for the Nova Corps.'},
  Time:{origins:'The Time Stone forms.',strange:'Strange uses the Eye of Agamotto and returns it to Kamar-Taj.'},
  Soul:{origins:'The Soul Stone forms.'}
}
const transfers={Space:'Thanos takes it from Loki.',Mind:'Thanos takes it from Vision.',Reality:'Thanos raids the Collector’s vault.',Power:'Thanos seizes the Stone on Xandar.',Time:'Strange hands it to Thanos.',Soul:'Thanos claims it on Vormir.'}
for(const [stone,path] of Object.entries(journeys)){
  path['infinity-war']=transfers[stone]
  path.endgame='The original is destroyed. The Avengers borrow a past version and Steve returns it.'
  path['what-if']='In a parallel reality, Ultron brings all six Stones together.'
}
export const guides=[
  ['First time in the MCU','Meet the original team in release order.',{
    'iron-man':'Meet Tony and listen for an invitation after the credits.',
    hulk:'Learn why Bruce Banner prefers to stay out of sight.',
    'iron-man-2':'Meet Natasha and see how Fury recruits for his initiative.',
    thor:'Get to know the two brothers at the heart of the next conflict.',
    'first-avenger':'See the blue cube that ties the team’s origins together.',
    avengers:'Watch the six heroes tackle their first mission together.'
  }],
  ['Following Loki','Trace the trickster from Asgard to the TVA.',{
    thor:'Start with the royal family and a contested throne.',avengers:'Follow Loki’s ambitions to Earth.', 'dark-world':'See what forces the brothers to work together.',ragnarok:'Learn why the brothers return to Asgard.', 'infinity-war':'Follow the Asgardian ship into space.',endgame:'Look closely at the return to New York.',loki:'Meet the TVA and learn how a branch forms.', 'loki-2':'Find out what keeps the branches alive.'
  }],
  ['Before Infinity War','Catch up on the Stones and the divided Avengers.',{
    avengers:'Track the cube and the scepter in New York.', 'dark-world':'Find out where the Aether goes.',guardians:'Learn what is hidden in the Orb.',ultron:'Follow the scepter into a new experiment.', 'civil-war':'Understand the rift between Steve and Tony.',strange:'Meet the guardian of the Eye.',ragnarok:'Follow the ship that opens Infinity War.', 'infinity-war':'See how the search for all six Stones brings the teams together.'
  }]
]
export const questions=[
  ['Which story takes place mostly during World War II?',['Captain Marvel','Captain America: The First Avenger','Iron Man'],1,'Steve volunteers for the super-soldier program in the 1940s. Carol arrives on Earth in 1995.'],
  ['Which film launched the MCU in theaters?',['Thor','The Avengers','Iron Man'],2,'Iron Man opened in May 2008, four years before the first Avengers film.'],
  ['Who is the pilot known as Star-Lord?',['Peter Quill','Peter Parker','Sam Wilson'],0,'Peter Quill flies the Milano with the Guardians of the Galaxy.'],
  ['Which Stone is housed in the Tesseract?',['Mind','Space','Power'],1,'The blue cube holds the Space Stone, which can open portals.'],
  ['Which organization tracks branching timelines in Loki?',['S.H.I.E.L.D.','Nova Corps','TVA'],2,'The Time Variance Authority monitors changes in the timeline.']
]
export const faq=[
  ['Where should I start?','Try the first Watch Guide path for a quick introduction. Release order preserves the original reveals. Story order places each title by its main events.'],
  ['How precise are the dates?','Years are estimates. Flashbacks, parallel stories and time travel make a single order impossible. Series use their US premiere dates.'],
  ['How does spoiler protection work?','Spoiler-safe mode hides outcomes, Stone transfers and connection descriptions until you choose to reveal them. Titles, cast, branches and dates stay visible.'],
  ['What does extended lore add?','It adds background events without their own release date. These appear at the start of release order and never count toward watch progress.'],
  ['Where is my progress kept?','Your browser stores watched titles on this device. Open My progress to see a breakdown or reset the list. Clearing site data also clears progress.']
]
