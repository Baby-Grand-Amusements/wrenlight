// Everything written down: verses, skills, feathers, foes. Start here to change the words or the balance.

export const VERSE = {
  intro: [
    ['On the day after midwinter, out in the cold,', 'they hunted the wren, as they\u2019d hunted of old.', 'But this year they caught him and caged him in straw,', 'and the sun never rose, and the frost gave no thaw.'],
    ['One feather fell burning. It lit on a sill.', 'A girl they called Linnet lay sleepless and still.', 'She gave it a body of candle and thread,', 'and it opened one eye. \u201cAre you coming?\u201d it said.'],
  ],
  realms: [
    ['The furze is in flower. The thorns are in season.', 'They\u2019ll keep what they catch, and they won\u2019t give a reason.'],
    ['The parish went under one Sunday in spring.', 'The water is patient. The bells, they still ring.'],
    ['The old year sits burning and will not get up.', 'He\u2019s drunk every dawn from the rim of his cup.'],
  ],
  tom: [['tom', 'Now hold up that feather, miss! Mercy! I yield!\nI\u2019m only the drum. I just march in the field.'], ['linnet', 'You hunted the wren.'], ['tom', 'And I\u2019m sorry, I am.\nI\u2019ve straw in my head. I was led like a lamb.'], ['tom', 'I\u2019ll drum you a road to the Straw King\u2019s own door.\nI know where he sits. I have swept up his floor.']],
  heron: [['heron', 'Stand back! I\u2019m a doctor. Well, mostly. In part.\nI\u2019ve mended a gatepost. I\u2019ve set a man\u2019s heart.'], ['tom', 'You buried that man.'], ['heron', 'And he never complained!\nMy record is spotless. The patients are stained.'], ['heron', 'There\u2019s no one left breathing down here to make well.\nI\u2019ll come where the hurt is. I\u2019m drawn by the smell.']],
  mare: [['mare', 'I knock at your door with a rhyme and a grin.\nOut-rhyme me, small feather, or else let me in.']],
  toll: [['toll', 'One stroke for the drowned, and one stroke for the deep.\nOne stroke for the girl who should be asleep.']],
  king: [['king', 'You\u2019re late, little feather. The year has gone by.\nI\u2019ve got your bird singing. I\u2019ve put out the sky.'], ['linnet', 'Then give me the bird, and I\u2019ll light it again.'], ['king', 'You\u2019ll do it, I\u2019m sure. But you won\u2019t do it when.']],
  burn: [['king', 'The dawn is my ending. You know that it\u2019s true.\nIf I am to burn, then the morning burns too!']],
  plea: [['king', 'I\u2019m straw. When the sun comes, I\u2019m kindling, I\u2019m done.\nI wasn\u2019t being cruel. I was scared of the sun.']],
  after: { mare: [['mare', 'Well rhymed. I\u2019ll be off, then. The night\u2019s getting long.\nIt\u2019s years since a house let me finish a song.']], toll: [['toll', 'So that is the silence. I\u2019d wondered. It\u2019s kind.\nGo up, little diver. Leave me here behind.']] },
  dawn: ['She opened the cage, and the wren took the sky,', 'and the morning came in with its hand held up high.', 'The old king burned gold, and he burned without pain,', 'and by spring there was barley all over the plain.'],
  spare: ['She sewed her last feather on him, stitch by stitch,', 'and the old year flew up out of thicket and ditch.', 'The sun rose to meet him. It found him a bird,', 'and he sang the year out, and the whole valley heard.'],
  fall: [['The candle went out, but the wick is still warm.', 'Go round again, Linnet. Go back through the storm.'], ['She fell like a leaf and she lay like the snow.', 'The wren pulled her sleeve. There was farther to go.'], ['The night shut its hand, and the feather fell through.', 'It\u2019s dark. It\u2019s still early. He\u2019s waiting for you.']],
};
// The Mari Lwyd's contest: only one answer rhymes.
export const DUEL = [
  ['My teeth are of bone and my eyes are of glass,', 'so stand to one side, mare, and let my friends pass.', ['so shut them, old mare, and go back to your bed.', 'so what will you eat when the winter is over?']],
  ['I\u2019ve supped at each house from the hill to the shore,', 'then you\u2019ve supped well enough. There\u2019s the gate. There\u2019s the door.', ['then you must be full, so go home and lie down.', 'and nobody thanked you for washing the dishes.']],
  ['There\u2019s frost on my ribbons and snow on my sheet,', 'then dance yourself warm on your four wooden feet.', ['then come to the fire and tell us a story.', 'then buy a new coat when the market is open.']],
  ['I\u2019ll stand on your step till the stars have burned out,', 'then stand there in silence. There\u2019s no need to shout.', ['then stand there all winter, and see if I mind.', 'then bring us a chair and a blanket to sit on.']],
  ['I\u2019m older than Christmas and colder than stone,', 'and yet you come knocking. You hate it alone.', ['and yet you wear ribbons, like somebody\u2019s pony.', 'and still you can\u2019t reach the top shelf in the kitchen.']],
  ['I\u2019ll have all your cake, and I\u2019ll have all your beer,', 'you had it last night, and you had it last year.', ['you\u2019ll have to ask nicely, and wipe off your hooves.', 'there\u2019s only some cheese and a pot of cold porridge.']],
];
export const NAMES = { linnet: 'Linnet', wren: 'The wren', tom: 'Tom Straw', heron: 'Doctor Heron', mare: 'The Grey Mare', toll: 'Old Toll', king: 'The Straw King', strawling: 'Strawling', briarback: 'Briarback', snuffer: 'Snuffer', bellfish: 'Bellfish', pike: 'Lantern Pike', ruffcrow: 'Ruffcrow', knight: 'Straw Knight' };

// cost = breath (negative gives it back). nerve = how much nerve a hit knocks out besides a weakness. slow = how far it puts off the target's
// next turn, in turns. quick = how long until your own next turn. big = a foe spends a turn gathering itself first, so you can see it coming.
export const SKILLS = {
  quill: { n: 'Quill', d: 'A clean cut. Gives 1 breath.', pow: 1, cost: -1, tgt: 'foe', anim: 'melee' },
  kindle: { n: 'Kindle', d: 'Ember. One foe, hard.', pow: 1.7, cost: 1, tgt: 'foe', el: 'ember', anim: 'ember' },
  scatter: { n: 'Scatter', d: 'Ember. Every foe.', pow: 1.15, cost: 3, tgt: 'foes', el: 'ember', anim: 'rain' },
  club: { n: 'Clobber', d: 'Heavy. Always knocks out some nerve. Gives 1 breath.', pow: 1, cost: -1, tgt: 'foe', nerve: 1, heavy: 1, anim: 'melee' },
  drum: { n: 'War drum', d: 'Song. Every foe.', pow: .8, cost: 2, tgt: 'foes', el: 'song', heavy: 1, anim: 'drum' },
  behind: { n: 'Get behind me', d: 'Takes every blow, at half strength, until his next turn.', cost: 1, tgt: 'self', taunt: 1, anim: 'buff' },
  lancet: { n: 'Lancet', d: 'A quick jab. His next turn comes sooner. Gives 1 breath.', pow: .8, cost: -1, quick: .7, tgt: 'foe', anim: 'melee' },
  rime: { n: 'Rime', d: 'Frost. One foe, and puts off its next turn.', pow: 1.4, cost: 1, tgt: 'foe', el: 'frost', slow: .4, anim: 'frost' },
  physic: { n: 'Physic', d: 'Mends one friend by half.', heal: .5, cost: 2, tgt: 'ally', anim: 'heal' },
  rise: { n: 'Rise up, Jack', d: 'Brings a fallen friend back.', revive: .5, cost: 2, tgt: 'fallen', anim: 'heal' },
  guard: { n: 'Guard', d: 'Half damage until the next turn. Gives 2 breath.', cost: -2, tgt: 'self', guard: 1, anim: 'buff' },
  chorus: { n: 'Dawn chorus', d: 'Every bird at once. Hits every foe, mends every friend.', pow: 2.3, cost: 0, tgt: 'foes', el: 'dawn', nerve: 1, heavy: 1, heal: .25, anim: 'chorus', chorus: 1 },
  // the wren
  mend: { n: 'Mend', d: 'Mends one friend.', heal: .3, cost: 0, tgt: 'ally', anim: 'light' },
  dazzle: { n: 'Dazzle', d: 'One foe. Its next attack does half damage.', dazzle: 1, cost: 0, tgt: 'foe', anim: 'light' },
  hearten: { n: 'Hearten', d: 'Gives one friend 2 breath.', give: 2, cost: 0, tgt: 'ally', anim: 'light' },
  // foes
  slash: { n: 'Reap', pow: 1, tgt: 'foe', anim: 'melee' }, roll: { n: 'Tumble', pow: 1.15, tgt: 'foe', anim: 'melee' },
  snuff: { n: 'Snuff', pow: .9, tgt: 'foe', steal: 1, anim: 'dark' }, dim: { n: 'Dim the wren', pow: .4, tgt: 'foes', dim: .6, anim: 'dark' },
  peal: { n: 'Peal', pow: .6, tgt: 'foes', anim: 'ring' }, lull: { n: 'Lull', heal: .22, tgt: 'ally', anim: 'heal' },
  lunge: { n: 'Lunge', pow: 1.2, tgt: 'foe', anim: 'melee' }, peck: { n: 'Peck', pow: .8, tgt: 'foe', anim: 'melee' }, pinch: { n: 'Pinch', pow: .7, tgt: 'foe', thief: 5, anim: 'melee' },
  cleave: { n: 'Cleave', pow: 2, tgt: 'foe', anim: 'melee', heavy: 1, big: 1 },
  bite: { n: 'Bite', pow: 1.1, tgt: 'foe', anim: 'melee' }, snap: { n: 'Wassail', pow: 1.1, tgt: 'foes', anim: 'dark', big: 1 }, riddle: { n: 'Riddle', pow: .9, tgt: 'foes', anim: 'duel' },
  toll: { n: 'The toll', pow: 1.5, tgt: 'foes', heavy: 1, anim: 'ring', big: 1 }, lash: { n: 'Eel lash', pow: 1.05, tgt: 'foe', anim: 'melee' }, call: { n: 'Call the drowned', tgt: 'self', summon: ['bellfish'], anim: 'buff' },
  grasp: { n: 'Grasp', pow: 1.15, tgt: 'foe', anim: 'melee' }, harvest: { n: 'Harvest', pow: 1.45, tgt: 'foes', heavy: 1, anim: 'dark', big: 1 }, court: { n: 'Hold court', tgt: 'self', summon: ['strawling', 'ruffcrow'], anim: 'buff' }, wildfire: { n: 'Wildfire', pow: 1.2, tgt: 'foes', burn: 1, el: 'ember', anim: 'rain', big: 1 },
};
export const HEROES = {
  linnet: { hp: 95, atk: 15, spd: 1.0, skills: ['quill', 'kindle', 'scatter', 'guard'], col: '#b9d4ee' },
  tom: { hp: 135, atk: 16, spd: .8, skills: ['club', 'drum', 'behind', 'guard'], col: '#f0c86a' },
  heron: { hp: 82, atk: 13, spd: 1.12, skills: ['lancet', 'rime', 'physic', 'rise', 'guard'], col: '#b8a0e0' },
};
export const WREN = { spd: .82, skills: ['mend', 'dazzle', 'hearten'] };
// How hard the night bites. atk and hp grow with every fight won; bosses have a number per realm.
export const HARD = { hp: 1, atk: 1.05, hpGrow: .2, atkGrow: .17, boss: [1.25, 2.8, 3.7], realm: [1, 1.25, 1.45], first: .7 };
export const FOES = {
  strawling: { hp: 42, atk: 10, spd: .92, nerve: 2, weak: 'ember', skills: ['slash'], pay: 4 },
  briarback: { hp: 56, atk: 11, spd: .78, nerve: 3, weak: 'frost', skills: ['roll'], thorns: .3, pay: 5, note: 'Thorns: hurts anyone who hits it by hand.' },
  snuffer: { hp: 50, atk: 10, spd: .86, nerve: 2, weak: 'song', skills: ['snuff', 'snuff', 'dim'], pay: 5 },
  bellfish: { hp: 60, atk: 11, spd: .84, nerve: 2, weak: 'ember', skills: ['peal', 'lull', 'peal'], pay: 5 },
  pike: { hp: 70, atk: 14, spd: 1.0, nerve: 2, weak: 'song', skills: ['lunge'], pay: 6 },
  ruffcrow: { hp: 48, atk: 12, spd: 1.3, nerve: 2, weak: 'frost', skills: ['peck', 'peck', 'pinch'], pay: 6 },
  knight: { hp: 120, atk: 16, spd: .62, nerve: 4, weak: 'ember', skills: ['cleave', 'slash'], pay: 10 },
  mare: { hp: 330, atk: 14, spd: 1.3, nerve: 4, weak: 'frost', skills: ['bite', 'riddle', 'bite', 'snap'], pay: 25, boss: 1 },
  toll: { hp: 430, atk: 14, spd: 1.25, nerve: 5, weak: 'song', skills: ['lash', 'toll', 'call', 'lash', 'toll'], pay: 35, boss: 1 },
  king: { hp: 560, atk: 14, spd: 1.45, nerve: 6, weak: 'frost', skills: ['grasp', 'harvest', 'court', 'grasp', 'harvest'], pay: 60, boss: 1 },
};
// who turns up where: realm → list of possible groups, easier first
export const GROUPS = [
  [['strawling', 'strawling'], ['briarback', 'strawling'], ['snuffer', 'strawling'], ['strawling', 'snuffer', 'strawling'], ['briarback', 'snuffer']],
  [['pike', 'bellfish'], ['bellfish', 'bellfish'], ['pike', 'pike'], ['snuffer', 'pike', 'bellfish'], ['briarback', 'pike', 'snuffer']],
  [['ruffcrow', 'ruffcrow', 'strawling'], ['knight', 'strawling'], ['ruffcrow', 'knight'], ['strawling', 'snuffer', 'ruffcrow'], ['knight', 'briarback', 'ruffcrow']],
];
export const ELITES = [['knight', 'briarback'], ['pike', 'knight', 'bellfish'], ['knight', 'ruffcrow', 'knight']];
export const BOSS = ['mare', 'toll', 'king'];

export const RHYME = ['One for sorrow', 'two for joy', 'three for a girl', 'four for a boy', 'five for silver', 'six for gold', 'seven for a secret never to be told'];
const MAG = ['Foes hit 12% softer.', 'Everyone mends 10% after a fight.', 'Linnet hits 30% harder.', 'Tom hits 30% harder.', 'Everyone starts fights with 2 more breath.', 'Embers count double.', 'Every fight starts with the dawn chorus ready.'];
// r: 1 common, 2 fine, 3 rare. max: how many you can hold.
export const FEATHERS = {
  magpie: { bird: 'Magpie', r: 1, max: 7, c: ['#1d2140', '#f2efe6'], n: k => RHYME[Math.min(6, k)], d: k => MAG[Math.min(6, k)] },
  robin: { bird: 'Robin', r: 1, max: 1, c: ['#b83a22', '#f2a04a'], n: 'Robin\u2019s breast', d: 'Your ember skills set foes alight.' },
  firecrest: { bird: 'Firecrest', r: 2, max: 1, c: ['#e07a1c', '#ffe07a'], n: 'Firecrest', d: 'Burning foes take 35% more from everything.' },
  owl: { bird: 'Barn owl', r: 1, max: 1, c: ['#c9a26a', '#f6ead0'], n: 'Owl\u2019s hush', d: 'Foes the wren dazzles lose some nerve too.' },
  nightjar: { bird: 'Nightjar', r: 1, max: 1, c: ['#4a3a34', '#b89a78'], n: 'Nightjar', d: 'Foes always act last when a fight begins.' },
  goldeneye: { bird: 'Goldeneye', r: 1, max: 1, c: ['#1f4a4a', '#e8f0ec'], n: 'Goldeneye', d: 'Frost puts off turns twice as far, and hits 20% harder.' },
  swift: { bird: 'Swift', r: 1, max: 3, c: ['#2a2a3a', '#7a7a94'], n: 'Never lands', d: 'Everyone\u2019s turns come round 8% sooner.' },
  lark: { bird: 'Skylark', r: 1, max: 1, c: ['#8a6a3c', '#e8d09a'], n: 'First light', d: 'Linnet acts first in every fight, with 2 more breath.' },
  heron: { bird: 'Grey heron', r: 1, max: 1, c: ['#5a6c88', '#d8e2ea'], n: 'Patience', d: 'After guarding, your next hit lands 70% harder.' },
  crow: { bird: 'Hooded crow', r: 1, max: 2, c: ['#16141f', '#6a6878'], n: 'Hooded crow', d: 'Foes under a third of their health take 50% more.' },
  raven: { bird: 'Raven', r: 2, max: 1, c: ['#0f0d1a', '#3a3a7a'], n: 'Raven\u2019s share', d: 'When a foe falls, whoever felled it mends by a fifth.' },
  shrike: { bird: 'Shrike', r: 1, max: 2, c: ['#8a3a2a', '#c8ccd4'], n: 'Butcher bird', d: 'Staggering a foe also deals a heavy blow.' },
  thrush: { bird: 'Song thrush', r: 1, max: 2, c: ['#8a6440', '#f4e4c0'], n: 'Song thrush', d: 'The dawn chorus fills half again as fast.' },
  kingfisher: { bird: 'Kingfisher', r: 2, max: 1, c: ['#1f7ab0', '#f09a3c'], n: 'Kingfisher', d: 'Every basic hit gives back 2 breath, not 1.' },
  dove: { bird: 'Ring dove', r: 1, max: 2, c: ['#a8a0b8', '#f0e0e4'], n: 'Ring dove', d: 'The wren mends half as much again.' },
  nightingale: { bird: 'Nightingale', r: 2, max: 1, c: ['#7a4a2c', '#d8a878'], n: 'Nightingale', d: 'Once a fight, someone who should fall doesn\u2019t.' },
  goose: { bird: 'Wild goose', r: 2, max: 1, c: ['#6a5a4c', '#e0d4c4'], n: 'Flying in a V', d: 'Each time a different friend acts in turn, hits grow 12% (up to 48%).' },
  cuckoo: { bird: 'Cuckoo', r: 3, max: 1, c: ['#5a6474', '#e8ecf0'], n: 'Cuckoo', d: 'One hit in five lands twice.' },
  wax: { bird: 'Waxwing', r: 2, max: 1, c: ['#b07a5c', '#f0c040'], n: 'Waxwing', d: 'Staggering a foe gives everyone 1 breath.' },
  goldfinch: { bird: 'Goldfinch', r: 1, max: 2, c: ['#c02a2a', '#f4c430'], n: 'Goldfinch', d: 'Everyone gains 12% more health.' },
  hawk: { bird: 'Sparrowhawk', r: 1, max: 3, c: ['#6a5040', '#d0a070'], n: 'Sparrowhawk', d: 'Everyone hits 10% harder.' },
  peacock: { bird: 'Peacock', r: 3, max: 1, c: ['#0f6a6a', '#3a4ac0'], n: 'Peacock\u2019s eye', d: 'Hitting a weakness counts double, not half again.' },
  phoenix: { bird: 'No bird anyone knows', r: 3, max: 1, c: ['#d02a1a', '#ffd84a'], n: 'Cinder', d: 'If everyone falls, everyone gets up. Once.' },
};
export const CANDLES = [
  { id: 'warm', n: 'Warm hands', d: 'Everyone has 10% more health.', cost: 20 }, { id: 'breath', n: 'A second breath', d: 'Start every fight with 1 more breath.', cost: 30 }, { id: 'wick', n: 'A longer wick', d: 'The wren\u2019s light lasts longer, and mends half as much again.', cost: 35 }, { id: 'friend', n: 'An old friend', d: 'Set out with a feather already sewn on.', cost: 50 },
  { id: 'hearth', n: 'Kinder hearths', d: 'Hearths mend everyone completely.', cost: 60 }, { id: 'four', n: 'Fourth wish', d: 'Choose from four feathers, not three.', cost: 80 }, { id: 'magpies', n: 'Two for joy', d: 'Set out with two magpie feathers.', cost: 100 }, { id: 'rise', n: 'The wick stays warm', d: 'If everyone falls, everyone gets up. Once a night.', cost: 130 },
];
export const GATES = {
  feather: { n: 'A feather', d: 'Something bright caught on a branch' }, hearth: { n: 'A hearth', d: 'Someone left a fire burning' }, stranger: { n: 'A stranger', d: 'Somebody is waiting by the path' }, hunt: { n: 'A harder hunt', d: 'A bigger fight, a better feather' },
};
export const STRANGERS = [
  { n: 'The well', v: ['A well with no bottom, a bucket, a chain.', 'Whatever goes in doesn\u2019t come out the same.'], o: [['Drop in 20 embers', 'Everyone mends completely', { pay: 20, heal: 1 }], ['Lean over and look', 'Everyone loses a fifth of their health. Gain a feather.', { hurt: .2, feather: 1 }], ['Walk on', '', {}]] },
  { n: 'The magpie market', v: ['\u201cIt\u2019s stolen, it\u2019s lovely, it\u2019s yours for a fee.', 'Don\u2019t ask where I got it. It wasn\u2019t from me.\u201d'], o: [['Pay 25 embers', 'Choose a fine or rare feather', { pay: 25, feather: 2 }], ['Pay 10 embers', 'Gain a magpie feather', { pay: 10, give: 'magpie' }], ['Walk on', '', {}]] },
  { n: 'The candle child', v: ['\u201cMy candle\u2019s gone out, and the stairs are so steep.', 'Your bird could spare some. I would give it to sleep.\u201d'], o: [['Share the wren\u2019s light', 'The wren tires sooner and mends a quarter less. Everyone gains 15% health.', { wick: .75, hpUp: .15 }], ['Give her 15 embers', 'She tells you a secret: two feathers to choose from, both rare', { pay: 15, feather: 3 }], ['Walk on', '', {}]] },
  { n: 'The scarecrow\u2019s supper', v: ['A table, eight chairs, and a feast growing cold.', 'The guests are all straw. They are terribly old.'], o: [['Sit down and eat', 'Everyone mends by half', { heal: .5 }], ['Pocket the silver', 'Gain 30 embers. Everyone loses a tenth of their health.', { hurt: .1, embers: 30 }], ['Walk on', '', {}]] },
];
