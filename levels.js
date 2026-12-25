// Wagnarok — every level, joke and line of dialogue.
// There are no hints. Little carvings on standing stones (clue) show a picture of each trick, the first time only.
// Level rows run 0 (sky) to 12 (deep underground). Rows 10-12 are ground unless a segment says otherwise.
//  #  ground      =  thin plank     X  cracked wall (Katla)     R  rune wall (Katla, right after she fixes something)
//  h  hidden path (Kára)            v  robot-sized flap         c  gloomy cloud (Kára)
//  l m n o  levers -> gates L M N and bridges 1 2 3 4               p q  floor plates -> gates P Q
//  d draugr   t troll   i ghost   I ghost troll   C crate   D something Not Up To Standard
//  W  wall of homework (solve it)
//  Z  ice (Takis melt it)   8 / 9  blocks that are solid with Kára's light on / off   O  dirt (Rubble)   5  Solo's bridge
//  k  Coke can   r w j  paw prints: Rubble, Solo, Jupiter can help here
//  K  a door with a sum on it, y the number stones   A B F  small dogs on bath day
//  V icicle   e draugr with snowballs   f draugr who jogs   b raven   u power rune
//  a golden apple   s lost sock (hidden)   G gong   S start   E exit   ~ something you should not swim in
function seg(w, rows, extra = {}) { return { w, rows, ...extra }; }
const GND = n => '#'.repeat(n);

// ---- Challenge rooms. Each one hides a power rune, and each one needs more than one sister.
// a stone door with a sum carved over it, and three stones that each think they're the answer
const SUM = (o = {}, q = {}) => seg(30, { '0-6': '                       ##     ', '7-8': '                       KK     ', 9: '       y    y    y     KK     ', ...o }, { x: 'sum', ...q });
const SUMC = () => SUM({ '0-3': '#'.repeat(30), '4-6': '                       ##     ' });
const GONG = () => seg(12, { 9: '     G      ' }, { x: 'gong' });
const ROOM = {
  // up on the roof: hoist everybody, crunch through the ice (somebody needs a Coke), deal with who's inside
  loft: (inside = 'd', o = {}, q = {}) => seg(30, { 3: '             ############     ', 4: '             ZZ         #     ', 5: '             ZZ         #     ', 6: `             ZZ   ${inside}  u #     `, 7: '          ###############     ', 8: '            V      V          ', 9: '               f              ', ...o }, { x: 'loft', ...q }),
  // a gloomy cloud, a long way across, and birds with opinions
  glide: (o = {}, q = {}) => seg(34, { 3: '               u                  ', 6: '            b                     ', 7: '                    b             ', 8: '      c                           ', 10: '##########  hhh   hhh  ###########', '11-12': '##########~~~~~~~~~~~~~###########', ...o }, { x: 'glide', ...q }),
  // blocks that love the light, blocks that hate it: flip the switch in the air
  flip: (o = {}, q = {}) => seg(34, { 6: '             u                    ', 10: '#######  888  999  888  ##########', '11-12': '#######~~~~~~~~~~~~~~~~~##########', ...o }, { x: 'flip', ...q }),
  // a wall, a ghost, a plate that wants something heavy
  weigh: (o = {}, q = {}) => seg(42, { '0-6': '         #                    ##          ', '7-8': '         X                    PP          ', 9: '         X   I         p      PP u    a   ', ...o }, { x: 'weigh', ...q }),
  // snowball fight, with something shiny up out of reach
  snow: (o = {}, q = {}) => seg(34, { 4: '                 u                ', 6: '                ###          e    ', 7: '                            ###   ', 9: '        f              f          ', ...o }, { x: 'snow', ...q }),
};

// ---- Names in {braces} become the right key or button for the player's device.
const L1 = () => [
  seg(28, { 9: '    S         a a a a       ' }),
  seg(26, { 7: '            a             ', 8: '       a   ###            ', 9: '      ###  ###    a       ', 10: '#########  ####   ########', '11-12': '#########~~####~~~########' }, { say: [[17, 'kar', 'The water’s only freezing! It could have been freezing AND sticky!']] }),
  seg(26, { 9: '            d       f     ' }, { clue: [[5, 'smash']], say: [[3, 'kat', 'Look at that posture. I can FIX that.']] }),
  seg(24, { '0-7': '           ###          ', '8-9': '           XXX          ' }, { clue: [[4, 'smash']], say: [[17, 'kat', 'That wall was not doing its best.']] }),
  seg(20, { 4: '         s          ', 6: '        a a         ', '7-9': '      #######       ' }, { clue: [[3, 'hoist']] }),
  seg(28, { 6: '          s                 ', 9: '                       a    ', 10: '######   hhh  hhh  #########', '11-12': '######~~~~~~~~~~~~~#########' }, { clue: [[3, 'eye']], say: [[20, 'kar', 'See? The bridge just needed someone to believe in it.'], [22, 'mak', 'Bridges need steel, Kára. And rivets.']] }),
  seg(12, { 9: '     G      ' }),
  seg(32, { '0-6': '        #################       ', 8: '                       V        ', 9: '                 t          a a ' }, { clue: [[4, 'fiddle']], say: [[1, 'kat', 'I bet I can punch him.'], [3, 'mak', 'He’s made of rock.'], [5, 'kat', 'I bet I can punch him TWICE.']] }),
  seg(32, { '0-6': '                      ##        ', 7: '                      PP        ', 8: '                      PP        ', 9: '       C       p      PP   a a a' }),
  ROOM.glide({}, { clue: [[2, 'cloud']] }), GONG(), SUM(), ROOM.snow({ 6: '                ###               ', 7: '                                  ', 9: '        f              f     d    ' }, { clue: [[12, 'throw']] }),
  seg(18, { '0-6': '         ##       ', '7-9': '         WW       ' }),
  GONG(), ROOM.loft('d', { 8: '                              ', 9: '               d     d        ' }, { clue: [[5, 'taki'], [27, 'coke']] }),
  SUM(), seg(34, { 3: '              s                   ', 5: '            hhhhh                 ', 7: '       hhh             a          ', '8': '                     #####        ', 9: '          d          #####      E ' }, { say: [[23, 'mak', 'Do you hear digging?'], [27, 'kat', 'I hear BAD digging.']] }),
];
const L3 = () => [
  seg(22, { 9: '   S     a a a    e   ' }, { say: [[7, 'kar', 'Ooh! Everything in here is glowing!'], [12, 'mak', 'Leftovers aren’t supposed to glow, Kára.']], friends: ['rubble'] }),
  seg(28, { '0-5': '          ###               ', '6-8': '          LLL               ', 9: '          vvv    l    a a   ' }, { clue: [[5, 'bot']], say: [[15, 'mak', 'Good boy, Boltr.'], [17, 'bot', 'BEEP.'], [19, 'kat', 'He gets more praise than I do.']] }),
  seg(28, { 1: '         s                  ', 4: '              a a a         ', '5-8': '             ######         ', 9: '         c   ######         ' }, { clue: [[4, 'cloud']], say: [[21, 'kat', 'Did we just climb over a wall using POSITIVITY?'], [23, 'kar', 'You’re welcome!']] }),
  seg(10, { 9: '   G      ' }),
  BONUS.r,
  seg(38, { 2: '                      s               ', 5: '              o   G    a a            ', '6-9': '           ################           ', 8: '        444################           ' }, { clue: [[5, 'throw']], say: [[29, 'mak', 'How did we get up here?'], [31, 'kar', 'Friendship!'], [33, 'mak', 'That is not a force.']] }),
  seg(32, { '0-6': '      ####################      ', 7: '              V       V         ', 9: '          i       i         a a ' }),
  SUM(), GONG(), ROOM.weigh(),
  seg(34, { 3: '        #####                     ', 4: '        v   v         ##          ', 5: '        v m v         ##          ', 6: '        #####         ##          ', '0-2': '                      ##          ', '7-8': '                      MM          ', 9: ' G                    MM     a a  ' }, { mark: [[4]], say: [[24, 'bot', 'WHEEEEE. I MEAN, BEEP.']] }),
  seg(40, { 7: '             s                          ', 9: '     a                  n    d     d    ', 10: '########33333333333#####################', '11-12': '########~~~~~~~~~~~#####################' }, { say: [[12, 'kat', 'I threw her pretty far.'], [21, 'kar', 'I counted four birds!'], [30, 'mak', 'I calculated the angle. Nobody asked, but I did.']] }),
  seg(40, { '0-6': '       ##                               ', 6: '       ##                a a            ', '7-9': '       WW             #######           ' }),
  GONG(), ROOM.flip({ 6: '             u                    ', 7: '                      b           ' }), ROOM.snow({ 9: '        e              f          ' }),
  SUM(), seg(22, { 9: '      d           E   ' }, { friends2: 1 }),
];
const L4 = () => [
  seg(24, { 9: '   S        f     e     ' }, { say: [[6, 'mak', 'Why does the underworld smell like hamburgers?'], [10, 'kat', 'Because someone is cooking them on HIGH.']] }),
  seg(34, { '0-7': '                    ###           ', 8: '                    RRR           ', 9: '      D             RRR    a a    ' }, { clue: [[3, 'mad']], wrong: [1], say: [[25, 'kar', 'You fixed a shopping cart, and THEN a hallway! You’re on a ROLL!']] }),
  BONUS.r,
  seg(38, { '0-6': '                        ##            ', '7-8': '                        PP            ', 9: '         t      p       PP     G      ' }, { say: [[27, 'mak', 'He weighed four hundred pounds and he was a lovely dancer.']] }),
  SUM(), ROOM.glide({ 5: '                            b     ' }),
  seg(40, { 1: '              s                         ', 4: '                     G                  ', '5-8': '                 ########               ', 9: '             c   ########     d   a a   ', 10: '#####  hhh       #######################', '11-12': '#####~~~~~~~~~~~~#######################' }, { say: [[27, 'kar', 'It wasn’t lava! It was barbecue sauce!'], [30, 'kat', 'It was BOTH.']] }),
  seg(48, { '0-5': '        ###                       ###           ', '6-7': '        LLL                       ###           ', 8: '        LLL                       RRR           ', 9: '        vvv  l     D       d      RRR   a  a    ' }, { wrong: [2], }),
  seg(32, { '0-6': '     ###################        ', 8: '                    s           ', 9: '              I             G   ' }, { say: [[25, 'kat', 'Invisible AND in the way. Pick ONE.']] }),
  ROOM.loft('i'),
  seg(40, { '0-6': '       ##                               ', 6: '       ##                a a            ', '7-9': '       WW             #######           ' }),
  GONG(), SUM(), ROOM.snow({ 9: '        f     e        f          ' }),
  seg(56, { 4: '                        s', 8: '                 m                                      ', 9: '               #####       D        t                   ', 10: '#######22222222#########################################', '11-12': '#######~~~~~~~~#########################################' }, { wrong: [0], tall: 1 }),
  seg(30, { '0-7': '     ##                       ', '8-9': '     RR                       ', 9: '     RR                   E   ' }, { friends2: 1, say: [[9, 'kar', 'I can see something behind the smoke. It’s really big. It’s… wagging.']] }),
];
function arena(final) { return [seg(28, { '0-7': '#                          #', 8: '#   ====            ====   #', 9: final ? '#      S      D            #' : '#      S                   #' }, { wrong: [3] })]; }

// ---- Rubble, the other way in: his own tunnels. It is dark down there.
const CE = (w, extra) => ({ '0-3': '#'.repeat(w), ...extra });
const L2 = () => [
  seg(24, CE(24, { 9: '   S      a a a     k   ' }), { say: [[6, 'kar', 'It’s so cozy! Like being inside a potato!']] }),
  seg(27, CE(27, { 7: '            u              ', 10: '#########       ###########', '11-12': '#########~~~~~~~###########' }), { clue: [[4, 'coke']], say: [[19, 'kat', 'Do that AGAIN.']] }),
  seg(26, CE(26, { '4-9': '            ZZZ           ' }), { clue: [[6, 'taki']], say: [[17, 'mak', 'Snacks shouldn’t be able to do that.']] }),
  seg(32, CE(32, { 7: '                s               ', 9: '           a      a             ', 10: '#########888   888   888########', '11-12': '#########~~~~~~~~~~~~~~~########' }), { clue: [[4, 'light']], say: [[24, 'kar', 'I told you it was a good light.'], [27, 'mak', 'Who WIRED this?']] }),
  seg(12, CE(12, { 9: '     G      ' })), SUMC(),
  seg(34, CE(34, { '4-9': '                     888          ', 4: '                     888  V  V    ', 9: '                     888    f     ', 10: '########888888####################', '11-12': '########~~~~~~####################' })),
  seg(38, { '0-1': '#'.repeat(38), 2: '######' + ' '.repeat(28) + '####', 3: '######' + ' '.repeat(28) + '####', 4: '                       a s a          ', '5-7': '                 ###############      ', '8-9': '             888 ###############      ' }, { say: [[26, 'kat', 'Nobody say anything about my boots.']] }),
  seg(36, CE(36, { 9: '      ZC         p       PP    a a  ', '4-7': '                         PP         ', 8: '      ZZ                 PP         ' })),
  seg(30, { '0-1': '#'.repeat(30), '2-3': '#######             ##########', 4: '            k s k             ', 5: '           #######            ', 8: '      55                      ', 6: '         55                   ', 9: '    w                         ' }),
  seg(32, CE(32, { '4-5': '        ##############          ', 6: '           V        V           ', 9: '    f            t         a a  ' })),
  GONG(), ROOM.flip({ '0-3': '#'.repeat(34) }), ROOM.loft('f', { '0-3': '#'.repeat(30) }), SUMC(),
  seg(18, CE(18, { '4-6': '         ##       ', '7-9': '         WW       ' })),
  seg(24, CE(24, { 9: '      d            E    ' }), { say: [[8, 'mak', 'Do you hear snoring?'], [11, 'kat', 'I hear snoring with a BODY attached.']] }),
];
// ---- the last walk: the hallway of the All-Thing Courthouse, where Low-Key keeps his classroom
const LF = () => [
  seg(26, { '0-2': '#'.repeat(26), 3: '              V     V     ', 9: '   S      a a a      k    ' }, { say: [[5, 'kar', 'All the lockers are empty.'], [15, 'mak', 'All of them. Every single one.']] }),
  seg(32, { '0-9': '                 OOO            ', 9: '       r         OOO      a a   ' }, { say: [[24, 'kat', 'GOOD boy. Who’s a good bulldozer?']] }),
  seg(40, { 9: '     w                                  ', 10: '########555555555555555#################', '11-12': '########~~~~~~~~~~~~~~~#################' }, { say: [[26, 'mak', 'He’s the best bridge we’ve ever had.']] }),
  seg(12, { 9: '     G      ' }),
  seg(42, { 6: '                              V   V       ', 9: '     j            i                  a a  ', 10: '##########   hh   hh   ###################', '11-12': '##########~~~~~~~~~~~~~###################', '0-5': '                            #########     ', 8: '                                          ' }),
  seg(44, { '0-3': '#'.repeat(44), '4-9': '          ZZ                     999        ', 5: '                      s                     ', 9: '          ZZ     d      8888     999    k   ', 8: '          ZZ             888     999        ' }),
  SUM(), ROOM.flip({ 7: '                      b           ' }), GONG(), ROOM.loft('I', { 9: '               e              ' }),
  seg(34, { 3: '        #####                     ', 4: '        v   v         ##          ', 5: '        v n v         ##          ', 6: '        #####         ##          ', '0-2': '                      ##          ', '7-8': '                      NN          ', 9: ' G                    NN     a a  ' }, { mark: [[4]] }),
  seg(40, { '0-6': '       ##                               ', 6: '       ##                a a            ', '7-9': '       WW             #######           ' }),
  GONG(), ROOM.weigh({ 8: '         X          V         PP          ' }),
  SUM(), seg(24, { '0-2': '#'.repeat(24), 9: '     t             E    ' }, { say: [[10, 'kar', 'The light’s on in that classroom.'], [13, 'kat', 'Then let’s go to CLASS.']] }),
];
// ---- the morning of the feast. Three small dogs have heard the word "bath."
const gone_ = ch => () => { const c = Math.floor(act().x / T); for (let x = c; x < c + 14; x++) for (let r = 0; r < ROWS; r++) if (tileAt(x, r) === ch) return false; return true; };
const lawnTroll = () => G.ents.find(e => e.kind === 'troll' && !e.fly);
const trollStep = () => { const e = lawnTroll(), a = act(), d = e ? Math.abs(e.x + 29 - a.x - 15) : 0; return !e ? '' : e.dance > 0 ? G.act === 'kat' && d > 92 ? 'go' : 'smash' : G.act === 'mak' && d > 260 ? 'go' : 'fiddle'; };
const LT = () => [
  seg(26, { 9: '    S     a  a  a   A B F ' }, { nudge: [[0, 8, 'go']] }),
  seg(28, { 8: '           ###              ', 9: '      ###  ###    a  a      ', 10: '#########  ####  ###########', '11-12': '#########~~####~~###########' }, { nudge: [[3, 16, 'jump']] }),
  seg(24, { '0-7': '           ###          ', '8-9': '           XXX     A    ' }, { nudge: [[9.6, 11, 'smash', gone_('X')]] }),
  seg(22, { 6: '        a a a         ', '7-9': '      #######      B  ' }, { nudge: [[1, 6, 'climb', () => !G.together], [6, 13, 'hoist', () => G.together]] }),
  seg(30, { 9: '                       a  a   ', 10: '######  hhhh  hhhh  ##########', '11-12': '######~~~~~~~~~~~~~~##########' }, { nudge: [[1, 6, 'sight', () => Object.keys(G.hid).length > 0], [4, 19, 'jump']] }),
  seg(12, { 9: '     G      ' }),
  seg(30, { '8-9': '      #####                   ', 7: '             a a a            ', 10: '###########       ############', 11: '###########~~~~~~~############', 12: '###########~~~~~~~############' }, { demo: [[3, 'kar', 'My CAPE! If I hold {J} the whole way, I FLOAT!', 'cape']], nudge: [[4, 18, 'cape']] }),
  seg(32, { '0-6': '        #################       ', 9: '                 t          a a ' }, { demo: [[5, 'mak', 'A lawn troll. He’s solid rock, unless he’s DANCING. Fiddle first. Then Katla.', 'troll']], nudge: [[4, 27, trollStep]] }),
  SUM({ 9: '       y    y    y     KK   F ' }, { nudge: [[4, 21, 'sum', gone_('K')]] }),
  seg(30, { 4: '              a a a           ', '5-8': '             ######           ', 9: '           c ######      A    ' }, { nudge: [[6.5, 13, 'cheer', () => G.ents.some(e => e.type === 'cloud' && e.lined && Math.abs(e.x - act().x) < 500)], [9, 13, 'jump']] }),
  seg(30, { '0-6': '            ###               ', '7-9': '            ZZZ               ', 9: '            ZZZ        B      ' }, { nudge: [[8.8, 12, 'fire', gone_('Z')]] }),
  seg(34, { '0-7': '                    ###           ', '8-9': '                    RRR           ', 9: '      D             RRR           ' }, { wrong: [0], nudge: [[4.2, 8, 'fury', () => G.fury > 0], [18.6, 21, 'smash', () => !(G.fury > 0) || gone_('R')()]] }),
  seg(20, { 9: '     A  B   F  E    ' }),
];
// a little something for dogs who are already home
const BONUS = { r: seg(22, { 9: '   r                  ', 10: '#########OO###########', 11: '######  k s k  #######' }) };

const say = (who, t, o) => ({ who, t, ...o });
// "e" picks a face for Low-Key, Pop Pop and Bino. "do" runs when the line appears.
const STAGES = [
  {
    id: 'l1', kind: 'plat', world: 'midgard', song: 'midgard', segs: L1(), ch: 'rubble', next: 'b1', name: 'Over the Treetops', title: 'Rubble, the high road', epi: 'Great heroes are chosen by destiny, by prophecy, or by standing closest.', by: 'The Big Book of Dooms, chapter one',
    intro: [say('kat', 'He went this way. And through this wall. And through that OTHER wall.'), say('mak', 'I packed my fiddle, some robot parts, and six Cokes.'), say('kar', 'I packed a rock! He looked lonely.'), say('teach', 'Hey. I’m not following you. I’m walking in the same direction at the same speed.', { e: 5 })],
    outro: [say('kar', 'The ground’s shaking! Maybe it’s excited!'), say('kat', 'That’s not the ground. That’s SNORING.')], learn: 'Violence is never the answer. Unless the question is “How do we get past this wall?”',
  },
  {
    id: 'l2', kind: 'plat', world: 'under', song: 'nifl', dark: 1, segs: L2(), ch: 'rubble', next: 'b1', name: 'Under the Hill', title: 'Rubble, the low road', epi: 'Day one. It is dark. I am brave. Beep.', by: 'The private journal of Boltr, a robot',
    intro: [say('mak', 'He dug all this? He put in CEILINGS.'), say('kar', 'My switch LOVES the dark!'), say('rat', 'You brought SNACKS? Into a CAVE?'), say('kat', 'You didn’t?')],
    outro: [say('kar', 'It’s warm in here. And it’s breathing.'), say('kat', 'RUBBLE. Is that MY PILLOW?')], learn: 'Never eat three Takis in a row. Or do, but bring a friend with a fridge.',
  },
  {
    id: 'b1', kind: 'boss', dog: 'rubble', world: 'midgard', song: 'boss', segs: arena(0), ch: 'rubble', name: 'Rubble', title: 'He digs. That’s the problem.', epi: 'If your dog is bigger than your house, it is his house now.', by: 'Pop Pop, on real estate',
    intro: [say('rubble', 'SNRRRRRK.'), say('kat', 'He swallowed a piece of the SUN. Of course he’s enormous. That’s SO much vitamin D.'), say('kar', 'He’s still a good boy! He’s just a good boy on a bigger scale!'), say('mak', 'Nobody hurts the dog. It’s bath day. It’s just a… bigger bath.')],
    outro: [say('rubble', 'Hhhrk— *ptoo*', { free: 1, do: 'shard' }), say('kar', 'A piece of the SUN! It’s so slimy!'), say('kat', 'Look at him. He’s shaking.', { care: 'rubble' })],
    learn: 'If your dog digs up a mountain, you have to put the mountain back. It’s the law.',
  },
  {
    id: 'd1', kind: 'drive', next: 'b2', world: 'bifrost', song: 'bifrost', ch: 'solo', name: 'The Bifröst', title: 'Solo, by minivan', epi: 'The Rainbow Highway has no speed limit. Nobody thought anyone would bring a minivan.', by: 'Heimdall, crossing guard, in a complaint letter',
    intro: [say('mak', 'Everybody in! This is NAGLFAR. In the old stories it’s a ship made of dead men’s fingernails. Ours is a minivan made of old french fries.'), say('kat', 'Why does SHE get to drive?'), say('mak', 'Because last time you pulled over to straighten a stop sign. EVERY stop sign. It took nine hours.'), say('solo', 'AWOOOOO!'), say('kat', 'I call the ROOF.')],
    outro: [say('mak', 'He caught us. He’s got the BUMPER.'), say('kar', 'He looks so confused.')],
    learn: 'Always wear your seat belt. Unless you’re on the roof punching boulders, in which case, how did you even get up there?',
  },
  {
    id: 'b2', kind: 'boss', dog: 'solo', world: 'bifrost', song: 'boss', segs: arena(0), ch: 'solo', name: 'Solo', title: 'He caught the car', epi: 'He chased it for years. We never asked him what he’d DO with it.', by: 'Pop Pop, on Solo and cars',
    intro: [say('solo', 'AWOOOOOOOO!'), say('kat', 'He howled my EYEBROWS off.'), say('mak', 'Nobody howls over my solo.'), say('kar', 'He IS Solo.'), say('kat', 'There’s ice in his hair. AGAIN. So I smash the ice.'), say('mak', 'It’s matted into his FUR, Katla. You can’t hammer a haircut.'), say('kar', 'He only wants to play. Same as this morning!')],
    outro: [say('solo', 'Hrrk— *ptoo*', { free: 1, do: 'shard' }), say('kar', 'Piece of the sun! And a mitten! And another mitten! They MATCH!'), say('kat', 'He was so LOUD. And now he’s so… little.', { care: 'solo' })],
    learn: 'Be careful what you chase. Someday you’ll catch it, and then you’ll have a bumper.',
  },
  {
    id: 'd2', kind: 'drive', sled: 1, next: 'b4', world: 'midgard', song: 'bifrost', ch: 'solo', name: 'The Frozen Fjord', title: 'Solo, by sled', epi: 'I built it to last. I did not build it to turn.', by: 'Pop Pop, on sleds',
    intro: [say('pop', 'Here she is, girls. My best sled. The runners are three different lengths.', { e: 2 }), say('mak', 'There are only two runners.'), say('kat', 'Does it have BRAKES?'), say('pop', 'It’s got a bell!', { e: 2 })],
    outro: [say('kat', 'We ran out of SLED.'), say('kar', 'He caught us! He doesn’t know what to do!')],
    learn: 'A sled is a chair that has given up. Respect it.',
  },
  {
    id: 'b4', kind: 'boss', dog: 'solo', sled: 1, world: 'midgard', song: 'boss', segs: arena(0), ch: 'solo', name: 'Solo', title: 'He caught the sled', epi: 'Tall dog. Much hair. Played fetch with robot. Robot was the ball. Beep.', by: 'The private journal of Boltr, a robot',
    intro: [say('solo', 'AWOOOOOOOO!'), say('kat', 'He howled my EYEBROWS off.'), say('mak', 'Nobody howls over my solo.'), say('kar', 'He IS Solo.'), say('kat', 'There’s ice in his hair. AGAIN. So I smash the ice.'), say('mak', 'It’s matted into his FUR, Katla. You can’t hammer a haircut.'), say('kar', 'He only wants to play. Same as this morning!')],
    outro: [say('solo', 'Hrrk— *ptoo*', { free: 1, do: 'shard' }), say('kar', 'Piece of the sun! And a mitten! And another mitten! They MATCH!'), say('kat', 'He was so LOUD. And now he’s so… little.', { care: 'solo' })],
    learn: 'Be careful what you chase. Someday you’ll catch it, and then you’ll have a bumper.',
  },
  {
    id: 'l3', kind: 'plat', world: 'nifl', song: 'nifl', segs: L3(), ch: 'jupiter', next: 'b3', name: 'The Back of the Freezer', title: 'Jupiter, the cold way', epi: 'Everything in the back of the freezer is safe to eat. Everything in the back of the freezer will also look at you while you do it.', by: 'Sign on the Yggdrasil Ice Cream factory door',
    intro: [say('mak', 'Is that potato salad WALKING?'), say('kat', 'It expired in the BRONZE AGE.'), say('kar', 'It’s had a long time to think, though. I bet it’s wise!')],
    outro: [say('kat', 'Something in here is WARM.'), say('kar', 'And round. And wagging.')], learn: 'Label your leftovers. Include the date. Include the century.',
  },
  {
    id: 'l4', kind: 'plat', world: 'musp', song: 'musp', segs: L4(), ch: 'jupiter', next: 'b3', name: 'Surtr’s Barbecue', title: 'Jupiter, the hot way', epi: 'I would not say I broke the wall. I would say I fixed the hallway.', by: 'Katla Wagner, moments after the wall went away',
    intro: [say('surtr', 'WHO DARES ENTER THE KITCHEN OF FLAME? Also, do you want cheese on yours?'), say('mak', 'You’re not frozen!'), say('surtr', 'I’m a FIRE GIANT. The cold doesn’t want to talk to me.'), say('kar', 'We’re looking for a dog! Big! Floppy!'), say('surtr', 'He licked EVERYTHING. Go get him. PLEASE.')],
    outro: [say('kar', 'I can see something behind the smoke. It’s really big. It’s… wagging.')], learn: 'If you see something that needs fixing, fix it. You’ll be amazed what you can do next.',
  },
  {
    id: 'b3', kind: 'boss', dog: 'jupiter', world: 'final', song: 'boss', segs: arena(1), ch: 'jupiter', name: 'Jupiter', title: 'The biggest piece', epi: 'Met very big dog. Dog is robot’s friend now. Beep.', by: 'The private journal of Boltr, a robot',
    intro: [say('jupiter', 'BORF.'), say('kar', 'He used to fit in my LAP.'), say('mak', 'He swallowed the biggest piece. He’s got his own GRAVITY.'), say('kar', 'Jupiter! Did you eat the sun?'), say('jupiter', '…', { sleepy: 1 }), say('mak', 'That’s his “I didn’t eat it” face.'), say('kat', 'That’s his “I ate it” face. They’re the SAME FACE.')],
    outro: [say('jupiter', 'Hhhrrrk— *PTOO*', { free: 1, do: 'shard' }), say('mak', 'One big piece of sun. Also a tennis ball, two sandals, and most of a couch.'), say('kat', 'That stone. It said ONE Wagner pays for everybody. Is that TRUE?'), say('kar', '…He looks sorry. He looks a LOT sorry.', { care: 'jupiter' })],
    learn: 'Rules are carved in stone so you know exactly where to fix them.',
  },
  {
    id: 'f1', kind: 'plat', world: 'final', song: 'final', segs: LF(), ch: 'final', next: 'b5', name: 'The Long Hallway', title: 'The All-Thing Courthouse, room one', epi: 'Attendance: 0. Attendance: 0. Attendance: 0. Attendance: one squirrel. He was lost.', by: 'Low-Key’s grade book',
    intro: [
      say('kat', 'We PARKED in a SCHOOL.'), say('mak', 'I’m between the lines. Look at that. BETWEEN the LINES.'), say('bino', 'The Sun Stone’s right behind his classroom. It would be.', { e: 4 }), say('kat', 'Is this how it went at HEYMAGEDDON?'), say('bino', 'No, sugar. We used the stairs.', { e: 6 }), say('pop', 'Still got your sisters, Katla?', { e: 1 }), say('kat', '…Always.'),
      say('bino', 'Then go on. And whatever that stone asks for, you don’t have to answer fast.', { e: 6 }),
    ],
    outro: [say('mak', 'Room one. There’s a light on.'), say('kar', 'There’s ONE desk.')], learn: 'If a hallway is quiet, it might be because nobody ever came.',
  },
  {
    id: 'b5', kind: 'boss', exam: 1, world: 'final', song: 'boss', segs: arena(0), ch: 'final', name: 'The Final Exam', title: 'Low-Key, wide awake', epi: 'Please bring: one pencil, one hammer, one fiddle, one dream.', by: 'The syllabus',
    intro: [
      say('teach', 'Oh. You came. To CLASS.', { e: 1 }), say('kat', 'We came for the SUN.'), say('teach', 'It’s right behind me. But I can’t just… There’s a test. There has to be a test. I made it myself. It took me a hundred years.', { e: 4 }),
      say('mak', 'And if we pass?'), say('teach', 'Then I’ll move. Low-key, nobody’s ever passed. Nobody’s ever STARTED.', { e: 6 }),
      say('teach', 'Smash the right answer. Please don’t smash the wrong ones. I carved those by hand.', { e: 4 }),
    ],
    outro: [
      say('teach', 'That’s… all of them. You got all of them.', { e: 1 }), say('teach', 'Nobody ever stayed past question one.', { e: 6 }), say('kar', 'It was a good test.'), say('teach', '…Could you say that again, but slower?', { e: 2 }),
    ],
    learn: 'Sometimes the villain only needed somebody to show up.',
  },
  // ---- bath day
  {
    id: 't1', tut: 1, kind: 'plat', world: 'summer', song: 'feast', segs: LT(), ch: 'bath', next: 't2', name: 'Bath Day', title: 'The morning before', epi: 'Nobody goes to the feast dirty. NOBODY. That means you, Rubble.', by: 'A note on Bino’s fridge',
    intro: [say('bino', 'Feast’s at noon, girls. Three dogs. One tub.', { e: 1 }), say('jupiter', '…', { free: 1 }), say('rubble', '…', { free: 1 }), say('kar', 'Uh-oh. They know the word “tub.”')], outro: [say('kat', 'Out of tricks, boys?'), say('mak', 'Jupiter just… got in by himself.'), say('kar', 'Small king.')], learn: '',
  },
  { id: 't2', tut: 1, kind: 'boss', dog: 'rubble', world: 'summer', song: 'feast', segs: arena(0), ch: 'bath', next: 't3', name: 'Rubble’s Bath', title: '', epi: '', by: '', intro: [say('kar', 'Where’s his collar?'), say('kat', 'Under all that MUD.')], outro: [say('kat', 'ONE down.')], learn: '' },
  { id: 't3', tut: 1, kind: 'boss', dog: 'solo', world: 'summer', song: 'feast', segs: arena(0), ch: 'bath', name: 'Solo’s Bath', title: '', epi: '', by: '', intro: [say('solo', 'AWOOOO!', { free: 1 }), say('mak', 'What’s stuck in his HAIR?')], outro: [say('bino', 'Look at that. Clean dogs. Go on, girls. Go be loud somewhere.', { e: 2 })], learn: '' },
];
const SI = id => STAGES.findIndex(q => q.id === id);

const WRONG_LINES = [
  'A crooked painting! *tap tap* There. Now it’s a LANDSCAPE, not a SLIDE!', 'A lost shopping cart! Come on, buddy. Let’s get you HOME.',
  'These plates are all facing each other! *clink clink* There. STARING CONTEST over.', '“ONE Wagner pays.” That’s a TYPO. *chip chip* “ALL of us help.” There. FIXED it!'];
const QUIPS = {
  pit: ['Low-key, I saw that.', 'And that was the end of the story. No, wait. Let me check my lesson plan. No, they get back up.', 'She fell the way a piano falls: briefly, and with a lot of opinions at the bottom.', 'The hole was not hidden. I want to be clear about that. It was a large, honest hole.', 'Gravity: still working. That’s science class done for today.', 'That jump was like a sandwich with no bread. Everything important was missing.', 'Bold. Wrong, but bold.', 'For a moment, she flew. It was a short moment. It pointed down.'],
  out: ['And so our heroes were defeated. Then someone hit a gong and they decided not to be.', 'Let’s say that was a dream sequence.', 'I’d like it on record that I did nothing. That was all you.', 'I’m marking that one “needs improvement.”'],
  tink: ['OW. He’s made of rock. I might need a different tool. Like a VIOLIN.', 'Punching didn’t work. I’m told there’s a “Plan B.”', 'He needs to be dancing first. Obviously. I was checking.'],
  poof: ['And STAY improved.', 'Posture! Work on it!', 'You’ll thank me later.', 'He’s gone home to think about it.', 'That one’s for slouching.', 'That was my HAPPY smash.', 'Next time, KNOCK.', 'You had a shoelace untied. Now you have a bigger problem.', 'Constructive criticism!', 'I give that landing a four.', 'He was mouth-breathing. At ME.', 'One star. Would smash again.', 'That’s for not using your blinker.', 'Return to sender!', 'I warned you. In my head. Loudly.', 'You’re blocking the VIEW.', 'Who chews like that? WHO?', 'Did you wash those hands? You don’t even HAVE a left hand.', 'Bedtime!', 'He put the milk in before the cereal. I could just tell.', 'Consider that a high five. For your face.', 'Undead? Un-YOU’RE-WELCOME.', 'That’s what happens when you stand THERE.', 'I’d say sorry, but I have standards.', 'And take your smell with you!', 'Somebody write that one down.', 'This is a LIBRARY VOICE hammer. You should hear the loud one.', 'You left one second on the microwave. ONE SECOND.', 'Personal space! Look it up!', 'Gravity will finish the lecture.', 'I aimed for the sky and I did NOT miss.', 'Tell your friends. Tell them to stand up STRAIGHT.', 'He looked at my snacks.', 'Flawless. The swing, I mean. He was a mess.', 'That’s a no from me.', 'Socks with sandals. In WINTER.', 'I counted to three. I skipped one and two.', 'Your form was sloppy. Mine was gorgeous.', 'Goodbye! Drink water!', 'He said “expresso.” Probably.', 'This hammer has a name now. It’s “No.”', 'Oops. Said nobody. Ever.', 'He’ll be fine. He was already dead.', 'You call that LURKING? I’ve seen better lurking from a couch.', 'Out of my way. I’m being heroic.', 'There’s a line, and it starts behind ME.', 'He left the shopping cart in the parking spot. I can SMELL it.', 'I do my own stunts. He does them too, apparently.', 'Weather report: falling zombie.', 'That was barely a swing. That was a WAVE.', 'You’ve been recycled!', 'I’m like a dentist. But for everything.', 'Nobody hums off-key near my sister.', 'Wrong level, buddy.', 'Clean up after yourself! Oh. Right. I just did.', 'And the crowd goes wild. The crowd is Kára.', 'You blinked. I respect nothing about that.', 'That’s going in my diary.', 'He double-dipped. I know the type.', 'You’ve been voted off this bridge. I had the only vote.', 'I make it look easy because it IS.', 'Try decaf!', 'Hammer time is ALL the time.', 'If you can read this, you’re flying.'],
  tpoof: ['Lovely dancer. Terrible catcher.', 'He’ll land eventually. Trolls always do.', 'Ten out of ten. Great distance.', 'He was in the middle of a twirl. That’s cold, Katla.', 'I hadn’t finished the second verse!', 'That’s four hundred pounds of regret.', 'He’ll be back. He left his rhythm here.', 'Somewhere, a tree is about to have a bad day.'],
  wall: ['That wall had it coming. It knows what it did.', 'I’ve made a door. You’re welcome.', 'Load-bearing? Not anymore!', 'I don’t open doors. I open WALLS.', 'It was crooked. Now it’s gravel. Gravel can’t BE crooked.', 'Knock knock.', 'Somebody built that with no pride at all.', 'Renovation!', 'It was in the way. That’s a crime in at least one country. Mine.', 'Pop Pop’s going to want those bricks.'],
  rock: ['That rock was wobbly. Somebody could’ve TRIPPED.', 'It was looking at me.', 'Landscaping!', 'It was 400 million years old and it NEVER improved.', 'Two rocks now. You’re welcome, rock fans.', 'It started it.', 'That’s the third-rudest rock I’ve met.', 'I was told there’d be apples in these.', 'Sit up straight! Oh. You’re a rock. Still.', 'Now it’s pebbles. Pebbles know their place.', 'Rock, paper, HAMMER.', 'It was in the way of my walk. I’m WALKING here.', 'Somebody had to. It was me. It’s always me.', 'Geology is over.', 'It didn’t even try to dodge.', 'I feel better. I felt fine before. I feel better.'],
  thrown: ['Wheeeee!', 'I can see our house from here!', 'I trust yoooooou!', 'Best sister ever!', 'Hello, birds!'],
  brick: [['kat', 'Kára. You turned on a WALL.'], ['mak', 'I’m stuck behind your ELECTRICITY.'], ['kat', 'I have been defeated by a LAMP.'], ['kar', 'It’s a very SPECIFIC light! It’s also a very specific wall!'], ['mak', 'Who wires a light to a BRICK? I have notes.'], ['kat', 'Turn it off. TURN IT OFF. I’m losing to INTERIOR DESIGN.'], ['kar', 'Oops! That’s the side effect!'], ['mak', 'Fun fact: gold bricks are heavy. Less fun fact: I can’t leave.'], ['kat', 'I could smash it, but it’s made of BRIGHTNESS.'], ['kar', 'Look how SHINY our problem is!'], ['kat', 'This is why nobody lets you near the light switch at HOME.'], ['mak', 'Step one: click it. Step two: apologize to Katla.']],
  brickdark: [['kat', 'Now there’s a wall because it’s DARK? Pick ONE!'], ['mak', 'So it’s a wall when it’s off. That’s not a light switch. That’s a door with moods.'], ['kar', 'These bricks are shy! They only come out in the dark!']],
  nothrow: ['Nobody close enough to throw. I’ve considered throwing myself.', 'I need a sister to throw. Any sister.'],
  happy: ['No sad clouds here! That’s also nice!', 'I’m proud of this rock. It’s doing great.', 'You know what’s good about today? The sky’s still up there!', 'Somewhere, a goat is having a wonderful day.', 'We’re lost, but we’re lost TOGETHER!'],
  botdie: ['Boltr’s journal: “Day over. Beep.”', 'Boltr is fine. He keeps a spare Boltr.', 'He died as he lived: walking in a straight line.'],
  far: ['They can’t hear you. Get closer, or find a gong.', 'Too far! Or there’s a wall in the way. Walls are rude like that.'],
  nopush: ['Too heavy! This is a Katla-sized crate.', 'It won’t budge. I pushed it with my whole mind.'],
  idle: [['kat', 'Are we WAITING for something? I don’t wait well.'], ['mak', 'Boltr has composed a poem. “Beep. Beep beep. Beep.” It’s about loss.'], ['kar', 'I like this part. Nothing’s on fire!'], ['kat', 'If I were a tree, I’d be a better tree than that one.'], ['mak', 'I could invent a faster way to stand here.'], ['kar', 'That cloud looks like a slightly different cloud!'], ['heim', 'I CAN SEE YOU STANDING STILL. FROM HERE. IT’S VERY GOOD STANDING.'], ['heim', 'I SEE THE PROBLEM. IT’S THE PART WHERE NOBODY’S MOVING.']],
};
// a shuffled bag: every line gets its turn before any line comes back
const BAGS = {}; const bag = k => { const b = BAGS[k] ||= []; if (!b.length) { b.push(...QUIPS[k].map((_, i) => i).sort(() => Math.random() - .5)); if (b[b.length - 1] === BAGS[k + '!']) b.unshift(b.pop()); } const i = b.pop(); BAGS[k + '!'] = i; return QUIPS[k][i]; };
const quip = () => { if (G.cool.qp > 0) return; G.cool.qp = 1.1; bubble('kat', bag('poof')); };
const TIPS = ['Pop Pop says: measure nothing, cut everything. Please do not take this tip near a real board.', 'Bino says: back in my day, numbers didn’t exist. We had “some,” and we were GRATEFUL.', 'A troll’s favorite dance is “the one where I don’t step on you.”', 'Boltr has never lost a staring contest. Boltr has no eyelids.', 'Real Vikings didn’t wear horned helmets. Nobody has been brave enough to tell Katla.', 'Lost socks are worth nothing. Collect them anyway. That’s what makes it noble.', 'This tip has been replaced by a squirrel.', 'If you can read this, you’re doing better than most trolls.'];

function compile(st) {
  const W = st.segs.reduce((a, s) => a + s.w, 0), g = Array.from({ length: ROWS }, () => Array(W).fill(' ')), L = { w: W, g, ents: [], demos: [], clues: [], sums: [], nudges: [], says: [], marks: [], friends: [], start: null, gongs: [] };
  let x0 = 0, wi = 0; const wrongs = st.segs.flatMap(s => s.wrong || []);
  for (const s of st.segs) {
    const rows = {}; for (const k in s.rows) { const [a, b] = k.split('-').map(Number); for (let r = a; r <= (b ?? a); r++) if (!(r in rows) || b === undefined) rows[r] = s.rows[k]; }
    for (let r = 0; r < ROWS; r++) {
      const q = rows[r] ?? (r > 9 ? GND(s.w) : ''); if (q.length > s.w) throw Error(`${st.id} row ${r} is ${q.length} wide, not ${s.w}: ${q}`);
      for (let i = 0; i < q.length; i++) {
        const ch = q[i], c = x0 + i; if (ch === ' ') continue; if ('#=XRhvW~^LMNPQ1234589ZOK'.includes(ch)) { g[r][c] = ch; continue; }
        const e = { ch, c, r, x: c * T, y: r * T };
        if (ch === 'S') L.start = { x: c * T + 9, y: r * T + 2 }; else if (ch === 'G') { e.type = 'gong'; e.n = L.gongs.length; L.gongs.push(e); L.ents.push(e); }
        else if (ch === 'E') { e.type = 'exit'; L.exit = e; L.ents.push(e); } else if (ch === 'D') { e.type = 'wrong'; e.k = wrongs[wi++]; L.ents.push(e); }
        else if ('di'.includes(ch)) L.ents.push(Object.assign(e, { type: 'foe', kind: 'draugr', ghost: ch === 'i', w: 30, h: 46, y: r * T + 2, x: c * T + 9 }));
        else if ('ef'.includes(ch)) L.ents.push(Object.assign(e, { type: 'foe', kind: 'draugr', throws: ch === 'e', fast: ch === 'f', w: 30, h: 46, y: r * T + 2, x: c * T + 9 })); else if (ch === 'b') L.ents.push(Object.assign(e, { type: 'foe', kind: 'raven', w: 38, h: 28, y: r * T + 10, x: c * T + 5 })); else if (ch === 'V') L.ents.push(Object.assign(e, { type: 'icicle' })); else if (ch === 'u') L.ents.push(Object.assign(e, { type: 'rune' }));
        else if (ch === 'y') { let s = L.sums.find(q => q.x0 === x0); if (!s) L.sums.push(s = { x0, ...HW.sum(st.tut ? 1 : Store.d.lvl || 1), got: 0, bad: 0 }); L.ents.push(Object.assign(e, { type: 'num', sum: s, v: s.opts[s.got++] })); s.col = x0 + rows[8].indexOf('K'); }
        else if ('ABF'.includes(ch)) L.ents.push(Object.assign(e, { type: 'pup', k: { A: 'rubble', B: 'solo', F: 'jupiter' }[ch], w: 40, h: 46, d: 230 + 'ABF'.indexOf(ch) * 40 }));
        else if ('tI'.includes(ch)) L.ents.push(Object.assign(e, { type: 'foe', kind: 'troll', ghost: ch === 'I', w: 58, h: 84, y: r * T - 36, x: c * T - 5 }));
        else if (ch === 'C') L.ents.push(Object.assign(e, { type: 'crate', w: 46, h: 46, x: c * T + 1, y: r * T + 2 })); else if (ch === 'c') L.ents.push(Object.assign(e, { type: 'cloud', w: 96, h: 40, y: r * T + 6 }));
        else if ('lmno'.includes(ch)) L.ents.push(Object.assign(e, { type: 'lever' })); else if ('pq'.includes(ch)) L.ents.push(Object.assign(e, { type: 'plate' }));
        else if (ch === 'a') L.ents.push(Object.assign(e, { type: 'apple' })); else if (ch === 's') L.ents.push(Object.assign(e, { type: 'sock' })); else if (ch === 'k') L.ents.push(Object.assign(e, { type: 'can' })); else if ('rwj'.includes(ch)) L.ents.push(Object.assign(e, { type: 'paw', dog: { r: 'rubble', w: 'solo', j: 'jupiter' }[ch] })); else throw Error('unknown tile ' + ch);
      }
    }
    (s.demo || []).forEach(q => L.demos.push({ c: x0 + q[0], who: q[1], t: q[2], k: q[3] })); (s.nudge || []).forEach(n => L.nudges.push([x0 + n[0], x0 + n[1], n[2], n[3]])); (s.clue || []).forEach(q => L.clues.push({ x: (x0 + q[0]) * T, k: q[1] })); (s.say || []).forEach(h => L.says.push({ c: x0 + h[0], who: h[1], t: h[2] })); (s.mark || []).forEach(m => L.marks.push(x0 + m[0]));
    if (s.friends2) L.friends.push({ k: 'rubble', x: (x0 + s.w - 11) * T }, { k: 'solo', x: (x0 + s.w - 7.4) * T });
    x0 += s.w;
  }
  L.ents.filter(e => e.type === 'sock').forEach((e, i) => e.n = i); L.ents.filter(e => e.type === 'apple').forEach((e, i) => e.n = i); L.ents.filter(e => e.type === 'can').forEach((e, i) => e.n = i); L.ents.filter(e => e.type === 'rune').forEach((e, i) => { e.n = i; e.got = Store.d.runes.includes(st.id + 'u' + i) ? 1 : 0; });
  return L;
}
