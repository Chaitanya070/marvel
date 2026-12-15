// One qualifying feature per hero, independent of the current view. A named
// co-lead or successor counts. Membership in an ensemble alone doesn't.
export const leadFilms={
  steve:'first-avenger', carol:'captain-marvel', tony:'iron-man', bruce:'hulk', thor:'thor',
  nat:'black-widow', scott:'ant-man', hope:'wasp', spidey:'homecoming', king:'black-panther',
  shuri:'wakanda-forever', strange:'strange', shang:'shang-chi', sam:'brave-new-world',
  wade:'deadpool-1', logan:'logan', jean:'phoenix', matt:'dd-2003', frank:'frank-2004',
  blade:'blade', johnny:'rider', elektra:'elektra', miles:'into', eddie:'venom', cassie:'madame-web'
}
export const hasFilm=id=>Object.hasOwn(leadFilms,id)

// A character keeps the same color in all orders, filters, universes and panels.
// The short labels disambiguate characters who share a mantle.
export const heroInk={
  steve:'#519cff', carol:'#ffbb34', tony:'#ff4455', bruce:'#65df69', thor:'#44e5ff',
  nat:'#ff759f', clint:'#bb83ff', nick:'#b7c8e0', loki:'#32bd92', peter:'#f08344',
  scott:'#ff7846', spidey:'#ff3898', king:'#9563ff', strange:'#ffae65', bucky:'#8cb5cb',
  peggy:'#eb8ad8', wanda:'#e92980', vision:'#e1f452', wade:'#d23855', logan:'#ffc900',
  reed:'#51bbff', sue:'#a4f4fe', thanos:'#c051fc', shang:'#ff9544', jack:'#c0d3d6',
  marc:'#e1e8fe', sam:'#31d3a8', shuri:'#c297fb', rocket:'#c49464', hope:'#fed66c',
  kamala:'#cd6df0', yelena:'#c0dfae', sersi:'#54e7ae', ikaris:'#678eef', matt:'#e53741',
  frank:'#d7dce8', jen:'#a0ea61', maya:'#e07a7a', agatha:'#a074df', riri:'#f25780',
  simon:'#ed484c', miles:'#eb3454', gwen:'#ff9acf', eddie:'#91bace', charles:'#86b2ed',
  erik:'#d75b92', jean:'#fe6414', johnny:'#ff8328', blade:'#ce4d49', elektra:'#ec6267',
  howard:'#ffa911', hiro:'#faf0d9', morbius:'#cd687c', cassie:'#cf91bc', kraven:'#d99867',
  groot:'#a0c758', rhodey:'#8296b9', wong:'#e7a478', gamora:'#2de7a9', nebula:'#4bb5db',
  drax:'#3caaa9', mantis:'#bce977', okoye:'#f2bb7a', valkyrie:'#abcfff', pepper:'#fff1bd',
  kate:'#946deb', monica:'#c1dcff', pietro:'#87eeed', jane:'#f69eac', humanTorch:'#ff8e37',
  thing:'#ce8a47', dani:'#ea92cf', noni:'#b4b3fa'
}
const names={
 steve:'Captain America',carol:'Captain Marvel',tony:'Iron Man',bruce:'Hulk',nat:'Black Widow',
 clint:'Hawkeye',peter:'Star-Lord',scott:'Ant-Man',spidey:'Spider-Man',king:'Black Panther',
 strange:'Doctor Strange',bucky:'Winter Soldier',peggy:'Agent Carter',wanda:'Scarlet Witch',
 wade:'Deadpool',logan:'Wolverine',reed:'Mr. Fantastic',sue:'Invisible Woman',marc:'Moon Knight',
 sam:'Falcon',hope:'Wasp',kamala:'Ms. Marvel',matt:'Daredevil',frank:'Punisher',jen:'She-Hulk',
 maya:'Echo',riri:'Ironheart',simon:'Wonder Man',eddie:'Venom',charles:'Professor X',erik:'Magneto',
 johnny:'Ghost Rider',blade:'Blade',morbius:'Morbius',cassie:'Madame Web',kraven:'Kraven',
 rhodey:'War Machine',pietro:'Quicksilver',humanTorch:'Human Torch',thing:'The Thing'
}
export const heroName=(id,people)=>names[id]||people[id][0]
export const moreHeroes={
 rhodey:['James Rhodes','War Machine',26,'Avengers'],
 wong:['Wong','Sorcerer Supreme',12,'Masters of the Mystic Arts'],
 gamora:['Gamora','Daughter of Thanos',8,'Guardians of the Galaxy'],
 nebula:['Nebula','Daughter of Thanos',8,'Guardians of the Galaxy'],
 drax:['Drax','The Destroyer',8,'Guardians of the Galaxy'],
 mantis:['Mantis','Empath',43,'Guardians of the Galaxy'],
 okoye:['Okoye','General',39,'Dora Milaje'],
 valkyrie:['Valkyrie','Brunnhilde',24,'Asgard'],
 pepper:['Pepper Potts','Rescue',26,'Stark Industries'],
 kate:['Kate Bishop','Hawkeye',37,'Young Avengers'],
 monica:['Monica Rambeau','Photon',40,'The Marvels'],
 pietro:['Pietro Maximoff','Quicksilver',29,'Avengers'],
 jane:['Jane Foster','Mighty Thor',46,'Asgard'],
 humanTorch:['Johnny Storm','Human Torch',56,'Fantastic Four'],
 thing:['Ben Grimm','The Thing',18,'Fantastic Four'],
 dani:['Dani Moonstar','Mirage',17,'New Mutants'],
 noni:['Noni','Wakandan warrior',39,'Hatut Zeraze']
}
export const teamAppearances={
 rhodey:['iron-man','iron-man-2','iron-man-3','ultron','civil-war','infinity-war','endgame','falcon','secret-invasion'],
 pepper:['iron-man','iron-man-2','avengers','iron-man-3','homecoming','infinity-war','endgame'],
 wong:['strange','infinity-war','endgame','shang-chi','no-way-home','madness','she-hulk'],
 gamora:['guardians','guardians-2','infinity-war','endgame','guardians-3'],
 nebula:['guardians','guardians-2','infinity-war','endgame','love-thunder','holiday','guardians-3'],
 drax:['guardians','guardians-2','infinity-war','endgame','love-thunder','holiday','guardians-3'],
 mantis:['guardians-2','infinity-war','endgame','love-thunder','holiday','guardians-3'],
 okoye:['black-panther','infinity-war','endgame','wakanda-forever'],
 valkyrie:['ragnarok','endgame','love-thunder','marvels'],
 kate:['hawkeye','marvels'],monica:['captain-marvel','wanda','marvels'],
 pietro:['ultron'],jane:['thor','dark-world','endgame','love-thunder'],
 humanTorch:['first-steps','ff-2005','ff-2015','surfer','deadpool'],
 thing:['first-steps','ff-2005','ff-2015','surfer'],dani:['new-mutants'],noni:['eyes'],
 hope:['endgame'],shuri:['endgame'],nick:['ultron','infinity-war','endgame'],
 sam:['ultron'],peggy:['endgame']
}
