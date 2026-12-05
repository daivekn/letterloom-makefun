// Letterloom's dictionary: common English words of three to eight letters, chosen for this game.
// The board weaver plants some of these on every fresh grid, and the game accepts a woven path
// only when its letters spell one of them. Kept as space-separated text so the whole dictionary
// is a few lines of source.

const THREE =
  'ace act add age ago aid aim air ale all and ant ape apt arc are ark arm art ash ask ate awe axe ' +
  'bad bag ban bar bat bay bed bee beg bet bib bid big bin bit boa bob bog boo bow box boy bud bug bum bun bus but buy bye ' +
  'cab can cap car cat cod cog con coo cop cow coy cry cub cue cup cur cut ' +
  'dab dad dam day den dew did die dig dim din dip doc doe dog don dot dry dub dud due dug dun duo dye ' +
  'ear eat ebb eel egg ego elf elk elm end era err eve ewe eye ' +
  'fab fad fan far fat fax fed fee fen few fig fin fir fit fix flu fly foe fog for fox fry fun fur ' +
  'gab gag gal gap gas gay gee gel gem get gig gin god goo got gum gun gut guy gym ' +
  'had hag ham has hat haw hay hen her hew hex hey hid hip his hit hog hop hot how hub hue hug hum hun hut ' +
  'ice icy ill ink inn ion ire irk its ivy ' +
  'jab jag jam jar jaw jay jet jig job jog jot joy jug jut ' +
  'keg ken key kid kin kit ' +
  'lab lad lag lam lap law lay led leg let lid lie lip lit lob log loo lop lot low lug ' +
  'mad man map mat max may men met mew mix mob mom moo mop mow mud mug mum ' +
  'nab nag nam nap nay net new nib nil nip nit nob nod nog nom non nor not now nub nut ' +
  'oak oar oat odd ode off oft oil old one orb ore ' +
  'pad pal pam pan pap par pas pat paw pay pea peg pen pep per pes pet pew ' +
  'qua que qui quo ' +
  'rag ram ran rap rat raw ray red ref reg rem ren rep res ret rev rex rib rid rig rim rip rob rod roe rot row rub rud rue rug rum run rut rye ' +
  'sad sag sap sat saw say sea see set sew sex she shy sib sic sin sip sir sis sit six sob sod sol son sop sos sow soy sub sue sum sun sup ' +
  'tab tag tam tan tap tar tat taw tax tea ted tee ten tic tie tin tip tis tit toe tog tom ton too top tor tot tow toy tub tug tum tun tup tur tus tut tux ' +
  'urn use ' +
  'van vat vee veg vet vex via vid vie vim vin vip vis viz ' +
  'wad wag wan war was wat wax way web wed wee wen wet wig win wis wit wiz wok won woo wow ' +
  'yak yam yan yap yar yas yat yaw yay ' +
  'zag zap zax zed zee zen zig zip zit zoo';

const FOUR =
  'able acid aged aide airy alarm album alert alike alive alley allow ally alone along aloud alpha also altar alter amber amid among ample amuse angel angle angry ankle annex annoy annual answer antler anvil apart apex apple apply apron aqua arch area arena argue arise armed armor aroma arose around array arrow arson askew aside asleep aspect assess asset assign assist assume assure astray astute atlas atom atone attach attack attain attempt attend attic attire attract audio audit aunt aura auto avail avenge avenue avert avid avoid await awake award aware away awful awoke awry axis axle axiom azure ' +
  'baby back bacon badge badly bagel bail bait bake bald bale balk ball balm band bane bang bank banner bare bark barn baron barrel barren base bash basic basil basin basis bask bass batch bath baton batter battle bawdy bawl bay bazaar ' +
  'beach bead beak beam bean bear beat beau beauty beaver because beck beckon become bedlam bedpan beef beehive beeline beep beer beeswax beet befall befit before befoul befriend beg beget beggar begin begird begone begrudge beguile behalf behave behead behest behind behold behove beige being belay belch belfry belie belief bell belle bellhop bellman bellows bellow belly belong below belt beluga bemoan bemuse bench bend bendy beneath benefit benign benison bent benumb benzene benzoin benzol benzole benzyl';

const THEME =
  'apple banana orange grape lemon melon peach pear plum kiwi mango berry cherry fig date olive almond walnut hazel acorn ' +
  'garden flower rose tulip daisy lily iris violet petal leaf stem root branch seed bloom pollen nectar meadow forest grove ' +
  'river lake ocean sea pond stream brook falls shore coast beach island cliff cave valley canyon desert dune oasis ' +
  'sun moon star comet planet orbit galaxy nebula cosmos lunar solar eclipse dawn dusk twilight midnight noon ' +
  'cat dog bird fish horse cow pig sheep goat hen duck frog bear wolf fox deer mouse rabbit turtle snake eagle owl ' +
  'red blue green gold silver copper bronze amber ivory coral jade ruby pearl opal topaz quartz crystal diamond ' +
  'happy joyful merry glad cheer smile laugh dance sing song music rhythm melody harmony chorus verse ' +
  'bread butter cheese milk cream honey sugar salt pepper spice herb basil mint sage thyme rosemary ' +
  'table chair desk lamp door window wall floor roof stairs bridge tower castle cottage cabin barn ' +
  'book page story poem novel tale fable myth legend saga chapter verse letter word sentence ' +
  'quick slow fast swift rapid steady gentle quiet loud soft bright dark warm cool cold hot ' +
  'run jump swim climb fly walk dance skip hop leap crawl slide spin twirl ' +
  'love hope dream wish wonder magic mystery secret treasure adventure journey quest voyage ' +
  'friend family mother father sister brother baby child elder neighbor guest host ' +
  'morning evening night today tomorrow yesterday spring summer autumn winter season ' +
  'rain snow wind storm thunder lightning rainbow cloud fog mist frost ice hail ' +
  'fire flame ember spark smoke ash coal wood stone rock sand clay glass metal ' +
  'heart mind soul spirit body hand eye ear nose mouth tooth tongue hair ' +
  'king queen prince royal crown throne palace knight dragon wizard witch fairy elf dwarf goblin ' +
  'ship boat sail anchor harbor port dock pier lighthouse beacon compass map chart ' +
  'train wagon wheel road path trail street lane avenue plaza market shop store ' +
  'gold coin jewel gem crown ring necklace bracelet earring brooch pendant ' +
  'sword shield spear arrow bow armor helmet banner flag drum horn bell ' +
  'feather wing claw horn hoof paw tail fin scale shell beak ' +
  'thread needle cloth silk wool linen cotton velvet satin ribbon button ' +
  'candle lantern torch lamp mirror window curtain carpet cushion pillow blanket ' +
  'kitchen garden orchard vineyard meadow pasture barn stable coop hive nest den burrow ' +
  'mountain hill peak ridge slope summit glacier volcano crater canyon gorge ravine ' +
  'desert jungle tundra savanna prairie steppe marsh swamp bog fen moor heath ' +
  'cactus bamboo palm pine oak maple birch cedar willow elm ash poplar ' +
  'carrot potato tomato onion garlic ginger pepper cucumber lettuce cabbage spinach ' +
  'wheat barley oat rye corn rice millet sorghum quinoa lentil bean pea chickpea ' +
  'coffee tea cocoa juice cider wine ale beer soda lemonade nectar broth soup stew ' +
  'breakfast lunch dinner supper feast picnic banquet snack brunch buffet ' +
  'january february march april may june july august september october november december ' +
  'monday tuesday wednesday thursday friday saturday sunday weekend weekday holiday ' +
  'north south east west central upper lower inner outer front back left right ' +
  'above below beside between among through across along around behind beyond within without ' +
  'always never often sometimes rarely usually finally suddenly gently quietly loudly happily ' +
  'brave bold kind gentle wise clever merry jolly proud humble loyal honest fair ' +
  'tiny huge giant small large wide narrow deep shallow thick thin heavy light ' +
  'round square circle triangle diamond oval spiral wave zigzag stripe spot ' +
  'first second third fourth fifth sixth seventh eighth ninth tenth last next final ' +
  'begin start finish end complete whole part piece half quarter double triple single ' +
  'open close shut lock unlock push pull lift drop throw catch kick hit miss ' +
  'build make create draw paint write read sing play work rest sleep wake dream ' +
  'ask answer call shout whisper listen hear see look watch feel touch taste smell ' +
  'give take bring carry send receive keep lose find hide seek show teach learn ' +
  'come go arrive leave stay wait hurry rush wander roam travel journey return ' +
  'grow shrink rise fall climb sink float fly swim dive splash drip pour ' +
  'shine glow sparkle twinkle flicker gleam shimmer blaze flare beam ray ' +
  'laugh smile grin giggle chuckle cheer clap dance sing hum whistle ' +
  'cry sob sigh groan moan scream shout yell whisper murmur mutter ' +
  'letter word weave chain golden quest score level timer board tile path grid loom thread yarn warp weft shuttle spindle bobbin fabric cloth stitch knot loop braid plait twist twine cord rope string ribbon lace fringe tassel button needle thimble scissors shears';

const ALL_WORDS = (THREE + ' ' + FOUR + ' ' + THEME)
  .toUpperCase()
  .split(/\s+/)
  .filter((word) => /^[A-Z]{3,8}$/.test(word));

export const WORDS = [...new Set(ALL_WORDS)];
export const WORD_SET = new Set(WORDS);

/** Words of a given length, for planting on the board and for quests. */
export function wordsOfLength(length) {
  return WORDS.filter((word) => word.length === length);
}

/** Whether `word` (any case) is in the dictionary. */
export function isWord(word) {
  return WORD_SET.has(word.toUpperCase());
}

/** Long words the board weaver likes to plant, so every board hides a prize. */
export const PRIZE_WORDS = WORDS.filter((word) => word.length >= 6 && word.length <= 7);
