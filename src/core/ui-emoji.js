/**
 * ui-emoji.js — Sélecteur d'emojis : bouton 😀 près du champ de saisie +
 * panneau avec recherche (EN/FR), onglets par catégorie, emojis récents
 * persistés (BTTStore). 100 % local : jeu de données embarqué, aucune
 * requête réseau (cohérent avec la politique « no external network »).
 */
(function () {
  'use strict';

  // -- Jeu de données -------------------------------------------------------
  // Format : [ emoji, 'nom anglais + mots-clés (dont FR pour la recherche)' ]
  var CATS = [
    { id: 'smileys', icon: '😀', items: [
      ['😀', 'grinning face cheerful cheery grin happy laugh nice smile smiling teeth smileys'],
      ['😃', 'grinning face big eyes awesome grin happy mouth open smile smiling teeth'],
      ['😄', 'grinning face smiling eyes eye grin happy laugh lol mouth open smile'],
      ['😁', 'beaming face smiling eyes eye grin grinning happy nice smile teeth smileys'],
      ['😆', 'grinning squinting face closed eyes haha hahaha happy laugh lol mouth open'],
      ['😅', 'grinning face sweat cold dejected excited mouth nervous open smile smiling stress'],
      ['🤣', 'rolling floor laughing crying face funny haha happy hehe hilarious joy laugh'],
      ['😂', 'face tears joy crying feels funny haha happy hehe hilarious laugh lmao'],
      ['🙂', 'slightly smiling face happy smile slight smileys emoji emoticon symbol'],
      ['🙃', 'upside down face hehe smile smileys emoji emoticon symbol icon'],
      ['🫠', 'melting face disappear dissolve embarrassed haha heat hot liquid lol melt sarcasm'],
      ['🫫', 'cracking face breaking crumbling masking resilience reveal tension transformation smileys'],
      ['😉', 'winking face flirt heartbreaker sexy slide tease wink winks smileys'],
      ['😊', 'smiling face eyes blush eye glad satisfied smile closed smileys'],
      ['😇', 'smiling face halo angel angelic angels blessed fairy fairytale fantasy happy innocent'],
      ['🥰', 'smiling face hearts adore crush heart ily love romance smile you smileys'],
      ['😍', 'smiling face heart eyes 143 bae eye feels hearts ily kisses love'],
      ['🤩', 'star struck excited eyes face grinning smile starry eyed wow smileys'],
      ['😘', 'face blowing kiss adorbs bae flirt heart ily love lover miss muah'],
      ['😗', 'kissing face 143 date dating flirt ily kiss love smooch smooches xoxo'],
      ['☺️', 'smiling face happy outlined relaxed smile smileys emoji emoticon symbol'],
      ['😚', 'kissing face closed eyes 143 bae blush date dating eye flirt ily'],
      ['😙', 'kissing face smiling eyes 143 closed date dating eye flirt ily kiss'],
      ['🥲', 'smiling face tear glad grateful happy joy pain proud relieved smile smiley'],
      ['😋', 'face savoring food delicious eat full hungry savor smile smiling tasty um'],
      ['😛', 'face tongue awesome cool nice party stuck out sweet smileys'],
      ['😜', 'winking face tongue crazy epic eye funny joke loopy nutty party stuck'],
      ['🤪', 'zany face crazy eye eyes goofy large small smileys emoji'],
      ['😝', 'squinting face tongue closed eye eyes gross horrible omg stuck out taste'],
      ['🤑', 'money mouth face paid smileys emoji emoticon symbol icon character'],
      ['🤗', 'smiling face open hands hug hugging smileys emoji emoticon symbol'],
      ['🤭', 'face hand over mouth giggle giggling oops realization secret shock sudden surprise'],
      ['🫢', 'face open eyes hand over mouth amazement awe disbelief embarrass gasp omg'],
      ['🫣', 'face peeking eye captivated embarrass hide hiding peek peep scared shy stare'],
      ['🤫', 'shushing face quiet shh shush smileys emoji emoticon symbol icon'],
      ['🤔', 'thinking face chin consider hmm ponder pondering wondering wtf smileys'],
      ['🫡', 'saluting face ok good luck maam respect salute sir troops yes smileys'],
      ['🤐', 'zipper mouth face keep quiet secret shut zip smileys emoji'],
      ['🤨', 'face raised eyebrow disapproval disbelief distrust emoji hmm mild skeptic skeptical skepticism'],
      ['😐', 'neutral face awkward blank deadpan expressionless fine jealous meh oh shade straight'],
      ['😑', 'expressionless face awkward dead fine inexpressive jealous meh not oh omg straight'],
      ['😶', 'face without mouth awkward blank expressionless mouthless mute quiet secret silence silent'],
      ['🫥', 'dotted line face depressed disappear hidden hide introvert invisible meh whatever wtv'],
      ['😶‍🌫️', 'face clouds absentminded fog head smileys emoji emoticon symbol icon'],
      ['😏', 'smirking face boss dapper flirt homie kidding leer shade slick sly smirk'],
      ['😒', 'unamused face bored fine jealous jel jelly pissed smh ugh uhh unhappy'],
      ['🙄', 'face rolling eyes eyeroll shade ugh whatever smileys emoji emoticon'],
      ['😬', 'grimacing face awk awkward dentist grimace grinning smile smiling smileys'],
      ['😮‍💨', 'face exhaling blow blowing exhale exhausted gasp groan relief sigh smiley smoke'],
      ['🤥', 'lying face liar lie pinocchio smileys emoji emoticon symbol icon'],
      ['🫨', 'shaking face crazy daze earthquake omg panic shock surprise vibrate whoa wow'],
      ['🙂‍↔️', 'head shaking horizontally no shake smileys emoji emoticon symbol icon'],
      ['🙂‍↕️', 'head shaking vertically nod yes smileys emoji emoticon symbol icon'],
      ['😌', 'relieved face calm peace relief zen smileys emoji emoticon symbol'],
      ['😔', 'pensive face awful bored dejected died disappointed losing lost sad sucks smileys'],
      ['😪', 'sleepy face crying good night sad sleep sleeping tired smileys'],
      ['🤤', 'drooling face drool smileys emoji emoticon symbol icon character unicode'],
      ['😴', 'sleeping face bed bedtime good goodnight nap night sleep tired whatever yawn'],
      ['🫩', 'face bags under eyes bored exhausted fatigued late sleepy tired weary eye'],
      ['😷', 'face medical mask cold dentist dermatologist doctor dr germs medicine sick smileys'],
      ['🤒', 'face thermometer ill sick smileys emoji emoticon symbol icon character'],
      ['🤕', 'face head bandage hurt injury ouch smileys emoji emoticon symbol'],
      ['🤢', 'nauseated face gross nasty sick vomit smileys emoji emoticon symbol'],
      ['🤮', 'face vomiting barf ew gross puke sick spew throw up vomit smileys'],
      ['🤧', 'sneezing face fever flu gesundheit sick sneeze smileys emoji emoticon'],
      ['🥵', 'hot face dying feverish heat panting red faced stroke sweating tongue smileys'],
      ['🥶', 'cold face blue faced freezing frostbite icicles subzero teeth smileys'],
      ['🥴', 'woozy face dizzy drunk eyes intoxicated mouth tipsy uneven wavy smileys'],
      ['😵', 'face crossed out eyes dead dizzy feels knocked sick tired smileys'],
      ['😵‍💫', 'face spiral eyes confused dizzy hypnotized omg smiley trouble whoa woah woozy'],
      ['🤯', 'exploding head blown explode mind mindblown no shocked way smileys'],
      ['🤠', 'cowboy hat face cowgirl smileys emoji emoticon symbol icon character'],
      ['🥳', 'partying face bday birthday celebrate celebration excited happy hat hooray horn party'],
      ['🥸', 'disguised face disguise eyebrow glasses incognito moustache mustache nose person spy tache'],
      ['😎', 'smiling face sunglasses awesome beach bright bro chilling cool rad relaxed shades'],
      ['🤓', 'nerd face brainy clever expert geek gifted glasses intelligent smart smileys'],
      ['🧐', 'face monocle classy fancy rich stuffy wealthy smileys emoji emoticon'],
      ['😕', 'confused face befuddled confusing dunno frown hm meh not sad sorry sure'],
      ['🫤', 'face diagonal mouth confused confusion disappointed doubt doubtful frustrated frustration meh skeptical'],
      ['😟', 'worried face anxious butterflies nerves nervous sad stress stressed surprised worry smileys'],
      ['🙁', 'slightly frowning face frown sad slight smileys emoji emoticon symbol'],
      ['☹️', 'frowning face frown sad white frowning2 smileys emoji emoticon symbol'],
      ['😮', 'face open mouth believe forgot omg shocked surprised sympathy unbelievable unreal whoa'],
      ['😯', 'hushed face epic omg stunned surprised whoa woah smileys emoji'],
      ['😲', 'astonished face cost no omg shocked totally way smileys emoji'],
      ['😳', 'flushed face amazed awkward crazy dazed dead disbelief embarrassed geez heat hot'],
      ['🫪', 'distorted face anxiety bloated panic shocked surprised vulnerable smileys emoji'],
      ['🥺', 'pleading face begging big eyes mercy not please pretty puppy sad why'],
      ['🥹', 'face holding back tears admiration aww cry embarrassed feelings grateful gratitude joy'],
      ['😦', 'frowning face open mouth caught frown guard scared scary surprise what wow'],
      ['😧', 'anguished face forgot scared scary stressed surprise unhappy what wow smileys'],
      ['😨', 'fearful face afraid anxious blame fear scared worried smileys emoji'],
      ['😰', 'anxious face sweat blue cold eek mouth nervous open rushed scared yikes'],
      ['😥', 'sad but relieved face anxious call close complicated disappointed not sweat time'],
      ['😢', 'crying face awful cry feels miss sad tear triste unhappy smileys'],
      ['😭', 'loudly crying face bawling cry sad sob tear tears unhappy smileys'],
      ['😱', 'face screaming fear epic fearful munch scared scream screamer shocked surprised woah'],
      ['😖', 'confounded face annoyed confused cringe distraught feels frustrated mad sad smileys'],
      ['😣', 'persevering face concentrate concentration focus headache persevere smileys emoji emoticon'],
      ['😞', 'disappointed face awful blame dejected fail losing sad unhappy smileys'],
      ['😓', 'downcast face sweat close cold feels headache nervous sad scared yikes smileys'],
      ['😩', 'weary face crying fail feels hungry mad nooo sad sleepy tired unhappy'],
      ['😫', 'tired face cost feels nap sad sneeze smileys emoji emoticon'],
      ['🥱', 'yawning face bedtime bored goodnight nap night sleep sleepy tired whatever yawn'],
      ['😤', 'face steam nose anger angry feels fume fuming furious fury mad triumph'],
      ['😡', 'enraged face anger angry feels mad maddening pouting rage red shade unhappy'],
      ['😠', 'angry face anger blame feels frustrated mad maddening rage shade unhappy upset'],
      ['🤬', 'face symbols mouth censor cursing cussing mad pissed swearing censored over smileys'],
      ['😈', 'smiling face horns demon devil evil fairy fairytale fantasy purple shade smile'],
      ['👿', 'angry face horns demon devil evil fairy fairytale fantasy imp mischievous purple'],
      ['💀', 'skull body dead death face fairy fairytale im lmao monster tale yolo'],
      ['☠️', 'skull crossbones bone dead death face monster smileys emoji emoticon'],
      ['💩', 'pile poo bs comic doo dung face fml monster poop smelly smh'],
      ['🤡', 'clown face smileys emoji emoticon symbol icon character unicode copy'],
      ['👹', 'ogre creature devil face fairy fairytale fantasy mask monster scary tale japanese'],
      ['👺', 'goblin angry creature face fairy fairytale fantasy mask mean monster tale japanese'],
      ['👻', 'ghost boo creature excited face fairy fairytale fantasy halloween haunting monster scary'],
      ['👽', 'alien creature extraterrestrial face fairy fairytale fantasy monster space tale ufo smileys'],
      ['👾', 'alien monster creature extraterrestrial face fairy fairytale fantasy game gamer games pixelated'],
      ['🤖', 'robot face monster smileys emoji emoticon symbol icon character unicode'],
      ['😺', 'grinning cat animal face mouth open smile smiling smiley smileys'],
      ['😸', 'grinning cat smiling eyes animal eye face grin smile closed smileys'],
      ['😹', 'cat tears joy animal face laugh laughing lol tear smileys'],
      ['😻', 'smiling cat heart eyes animal eye face love smile smileys'],
      ['😼', 'cat wry smile animal face ironic smirk smileys emoji emoticon'],
      ['😽', 'kissing cat animal closed eye eyes face kiss smileys emoji'],
      ['🙀', 'weary cat animal face oh surprised scream smileys emoji emoticon'],
      ['😿', 'crying cat animal cry face sad tear smileys emoji emoticon'],
      ['😾', 'pouting cat animal face smileys emoji emoticon symbol icon character'],
      ['🙈', 'see no evil monkey embarrassed face forbidden forgot gesture hide omg prohibited'],
      ['🙉', 'hear no evil monkey animal ears face forbidden gesture listen not prohibited'],
      ['🙊', 'speak no evil monkey animal face forbidden gesture not oops prohibited quiet'],
      ['💌', 'love letter heart mail romance valentine smileys emoji emoticon symbol'],
      ['💘', 'heart arrow 143 adorbs cupid date emotion ily love romance valentine smileys'],
      ['💝', 'heart ribbon 143 anniversary emotion ily kisses valentine xoxo gift smileys'],
      ['💖', 'sparkling heart 143 emotion excited good ily kisses morning night sparkle xoxo'],
      ['💗', 'growing heart 143 emotion excited heartpulse ily kisses muah nervous pulse xoxo'],
      ['💓', 'beating heart 143 cardio emotion heartbeat ily love pulsating pulse smileys'],
      ['💞', 'revolving hearts 143 adorbs anniversary emotion heart smileys emoji emoticon'],
      ['💕', 'two hearts 143 anniversary date dating emotion heart ily kisses love loving'],
      ['💟', 'heart decoration 143 emotion hearth purple white smileys emoji emoticon'],
      ['❣️', 'heart exclamation bang heavy mark punctuation ornament smileys emoji emoticon'],
      ['💔', 'broken heart break crushed emotion heartbroken lonely sad smileys emoji'],
      ['❤️‍🔥', 'heart fire burn love lust sacred smileys emoji emoticon symbol'],
      ['❤️‍🩹', 'mending heart healthier improving recovering recuperating well smileys emoji emoticon'],
      ['❤️', 'red heart emotion love smileys emoji emoticon symbol icon character'],
      ['🩷', 'pink heart 143 adorable cute emotion ily like love special sweet smileys'],
      ['🧡', 'orange heart 143 smileys emoji emoticon symbol icon character unicode'],
      ['💛', 'yellow heart 143 cardiac emotion ily love smileys emoji emoticon'],
      ['💚', 'green heart 143 emotion ily love romantic smileys emoji emoticon'],
      ['💙', 'blue heart 143 emotion ily love romance smileys emoji emoticon'],
      ['🩵', 'light blue heart 143 cute cyan emotion ily like love sky special'],
      ['💜', 'purple heart 143 bestest emotion ily love smileys emoji emoticon'],
      ['🤎', 'brown heart 143 smileys emoji emoticon symbol icon character unicode'],
      ['🖤', 'black heart evil wicked smileys emoji emoticon symbol icon character'],
      ['🩶', 'grey heart 143 emotion gray ily love silver slate special smileys'],
      ['🤍', 'white heart 143 smileys emoji emoticon symbol icon character unicode'],
      ['💋', 'kiss mark dating emotion heart kissing lips romance sexy smileys'],
      ['💯', 'hundred points 100 true agree clearly definitely faithful fleek full keep perfect'],
      ['💢', 'anger symbol angry comic mad upset smileys emoji emoticon icon'],
      ['🫯', 'fight cloud argument brawl debate disagreement ruckus wrestle smileys emoji'],
      ['💥', 'collision bomb boom collide comic explode smileys emoji emoticon symbol'],
      ['💫', 'dizzy comic shining shooting star stars smileys emoji emoticon symbol'],
      ['💦', 'sweat droplets comic drip droplet drops splashing squirt water wet work workout'],
      ['💨', 'dashing away cloud comic dash fart fast go gone gotta running smoke'],
      ['🕳️', 'hole smileys emoji emoticon symbol icon character unicode copy paste'],
      ['💬', 'speech balloon bubble comic dialog message sms talk text typing smileys'],
      ['👁️‍🗨️', 'eye speech bubble balloon witness smileys emoji emoticon symbol icon'],
      ['🗨️', 'left speech bubble balloon dialog smileys emoji emoticon symbol icon'],
      ['🗯️', 'right anger bubble angry balloon mad smileys emoji emoticon symbol'],
      ['💭', 'thought balloon bubble cartoon cloud comic daydream decisions dream idea invent invention'],
      ['💤', 'zzz comic good goodnight night sleep sleeping sleepy tired smileys']
    ]},
    { id: 'people', icon: '👋', items: [
      ['👋', 'waving hand bye cya g2g greetings gtg hello hey hi later outtie'],
      ['🤚', 'raised back hand backhand people emoji emoticon symbol icon character'],
      ['🖐️', 'hand fingers splayed finger raised stop people emoji emoticon symbol'],
      ['✋', 'raised hand five high stop people emoji emoticon symbol icon'],
      ['🖖', 'vulcan salute finger hand hands raised part between middle ring fingers people'],
      ['🫱', 'rightwards hand handshake hold reach right rightward shake people emoji'],
      ['🫲', 'leftwards hand handshake hold left leftward reach shake people emoji'],
      ['🫳', 'palm down hand dismiss drop dropped pick shoo up people'],
      ['🫴', 'palm up hand beckon catch come hold know lift me offer tell'],
      ['🫷', 'leftwards pushing hand block five halt high hold leftward pause push refuse'],
      ['🫸', 'rightwards pushing hand block five halt high hold pause push refuse rightward'],
      ['👌', 'ok hand awesome bet dope fleek fosho got gotcha legit okay pinch'],
      ['🤌', 'pinched fingers gesture hand hold huh interrogation patience relax sarcastic ugh what'],
      ['🤏', 'pinching hand amount bit fingers little small sort people emoji'],
      ['✌️', 'victory hand peace people emoji emoticon symbol icon character unicode'],
      ['🤞', 'crossed fingers cross finger hand luck index middle people emoji'],
      ['🫰', 'hand index finger thumb crossed expensive heart love money snap people'],
      ['🤟', 'love you gesture ily fingers hand three people emoji emoticon'],
      ['🤘', 'sign horns finger hand rock metal people emoji emoticon symbol'],
      ['🤙', 'call me hand shaka hang loose people emoji emoticon symbol'],
      ['👈', 'backhand index pointing left finger hand point people emoji emoticon'],
      ['👉', 'backhand index pointing right finger hand point people emoji emoticon'],
      ['👆', 'backhand index pointing up finger hand point people emoji emoticon'],
      ['🖕', 'middle finger hand reversed extended people emoji emoticon symbol icon'],
      ['👇', 'backhand index pointing down finger hand point people emoji emoticon'],
      ['☝️', 'index pointing up finger hand point this people emoji emoticon'],
      ['🫵', 'index pointing viewer finger hand poke you point forward people'],
      ['👍', 'thumbs up good hand like thumb yes thumbsup thumbup people'],
      ['👎', 'thumbs down bad dislike good hand no nope thumb thumbsdown thumbdown people'],
      ['🫹', 'leftwards thumb sign grip left neutral point that this people'],
      ['🫺', 'rightwards thumb sign grip neutral point right that this people'],
      ['✊', 'raised fist clenched hand punch solidarity people emoji emoticon symbol'],
      ['👊', 'oncoming fist absolutely agree boom bro bruh bump clenched correct hand knuckle'],
      ['🤛', 'left facing fist leftwards people emoji emoticon symbol icon character'],
      ['🤜', 'right facing fist rightwards people emoji emoticon symbol icon character'],
      ['👏', 'clapping hands applause approval awesome clap congrats congratulations excited good great hand'],
      ['🙌', 'raising hands celebration gesture hand hooray praise raised people emoji'],
      ['🫶', 'heart hands love you people emoji emoticon symbol icon character'],
      ['👐', 'open hands hand hug jazz swerve people emoji emoticon symbol'],
      ['🤲', 'palms up together cupped dua hands pray prayer wish people'],
      ['🤝', 'handshake agreement deal hand meeting shake shaking hands people emoji'],
      ['🙏', 'folded hands appreciate ask beg blessed bow cmon five gesture hand high'],
      ['✍️', 'writing hand write people emoji emoticon symbol icon character unicode'],
      ['💅', 'nail polish bored care cosmetics done makeup manicure whatever people'],
      ['🤳', 'selfie camera phone people emoji emoticon symbol icon character unicode'],
      ['💪', 'flexed biceps arm beast bench bodybuilder bro curls flex gains gym jacked'],
      ['🦾', 'mechanical arm accessibility prosthetic people emoji emoticon symbol icon character'],
      ['🦿', 'mechanical leg accessibility prosthetic people emoji emoticon symbol icon character'],
      ['🦵', 'leg bent foot kick knee limb people emoji emoticon symbol'],
      ['🦶', 'foot ankle feet kick stomp people emoji emoticon symbol icon'],
      ['👂', 'ear body ears hear hearing listen listening sound people emoji'],
      ['🦻', 'ear hearing aid accessibility hard people emoji emoticon symbol icon'],
      ['👃', 'nose body noses nosey odor smell smells people emoji emoticon'],
      ['🧠', 'brain intelligent smart people emoji emoticon symbol icon character unicode'],
      ['🫀', 'anatomical heart beat cardiology heartbeat organ pulse real red people'],
      ['🫁', 'lungs breath breathe exhalation inhalation lung organ respiration people emoji'],
      ['🦷', 'tooth dentist pearly teeth white people emoji emoticon symbol icon'],
      ['🦴', 'bone bones dog skeleton wishbone people emoji emoticon symbol icon'],
      ['👀', 'eyes body eye face googly look looking omg peep see seeing people'],
      ['👁️', 'eye body one people emoji emoticon symbol icon character unicode'],
      ['👅', 'tongue body lick slurp people emoji emoticon symbol icon character'],
      ['👄', 'mouth beauty body kiss kissing lips lipstick people emoji emoticon'],
      ['🫦', 'biting lip anxious bite fear flirt flirting kiss lipstick nervous sexy uncomfortable'],
      ['👶', 'baby babies children goo infant newborn pregnant young people emoji'],
      ['🧒', 'child bright eyed grandchild kid young younger people emoji emoticon'],
      ['👦', 'boy bright eyed child grandson kid son young younger people'],
      ['👧', 'girl virgo bright eyed child daughter granddaughter kid young younger zodiac people'],
      ['🧑', 'person adult people emoji emoticon symbol icon character unicode copy'],
      ['👱', 'person blond hair haired human people emoji emoticon symbol icon'],
      ['👨', 'man adult bro people emoji emoticon symbol icon character unicode'],
      ['🧔', 'person beard bearded whiskers people emoji emoticon symbol icon character'],
      ['🧔‍♂️', 'man beard bearded whiskers people emoji emoticon symbol icon character'],
      ['🧔‍♀️', 'woman beard bearded whiskers people emoji emoticon symbol icon character'],
      ['👨‍🦰', 'man red hair adult bro haired people emoji emoticon symbol'],
      ['👨‍🦱', 'man curly hair adult bro haired people emoji emoticon symbol'],
      ['👨‍🦳', 'man white hair adult bro haired people emoji emoticon symbol'],
      ['👨‍🦲', 'man bald adult bro people emoji emoticon symbol icon character'],
      ['👩', 'woman adult lady people emoji emoticon symbol icon character unicode'],
      ['👩‍🦰', 'woman red hair adult lady haired people emoji emoticon symbol'],
      ['🧑‍🦰', 'person red hair adult haired people emoji emoticon symbol icon'],
      ['👩‍🦱', 'woman curly hair adult lady haired people emoji emoticon symbol'],
      ['🧑‍🦱', 'person curly hair adult haired people emoji emoticon symbol icon'],
      ['👩‍🦳', 'woman white hair adult lady haired people emoji emoticon symbol'],
      ['🧑‍🦳', 'person white hair adult haired people emoji emoticon symbol icon'],
      ['👩‍🦲', 'woman bald adult lady people emoji emoticon symbol icon character'],
      ['🧑‍🦲', 'person bald adult people emoji emoticon symbol icon character unicode'],
      ['👱‍♀️', 'woman blond hair haired blonde people emoji emoticon symbol icon'],
      ['👱‍♂️', 'man blond hair haired people emoji emoticon symbol icon character'],
      ['🧓', 'older person adult elderly grandparent old wise people emoji emoticon'],
      ['👴', 'old man adult bald elderly gramps grandfather grandpa wise older people'],
      ['👵', 'old woman adult elderly grandma grandmother granny lady wise older people'],
      ['🙍', 'person frowning annoyed disappointed disgruntled disturbed frown frustrated gesture irritated upset people'],
      ['🙍‍♂️', 'man frowning annoyed disappointed disgruntled disturbed frown frustrated gesture irritated upset people'],
      ['🙍‍♀️', 'woman frowning annoyed disappointed disgruntled disturbed frown frustrated gesture irritated upset people'],
      ['🙎', 'person pouting disappointed downtrodden frown grimace scowl sulk upset whine face people'],
      ['🙎‍♂️', 'man pouting disappointed downtrodden frown grimace scowl sulk upset whine people'],
      ['🙎‍♀️', 'woman pouting disappointed downtrodden frown grimace scowl sulk upset whine people'],
      ['🙅', 'person gesturing no forbidden gesture hand not prohibit good people'],
      ['🙅‍♂️', 'man gesturing no forbidden gesture hand not prohibit people emoji'],
      ['🙅‍♀️', 'woman gesturing no forbidden gesture hand not prohibit people emoji'],
      ['🙆', 'person gesturing ok exercise gesture hand omg all good woman people'],
      ['🙆‍♂️', 'man gesturing ok exercise gesture hand omg people emoji emoticon'],
      ['🙆‍♀️', 'woman gesturing ok exercise gesture hand omg people emoji emoticon'],
      ['💁', 'person tipping hand fetch flick flip gossip sarcasm sarcastic sassy seriously whatever'],
      ['💁‍♂️', 'man tipping hand fetch flick flip gossip sarcasm sarcastic sassy seriously whatever'],
      ['💁‍♀️', 'woman tipping hand fetch flick flip gossip sarcasm sarcastic sassy seriously whatever'],
      ['🙋', 'person raising hand gesture here know me pick question raise people'],
      ['🙋‍♂️', 'man raising hand gesture here know me pick question raise people'],
      ['🙋‍♀️', 'woman raising hand gesture here know me pick question raise people'],
      ['🧏', 'deaf person accessibility ear gesture hear people emoji emoticon symbol'],
      ['🧏‍♂️', 'deaf man accessibility ear gesture hear people emoji emoticon symbol'],
      ['🧏‍♀️', 'deaf woman accessibility ear gesture hear people emoji emoticon symbol'],
      ['🙇', 'person bowing apology ask beg bow favor forgive gesture meditate meditation pity'],
      ['🙇‍♂️', 'man bowing apology ask beg bow favor forgive gesture meditate meditation pity'],
      ['🙇‍♀️', 'woman bowing apology ask beg bow favor forgive gesture meditate meditation pity'],
      ['🤦', 'person facepalming again bewilder disbelief exasperation facepalm no not oh omg shock'],
      ['🤦‍♂️', 'man facepalming again bewilder disbelief exasperation facepalm no not oh omg shock'],
      ['🤦‍♀️', 'woman facepalming again bewilder disbelief exasperation facepalm no not oh omg shock'],
      ['🤷', 'person shrugging doubt dunno guess idk ignorance indifference knows maybe shrug whatever'],
      ['🤷‍♂️', 'man shrugging doubt dunno guess idk ignorance indifference knows maybe shrug whatever'],
      ['🤷‍♀️', 'woman shrugging doubt dunno guess idk ignorance indifference knows maybe shrug whatever'],
      ['🧑‍⚕️', 'health worker doctor healthcare nurse therapist people emoji emoticon symbol'],
      ['👨‍⚕️', 'man health worker doctor healthcare nurse therapist people emoji emoticon'],
      ['👩‍⚕️', 'woman health worker doctor healthcare nurse therapist people emoji emoticon'],
      ['🧑‍🎓', 'student graduate people emoji emoticon symbol icon character unicode copy'],
      ['👨‍🎓', 'man student graduate people emoji emoticon symbol icon character unicode'],
      ['👩‍🎓', 'woman student graduate people emoji emoticon symbol icon character unicode'],
      ['🧑‍🏫', 'teacher instructor lecturer professor people emoji emoticon symbol icon character'],
      ['👨‍🏫', 'man teacher instructor lecturer professor people emoji emoticon symbol icon'],
      ['👩‍🏫', 'woman teacher instructor lecturer professor people emoji emoticon symbol icon'],
      ['🧑‍⚖️', 'judge justice law scales people emoji emoticon symbol icon character'],
      ['👨‍⚖️', 'man judge justice law scales people emoji emoticon symbol icon'],
      ['👩‍⚖️', 'woman judge justice law scales people emoji emoticon symbol icon'],
      ['🧑‍🌾', 'farmer gardener rancher people emoji emoticon symbol icon character unicode'],
      ['👨‍🌾', 'man farmer gardener rancher people emoji emoticon symbol icon character'],
      ['👩‍🌾', 'woman farmer gardener rancher people emoji emoticon symbol icon character'],
      ['🧑‍🍳', 'cook chef people emoji emoticon symbol icon character unicode copy'],
      ['👨‍🍳', 'man cook chef people emoji emoticon symbol icon character unicode'],
      ['👩‍🍳', 'woman cook chef people emoji emoticon symbol icon character unicode'],
      ['🧑‍🔧', 'mechanic electrician plumber tradesperson people emoji emoticon symbol icon character'],
      ['👨‍🔧', 'man mechanic electrician plumber tradesperson people emoji emoticon symbol icon'],
      ['👩‍🔧', 'woman mechanic electrician plumber tradesperson people emoji emoticon symbol icon'],
      ['🧑‍🏭', 'factory worker assembly industrial people emoji emoticon symbol icon character'],
      ['👨‍🏭', 'man factory worker assembly industrial people emoji emoticon symbol icon'],
      ['👩‍🏭', 'woman factory worker assembly industrial people emoji emoticon symbol icon'],
      ['🧑‍💼', 'office worker architect business manager white collar people emoji emoticon'],
      ['👨‍💼', 'man office worker architect business manager white collar people emoji'],
      ['👩‍💼', 'woman office worker architect business manager white collar people emoji'],
      ['🧑‍🔬', 'scientist biologist chemist engineer mathematician physicist people emoji emoticon symbol'],
      ['👨‍🔬', 'man scientist biologist chemist engineer mathematician physicist people emoji emoticon'],
      ['👩‍🔬', 'woman scientist biologist chemist engineer mathematician physicist people emoji emoticon'],
      ['🧑‍💻', 'technologist coder computer developer inventor software people emoji emoticon symbol'],
      ['👨‍💻', 'man technologist coder computer developer inventor software people emoji emoticon'],
      ['👩‍💻', 'woman technologist coder computer developer inventor software people emoji emoticon'],
      ['🧑‍🎤', 'singer actor entertainer rock rockstar star people emoji emoticon symbol'],
      ['👨‍🎤', 'man singer actor entertainer rock rockstar star people emoji emoticon'],
      ['👩‍🎤', 'woman singer actor entertainer rock rockstar star people emoji emoticon'],
      ['🧑‍🎨', 'artist palette people emoji emoticon symbol icon character unicode copy'],
      ['👨‍🎨', 'man artist palette people emoji emoticon symbol icon character unicode'],
      ['👩‍🎨', 'woman artist palette people emoji emoticon symbol icon character unicode'],
      ['🧑‍✈️', 'pilot plane people emoji emoticon symbol icon character unicode copy'],
      ['👨‍✈️', 'man pilot plane people emoji emoticon symbol icon character unicode'],
      ['👩‍✈️', 'woman pilot plane people emoji emoticon symbol icon character unicode'],
      ['🧑‍🚀', 'astronaut rocket space people emoji emoticon symbol icon character unicode'],
      ['👨‍🚀', 'man astronaut rocket space people emoji emoticon symbol icon character'],
      ['👩‍🚀', 'woman astronaut rocket space people emoji emoticon symbol icon character'],
      ['🧑‍🚒', 'firefighter fire firetruck people emoji emoticon symbol icon character unicode'],
      ['👨‍🚒', 'man firefighter fire firetruck people emoji emoticon symbol icon character'],
      ['👩‍🚒', 'woman firefighter fire firetruck people emoji emoticon symbol icon character'],
      ['👮', 'police officer apprehend arrest citation cop law over pulled undercover people'],
      ['👮‍♂️', 'man police officer apprehend arrest citation cop law over pulled undercover people'],
      ['👮‍♀️', 'woman police officer apprehend arrest citation cop law over pulled undercover people'],
      ['🕵️', 'detective sleuth spy people emoji emoticon symbol icon character unicode'],
      ['🕵️‍♂️', 'man detective sleuth spy people emoji emoticon symbol icon character'],
      ['🕵️‍♀️', 'woman detective sleuth spy people emoji emoticon symbol icon character'],
      ['💂', 'guard buckingham helmet london palace guardsman people emoji emoticon symbol'],
      ['💂‍♂️', 'man guard buckingham helmet london palace people emoji emoticon symbol'],
      ['💂‍♀️', 'woman guard buckingham helmet london palace people emoji emoticon symbol'],
      ['🥷', 'ninja assassin fight fighter hidden person secret skills sly soldier stealth war'],
      ['👷', 'construction worker build fix hardhat hat man person rebuild remodel repair work'],
      ['👷‍♂️', 'man construction worker build fix hardhat hat rebuild remodel repair work people'],
      ['👷‍♀️', 'woman construction worker build fix hardhat hat man rebuild remodel repair work'],
      ['🫅', 'person crown monarch noble regal royal royalty people emoji emoticon'],
      ['🤴', 'prince crown fairy fairytale fantasy king royal royalty tale people'],
      ['👸', 'princess crown fairy fairytale fantasy queen royal royalty tale people'],
      ['👳', 'person wearing turban man people emoji emoticon symbol icon character'],
      ['👳‍♂️', 'man wearing turban people emoji emoticon symbol icon character unicode'],
      ['👳‍♀️', 'woman wearing turban people emoji emoticon symbol icon character unicode'],
      ['👲', 'person skullcap chinese cap gua guapi hat mao pi man people'],
      ['🧕', 'woman headscarf bandana head hijab kerchief mantilla tichel people emoji'],
      ['🤵', 'person tuxedo formal wedding people emoji emoticon symbol icon character'],
      ['🤵‍♂️', 'man tuxedo formal groom wedding people emoji emoticon symbol icon'],
      ['🤵‍♀️', 'woman tuxedo formal wedding people emoji emoticon symbol icon character'],
      ['👰', 'person veil wedding people emoji emoticon symbol icon character unicode'],
      ['👰‍♂️', 'man veil wedding people emoji emoticon symbol icon character unicode'],
      ['👰‍♀️', 'woman veil bride wedding people emoji emoticon symbol icon character'],
      ['🤰', 'pregnant woman expecting people emoji emoticon symbol icon character unicode'],
      ['🫃', 'pregnant man belly bloated full overeat people emoji emoticon symbol'],
      ['🫄', 'pregnant person belly bloated full overeat stuffed people emoji emoticon'],
      ['🤱', 'breast feeding baby mom mother nursing woman people emoji emoticon'],
      ['👩‍🍼', 'woman feeding baby feed mom mother nanny newborn nursing people'],
      ['👨‍🍼', 'man feeding baby dad father feed nanny newborn nursing people'],
      ['🧑‍🍼', 'person feeding baby feed nanny newborn nursing parent people emoji'],
      ['👼', 'baby angel church face fairy fairytale fantasy tale people emoji'],
      ['🎅', 'santa claus christmas celebration fairy fantasy father holiday merry tale xmas people'],
      ['🤶', 'mrs claus christmas celebration fairy fantasy holiday merry mother santa tale xmas'],
      ['🧑‍🎄', 'mx claus christmas celebration fairy fantasy holiday merry santa tale xmas people'],
      ['🦸', 'superhero good hero superpower people emoji emoticon symbol icon character'],
      ['🦸‍♂️', 'man superhero good hero superpower people emoji emoticon symbol icon'],
      ['🦸‍♀️', 'woman superhero good hero heroine superpower people emoji emoticon symbol'],
      ['🦹', 'supervillain bad criminal evil superpower villain people emoji emoticon symbol'],
      ['🦹‍♂️', 'man supervillain bad criminal evil superpower villain people emoji emoticon'],
      ['🦹‍♀️', 'woman supervillain bad criminal evil superpower villain people emoji emoticon'],
      ['🧙', 'mage fantasy magic play sorcerer sorceress sorcery spell summon witch wizard people'],
      ['🧙‍♂️', 'man mage fantasy magic play sorcerer sorceress sorcery spell summon witch wizard'],
      ['🧙‍♀️', 'woman mage fantasy magic play sorcerer sorceress sorcery spell summon witch wizard'],
      ['🧚', 'fairy fairytale fantasy myth person pixie tale wings people emoji'],
      ['🧚‍♂️', 'man fairy oberon puck fairytale fantasy myth person pixie tale wings people'],
      ['🧚‍♀️', 'woman fairy titania fairytale fantasy myth person pixie tale wings people'],
      ['🧛', 'vampire dracula blood fangs halloween scary supernatural teeth undead people'],
      ['🧛‍♂️', 'man vampire blood fangs halloween scary supernatural teeth undead people'],
      ['🧛‍♀️', 'woman vampire blood fangs halloween scary supernatural teeth undead people'],
      ['🧜', 'merperson creature fairytale folklore ocean sea siren trident people emoji'],
      ['🧜‍♂️', 'merman neptune poseidon triton creature fairytale folklore ocean sea siren trident people'],
      ['🧜‍♀️', 'mermaid creature fairytale folklore merwoman ocean sea siren trident people'],
      ['🧝', 'elf elves enchantment fantasy folklore magic magical myth people emoji'],
      ['🧝‍♂️', 'man elf elves enchantment fantasy folklore magic magical myth people'],
      ['🧝‍♀️', 'woman elf elves enchantment fantasy folklore magic magical myth people'],
      ['🧞', 'genie djinn fantasy jinn lamp myth rub wishes people emoji'],
      ['🧞‍♂️', 'man genie djinn fantasy jinn lamp myth rub wishes people'],
      ['🧞‍♀️', 'woman genie djinn fantasy jinn lamp myth rub wishes people'],
      ['🧟', 'zombie apocalypse dead halloween horror scary undead walking people emoji'],
      ['🧟‍♂️', 'man zombie apocalypse dead halloween horror scary undead walking people'],
      ['🧟‍♀️', 'woman zombie apocalypse dead halloween horror scary undead walking people'],
      ['🧌', 'troll fairy fantasy monster tale trolling people emoji emoticon symbol'],
      ['🫈', 'hairy creature bigfoot cryptid forest giant sasquatch woodwose yeti people'],
      ['💆', 'person getting massage face headache relax relaxing salon soothe spa tension therapy'],
      ['💆‍♂️', 'man getting massage face headache relax relaxing salon soothe spa tension therapy'],
      ['💆‍♀️', 'woman getting massage face headache relax relaxing salon soothe spa tension therapy'],
      ['💇', 'person getting haircut barber beauty chop cosmetology cut groom hair parlor shears'],
      ['💇‍♂️', 'man getting haircut barber beauty chop cosmetology cut groom hair parlor person'],
      ['💇‍♀️', 'woman getting haircut barber beauty chop cosmetology cut groom hair parlor person'],
      ['🚶', 'person walking amble gait hike man pace pedestrian stride stroll walk people'],
      ['🚶‍♂️', 'man walking amble gait hike pace pedestrian stride stroll walk people'],
      ['🚶‍♀️', 'woman walking amble gait hike man pace pedestrian stride stroll walk people'],
      ['🚶‍➡️', 'person walking facing right amble gait hike man pace pedestrian stride stroll'],
      ['🚶‍♀️‍➡️', 'woman walking facing right amble gait hike man pace pedestrian stride stroll'],
      ['🚶‍♂️‍➡️', 'man walking facing right amble gait hike pace pedestrian stride stroll walk'],
      ['🧍', 'person standing stand people emoji emoticon symbol icon character unicode'],
      ['🧍‍♂️', 'man standing stand people emoji emoticon symbol icon character unicode'],
      ['🧍‍♀️', 'woman standing stand people emoji emoticon symbol icon character unicode'],
      ['🧎', 'person kneeling kneel knees people emoji emoticon symbol icon character'],
      ['🧎‍♂️', 'man kneeling kneel knees people emoji emoticon symbol icon character'],
      ['🧎‍♀️', 'woman kneeling kneel knees people emoji emoticon symbol icon character'],
      ['🧎‍➡️', 'person kneeling facing right kneel knees people emoji emoticon symbol'],
      ['🧎‍♀️‍➡️', 'woman kneeling facing right kneel knees people emoji emoticon symbol'],
      ['🧎‍♂️‍➡️', 'man kneeling facing right kneel knees people emoji emoticon symbol'],
      ['🧑‍🦯', 'person white cane accessibility blind probing people emoji emoticon symbol'],
      ['🧑‍🦯‍➡️', 'person white cane facing right accessibility blind probing people emoji'],
      ['👨‍🦯', 'man white cane accessibility blind probing people emoji emoticon symbol'],
      ['👨‍🦯‍➡️', 'man white cane facing right accessibility blind probing people emoji'],
      ['👩‍🦯', 'woman white cane accessibility blind probing people emoji emoticon symbol'],
      ['👩‍🦯‍➡️', 'woman white cane facing right accessibility blind probing people emoji'],
      ['🧑‍🦼', 'person motorized wheelchair accessibility people emoji emoticon symbol icon character'],
      ['🧑‍🦼‍➡️', 'person motorized wheelchair facing right accessibility people emoji emoticon symbol'],
      ['👨‍🦼', 'man motorized wheelchair accessibility people emoji emoticon symbol icon character'],
      ['👨‍🦼‍➡️', 'man motorized wheelchair facing right accessibility people emoji emoticon symbol'],
      ['👩‍🦼', 'woman motorized wheelchair accessibility people emoji emoticon symbol icon character'],
      ['👩‍🦼‍➡️', 'woman motorized wheelchair facing right accessibility people emoji emoticon symbol'],
      ['🧑‍🦽', 'person manual wheelchair accessibility people emoji emoticon symbol icon character'],
      ['🧑‍🦽‍➡️', 'person manual wheelchair facing right accessibility people emoji emoticon symbol'],
      ['👨‍🦽', 'man manual wheelchair accessibility people emoji emoticon symbol icon character'],
      ['👨‍🦽‍➡️', 'man manual wheelchair facing right accessibility people emoji emoticon symbol'],
      ['👩‍🦽', 'woman manual wheelchair accessibility people emoji emoticon symbol icon character'],
      ['👩‍🦽‍➡️', 'woman manual wheelchair facing right accessibility people emoji emoticon symbol'],
      ['🏃', 'person running fast hurry marathon move quick race racing run rush speed'],
      ['🏃‍♂️', 'man running fast hurry marathon move quick race racing run rush speed'],
      ['🏃‍♀️', 'woman running fast hurry marathon move quick race racing run rush speed'],
      ['🏃‍➡️', 'person running facing right fast hurry marathon move quick race racing run'],
      ['🏃‍♀️‍➡️', 'woman running facing right fast hurry marathon move quick race racing run'],
      ['🏃‍♂️‍➡️', 'man running facing right fast hurry marathon move quick race racing run'],
      ['🧑‍🩰', 'ballet dancer people emoji emoticon symbol icon character unicode copy'],
      ['💃', 'woman dancing dance dancer elegant festive flair flamenco groove lets salsa tango'],
      ['🕺', 'man dancing dance dancer elegant festive flair flamenco groove lets salsa tango'],
      ['🕴️', 'person suit levitating business levitate man people emoji emoticon symbol'],
      ['👯', 'people bunny ears bestie bff counterpart dancer double ear identical pair party'],
      ['👯‍♂️', 'men bunny ears bestie bff counterpart dancer double ear identical pair party'],
      ['👯‍♀️', 'women bunny ears bestie bff counterpart dancer double ear identical pair party'],
      ['🧖', 'person steamy room day luxurious pamper relax sauna spa steam steambath unwind'],
      ['🧖‍♂️', 'man steamy room day luxurious pamper relax sauna spa steam steambath unwind'],
      ['🧖‍♀️', 'woman steamy room day luxurious pamper relax sauna spa steam steambath unwind'],
      ['🧗', 'person climbing climb climber mountain rock scale up people emoji'],
      ['🧗‍♂️', 'man climbing climb climber mountain rock scale up people emoji'],
      ['🧗‍♀️', 'woman climbing climb climber mountain rock scale up people emoji'],
      ['🤺', 'person fencing fencer sword people emoji emoticon symbol icon character'],
      ['🏇', 'horse racing jockey racehorse riding sport people emoji emoticon symbol'],
      ['⛷️', 'skier ski snow person skiing people emoji emoticon symbol icon'],
      ['🏂', 'snowboarder ski snow snowboard sport person snowboarding people emoji emoticon'],
      ['🏌️', 'person golfing ball birdie caddy driving golf green pga putt range tee'],
      ['🏌️‍♂️', 'man golfing ball birdie caddy driving golf green pga putt range tee'],
      ['🏌️‍♀️', 'woman golfing ball birdie caddy driving golf green pga putt range tee'],
      ['🏄', 'person surfing beach ocean sport surf surfer swell waves people'],
      ['🏄‍♂️', 'man surfing beach ocean sport surf surfer swell waves people'],
      ['🏄‍♀️', 'woman surfing beach ocean person sport surf surfer swell waves people'],
      ['🚣', 'person rowing boat canoe cruise fishing lake oar paddle raft river row'],
      ['🚣‍♂️', 'man rowing boat canoe cruise fishing lake oar paddle raft river row'],
      ['🚣‍♀️', 'woman rowing boat canoe cruise fishing lake oar paddle raft river row'],
      ['🏊', 'person swimming freestyle sport swim swimmer triathlon people emoji emoticon'],
      ['🏊‍♂️', 'man swimming freestyle sport swim swimmer triathlon people emoji emoticon'],
      ['🏊‍♀️', 'woman swimming freestyle man sport swim swimmer triathlon people emoji'],
      ['⛹️', 'person bouncing ball athletic basketball championship dribble net player throw people'],
      ['⛹️‍♂️', 'man bouncing ball athletic basketball championship dribble net player throw people'],
      ['⛹️‍♀️', 'woman bouncing ball athletic basketball championship dribble net player throw people'],
      ['🏋️', 'person lifting weights barbell bodybuilder deadlift lifter powerlifting weight weightlifter workout people'],
      ['🏋️‍♂️', 'man lifting weights barbell bodybuilder deadlift lifter powerlifting weight weightlifter workout people'],
      ['🏋️‍♀️', 'woman lifting weights barbell bodybuilder deadlift lifter powerlifting weight weightlifter workout people'],
      ['🚴', 'person biking bicycle bicyclist bike cycle cyclist riding sport people'],
      ['🚴‍♂️', 'man biking bicycle bicyclist bike cycle cyclist riding sport people'],
      ['🚴‍♀️', 'woman biking bicycle bicyclist bike cycle cyclist riding sport people'],
      ['🚵', 'person mountain biking bicycle bicyclist bike cycle cyclist riding sport people'],
      ['🚵‍♂️', 'man mountain biking bicycle bicyclist bike cycle cyclist riding sport people'],
      ['🚵‍♀️', 'woman mountain biking bicycle bicyclist bike cycle cyclist riding sport people'],
      ['🤸', 'person cartwheeling active cartwheel excited flip gymnastics happy somersault doing people'],
      ['🤸‍♂️', 'man cartwheeling active cartwheel excited flip gymnastics happy somersault people'],
      ['🤸‍♀️', 'woman cartwheeling active cartwheel excited flip gymnastics happy somersault people'],
      ['🤼', 'people wrestling combat duel grapple ring tournament wrestle wrestlers emoji'],
      ['🤼‍♂️', 'men wrestling combat duel grapple ring tournament wrestle people emoji'],
      ['🤼‍♀️', 'women wrestling combat duel grapple ring tournament wrestle people emoji'],
      ['🤽', 'person playing water polo sport swimming waterpolo people emoji emoticon'],
      ['🤽‍♂️', 'man playing water polo sport swimming waterpolo people emoji emoticon'],
      ['🤽‍♀️', 'woman playing water polo sport swimming waterpolo people emoji emoticon'],
      ['🤾', 'person playing handball athletics ball catch chuck hurl lob pitch sport throw'],
      ['🤾‍♂️', 'man playing handball athletics ball catch chuck hurl lob pitch sport throw'],
      ['🤾‍♀️', 'woman playing handball athletics ball catch chuck hurl lob pitch sport throw'],
      ['🤹', 'person juggling act balance balancing handle juggle manage multitask skill juggler people'],
      ['🤹‍♂️', 'man juggling act balance balancing handle juggle manage multitask skill people'],
      ['🤹‍♀️', 'woman juggling act balance balancing handle juggle manage multitask skill people'],
      ['🧘', 'person lotus position cross legged legs meditation peace relax serenity yoga yogi'],
      ['🧘‍♂️', 'man lotus position cross legged legs meditation peace relax serenity yoga yogi'],
      ['🧘‍♀️', 'woman lotus position cross legged legs meditation peace relax serenity yoga yogi'],
      ['🛀', 'person taking bath bathtub tub people emoji emoticon symbol icon'],
      ['🛌', 'person bed bedtime good goodnight hotel nap night sleep tired zzz sleeping'],
      ['🧑‍🤝‍🧑', 'people holding hands bae bestie bff couple dating flirt friends hand hold'],
      ['👭', 'women holding hands bae bestie bff couple dating flirt friends girls hand'],
      ['👫', 'woman man holding hands bae bestie bff couple dating flirt friends hand'],
      ['👬', 'men holding hands bae bestie bff boys brothers couple dating flirt friends'],
      ['💏', 'kiss anniversary babe bae couple date dating heart love mwah person romance'],
      ['👩‍❤️‍💋‍👨', 'kiss woman man anniversary babe bae couple date dating heart love mwah'],
      ['👨‍❤️‍💋‍👨', 'kiss man anniversary babe bae couple date dating heart love mwah person'],
      ['👩‍❤️‍💋‍👩', 'kiss woman anniversary babe bae couple date dating heart love mwah person'],
      ['💑', 'couple heart anniversary babe bae dating kiss love person relationship romance together'],
      ['👩‍❤️‍👨', 'couple heart woman man anniversary babe bae dating kiss love person relationship'],
      ['👨‍❤️‍👨', 'couple heart man anniversary babe bae dating kiss love person relationship romance'],
      ['👩‍❤️‍👩', 'couple heart woman anniversary babe bae dating kiss love person relationship romance'],
      ['👨‍👩‍👦', 'family man woman boy child mwb people emoji emoticon symbol'],
      ['👨‍👩‍👧', 'family man woman girl child mwg people emoji emoticon symbol'],
      ['👨‍👩‍👧‍👦', 'family man woman girl boy child mwgb people emoji emoticon'],
      ['👨‍👩‍👦‍👦', 'family man woman boy child mwbb people emoji emoticon symbol'],
      ['👨‍👩‍👧‍👧', 'family man woman girl child mwgg people emoji emoticon symbol'],
      ['👨‍👨‍👦', 'family man boy child mmb people emoji emoticon symbol icon'],
      ['👨‍👨‍👧', 'family man girl child mmg people emoji emoticon symbol icon'],
      ['👨‍👨‍👧‍👦', 'family man girl boy child mmgb people emoji emoticon symbol'],
      ['👨‍👨‍👦‍👦', 'family man boy child mmbb people emoji emoticon symbol icon'],
      ['👨‍👨‍👧‍👧', 'family man girl child mmgg people emoji emoticon symbol icon'],
      ['👩‍👩‍👦', 'family woman boy child wwb people emoji emoticon symbol icon'],
      ['👩‍👩‍👧', 'family woman girl child wwg people emoji emoticon symbol icon'],
      ['👩‍👩‍👧‍👦', 'family woman girl boy child wwgb people emoji emoticon symbol'],
      ['👩‍👩‍👦‍👦', 'family woman boy child wwbb people emoji emoticon symbol icon'],
      ['👩‍👩‍👧‍👧', 'family woman girl child wwgg people emoji emoticon symbol icon'],
      ['👨‍👦', 'family man boy child mb people emoji emoticon symbol icon'],
      ['👨‍👦‍👦', 'family man boy child mbb people emoji emoticon symbol icon'],
      ['👨‍👧', 'family man girl child mg people emoji emoticon symbol icon'],
      ['👨‍👧‍👦', 'family man girl boy child mgb people emoji emoticon symbol'],
      ['👨‍👧‍👧', 'family man girl child mgg people emoji emoticon symbol icon'],
      ['👩‍👦', 'family woman boy child wb people emoji emoticon symbol icon'],
      ['👩‍👦‍👦', 'family woman boy child wbb people emoji emoticon symbol icon'],
      ['👩‍👧', 'family woman girl child wg people emoji emoticon symbol icon'],
      ['👩‍👧‍👦', 'family woman girl boy child wgb people emoji emoticon symbol'],
      ['👩‍👧‍👧', 'family woman girl child wgg people emoji emoticon symbol icon'],
      ['🗣️', 'speaking head face silhouette speak people emoji emoticon symbol icon'],
      ['👤', 'bust silhouette mysterious shadow people emoji emoticon symbol icon character'],
      ['👥', 'busts silhouette bff bust everyone friend friends people emoji emoticon'],
      ['🫂', 'people hugging comfort embrace farewell friendship goodbye hello hug love thanks'],
      ['👪', 'family child people emoji emoticon symbol icon character unicode copy'],
      ['🧑‍🧑‍🧒', 'family adult child aac people emoji emoticon symbol icon character'],
      ['🧑‍🧑‍🧒‍🧒', 'family adult child aacc people emoji emoticon symbol icon character'],
      ['🧑‍🧒', 'family adult child aa ac people emoji emoticon symbol icon'],
      ['🧑‍🧒‍🧒', 'family adult child acc people emoji emoticon symbol icon character'],
      ['👣', 'footprints barefoot clothing footprint omw print walk people emoji emoticon'],
      ['🫆', 'fingerprint clue crime detective forensics identity mystery print safety trace people'],
      ['🏻', 'light skin tone type tone1 people emoji emoticon symbol icon'],
      ['🏼', 'medium light skin tone type tone2 people emoji emoticon symbol'],
      ['🏽', 'medium skin tone type tone3 people emoji emoticon symbol icon'],
      ['🏾', 'medium dark skin tone type tone4 people emoji emoticon symbol'],
      ['🏿', 'dark skin tone type tone5 people emoji emoticon symbol icon'],
      ['🦰', 'red hair ginger redhead haired people emoji emoticon symbol icon'],
      ['🦱', 'curly hair afro ringlets haired people emoji emoticon symbol icon'],
      ['🦳', 'white hair gray old haired people emoji emoticon symbol icon'],
      ['🦲', 'bald chemotherapy hair hairless no shaven people emoji emoticon symbol']
    ]},
    { id: 'nature', icon: '🐶', items: [
      ['🐵', 'monkey face animal banana nature emoji emoticon symbol icon character'],
      ['🐒', 'monkey animal banana nature emoji emoticon symbol icon character unicode'],
      ['🦍', 'gorilla animal nature emoji emoticon symbol icon character unicode copy'],
      ['🦧', 'orangutan animal ape monkey nature emoji emoticon symbol icon character'],
      ['🐶', 'dog face adorbs animal pet puppies puppy nature emoji emoticon'],
      ['🐕', 'dog animal animals dogs pet dog2 nature emoji emoticon symbol'],
      ['🦮', 'guide dog accessibility animal blind nature emoji emoticon symbol icon'],
      ['🐕‍🦺', 'service dog accessibility animal assistance nature emoji emoticon symbol icon'],
      ['🐩', 'poodle animal dog fluffy nature emoji emoticon symbol icon character'],
      ['🐺', 'wolf animal face nature emoji emoticon symbol icon character unicode'],
      ['🦊', 'fox animal face nature emoji emoticon symbol icon character unicode'],
      ['🦝', 'raccoon animal curious sly nature emoji emoticon symbol icon character'],
      ['🐱', 'cat face animal kitten kitty pet nature emoji emoticon symbol'],
      ['🐈', 'cat animal animals cats kitten pet cat2 nature emoji emoticon'],
      ['🐈‍⬛', 'black cat animal feline halloween meow unlucky nature emoji emoticon'],
      ['🦁', 'lion leo alpha animal face mane order rawr roar safari strong zodiac'],
      ['🐯', 'tiger face animal big cat predator nature emoji emoticon symbol'],
      ['🐅', 'tiger animal big cat predator zoo tiger2 nature emoji emoticon'],
      ['🐆', 'leopard animal big cat predator zoo nature emoji emoticon symbol'],
      ['🐴', 'horse face animal dressage equine farm horses nature emoji emoticon'],
      ['🫎', 'moose alces animal antlers elk mammal nature emoji emoticon symbol'],
      ['🫏', 'donkey animal ass burro hinny mammal mule stubborn nature emoji'],
      ['🐎', 'horse animal equestrian farm racehorse racing nature emoji emoticon symbol'],
      ['🦄', 'unicorn face nature emoji emoticon symbol icon character unicode copy'],
      ['🦓', 'zebra animal stripe nature emoji emoticon symbol icon character unicode'],
      ['🦌', 'deer animal nature emoji emoticon symbol icon character unicode copy'],
      ['🦬', 'bison animal buffalo herd wisent nature emoji emoticon symbol icon'],
      ['🐮', 'cow face animal farm milk moo nature emoji emoticon symbol'],
      ['🐂', 'ox taurus animal animals bull farm zodiac nature emoji emoticon'],
      ['🐃', 'water buffalo animal zoo nature emoji emoticon symbol icon character'],
      ['🐄', 'cow animal animals farm milk moo cow2 nature emoji emoticon'],
      ['🐷', 'pig face animal bacon farm pork nature emoji emoticon symbol'],
      ['🐖', 'pig animal bacon farm pork sow pig2 nature emoji emoticon'],
      ['🐗', 'boar animal pig nature emoji emoticon symbol icon character unicode'],
      ['🐽', 'pig nose animal face farm smell snout nature emoji emoticon'],
      ['🐏', 'ram aries animal horns male sheep zodiac zoo nature emoji'],
      ['🐑', 'ewe animal baa farm female fluffy lamb sheep wool nature'],
      ['🐐', 'goat capricorn animal farm milk zodiac nature emoji emoticon symbol'],
      ['🐪', 'camel animal desert dromedary hump one nature emoji emoticon symbol'],
      ['🐫', 'two hump camel animal bactrian desert nature emoji emoticon symbol'],
      ['🦙', 'llama alpaca animal guanaco vicuña wool nature emoji emoticon symbol'],
      ['🦒', 'giraffe animal spots nature emoji emoticon symbol icon character unicode'],
      ['🐘', 'elephant animal nature emoji emoticon symbol icon character unicode copy'],
      ['🦣', 'mammoth animal extinction large tusk wooly nature emoji emoticon symbol'],
      ['🦏', 'rhinoceros animal rhino nature emoji emoticon symbol icon character unicode'],
      ['🦛', 'hippopotamus animal hippo nature emoji emoticon symbol icon character unicode'],
      ['🐭', 'mouse face animal nature emoji emoticon symbol icon character unicode'],
      ['🐁', 'mouse animal animals mouse2 nature emoji emoticon symbol icon character'],
      ['🐀', 'rat animal nature emoji emoticon symbol icon character unicode copy'],
      ['🐹', 'hamster animal face pet nature emoji emoticon symbol icon character'],
      ['🐰', 'rabbit face animal bunny pet nature emoji emoticon symbol icon'],
      ['🐇', 'rabbit animal bunny pet rabbit2 nature emoji emoticon symbol icon'],
      ['🐿️', 'chipmunk animal squirrel nature emoji emoticon symbol icon character unicode'],
      ['🦫', 'beaver animal dam teeth nature emoji emoticon symbol icon character'],
      ['🦔', 'hedgehog animal spiny nature emoji emoticon symbol icon character unicode'],
      ['🦇', 'bat animal vampire nature emoji emoticon symbol icon character unicode'],
      ['🐻', 'bear animal face grizzly growl honey nature emoji emoticon symbol'],
      ['🐻‍❄️', 'polar bear animal arctic white face nature emoji emoticon symbol'],
      ['🐨', 'koala animal australia bear down face marsupial under nature emoji'],
      ['🐼', 'panda animal bamboo face nature emoji emoticon symbol icon character'],
      ['🦥', 'sloth lazy slow nature emoji emoticon symbol icon character unicode'],
      ['🦦', 'otter animal fishing playful nature emoji emoticon symbol icon character'],
      ['🦨', 'skunk animal stink nature emoji emoticon symbol icon character unicode'],
      ['🦘', 'kangaroo animal joey jump marsupial nature emoji emoticon symbol icon'],
      ['🦡', 'badger animal honey pester nature emoji emoticon symbol icon character'],
      ['🐾', 'paw prints feet paws print nature emoji emoticon symbol icon'],
      ['🦃', 'turkey bird gobble thanksgiving nature emoji emoticon symbol icon character'],
      ['🐔', 'chicken animal bird ornithology face nature emoji emoticon symbol icon'],
      ['🐓', 'rooster animal bird ornithology nature emoji emoticon symbol icon character'],
      ['🐣', 'hatching chick animal baby bird egg nature emoji emoticon symbol'],
      ['🐤', 'baby chick animal bird ornithology nature emoji emoticon symbol icon'],
      ['🐥', 'front facing baby chick animal bird newborn ornithology hatched nature'],
      ['🐦', 'bird animal ornithology face nature emoji emoticon symbol icon character'],
      ['🐧', 'penguin animal antarctica bird ornithology face nature emoji emoticon symbol'],
      ['🕊️', 'dove bird fly ornithology peace nature emoji emoticon symbol icon'],
      ['🦅', 'eagle animal bird ornithology nature emoji emoticon symbol icon character'],
      ['🦆', 'duck animal bird ornithology nature emoji emoticon symbol icon character'],
      ['🦢', 'swan animal bird cygnet duckling ornithology ugly nature emoji emoticon'],
      ['🦉', 'owl animal bird ornithology wise nature emoji emoticon symbol icon'],
      ['🦤', 'dodo animal bird extinction large ornithology nature emoji emoticon symbol'],
      ['🪶', 'feather bird flight light plumage nature emoji emoticon symbol icon'],
      ['🦩', 'flamingo animal bird flamboyant ornithology tropical nature emoji emoticon symbol'],
      ['🦚', 'peacock animal bird colorful ornithology ostentatious peahen pretty proud nature'],
      ['🦜', 'parrot animal bird ornithology pirate talk nature emoji emoticon symbol'],
      ['🪽', 'wing angelic ascend aviation bird fly flying heavenly mythology soar nature'],
      ['🐦‍⬛', 'black bird animal beak caw corvid crow ornithology raven rook nature'],
      ['🪿', 'goose animal bird duck flock fowl gaggle gander geese honk ornithology silly'],
      ['🐦‍🔥', 'phoenix ascend ascension emerge fantasy firebird glory immortal rebirth reincarnation reinvent renewal'],
      ['🐸', 'frog animal face nature emoji emoticon symbol icon character unicode'],
      ['🐊', 'crocodile animal zoo nature emoji emoticon symbol icon character unicode'],
      ['🐢', 'turtle animal terrapin tortoise nature emoji emoticon symbol icon character'],
      ['🦎', 'lizard animal reptile nature emoji emoticon symbol icon character unicode'],
      ['🐍', 'snake ophiuchus animal bearer serpent zodiac nature emoji emoticon symbol'],
      ['🐲', 'dragon face animal fairy fairytale tale nature emoji emoticon symbol'],
      ['🐉', 'dragon animal fairy fairytale knights tale nature emoji emoticon symbol'],
      ['🦕', 'sauropod brachiosaurus brontosaurus dinosaur diplodocus nature emoji emoticon symbol icon'],
      ['🦖', 'rex tyrannosaurus dinosaur trex nature emoji emoticon symbol icon character'],
      ['🐳', 'spouting whale animal beach face ocean nature emoji emoticon symbol'],
      ['🐋', 'whale animal beach ocean whale2 nature emoji emoticon symbol icon'],
      ['🐬', 'dolphin animal beach flipper ocean nature emoji emoticon symbol icon'],
      ['🫍', 'orca marine ocean whale nature emoji emoticon symbol icon character'],
      ['🦭', 'seal animal lion ocean sea nature emoji emoticon symbol icon'],
      ['🐟', 'fish pisces animal dinner fishes fishing zodiac nature emoji emoticon'],
      ['🐠', 'tropical fish animal fishes nature emoji emoticon symbol icon character'],
      ['🐡', 'blowfish animal fish nature emoji emoticon symbol icon character unicode'],
      ['🦈', 'shark animal fish nature emoji emoticon symbol icon character unicode'],
      ['🐙', 'octopus animal creature ocean nature emoji emoticon symbol icon character'],
      ['🐚', 'spiral shell animal beach conch sea nature emoji emoticon symbol'],
      ['🪸', 'coral change climate ocean reef sea nature emoji emoticon symbol'],
      ['🪼', 'jellyfish animal aquarium burn invertebrate jelly life marine ocean ouch plankton sea'],
      ['🦀', 'crab cancer zodiac nature emoji emoticon symbol icon character unicode'],
      ['🦞', 'lobster animal bisque claws seafood nature emoji emoticon symbol icon'],
      ['🦐', 'shrimp food shellfish small nature emoji emoticon symbol icon character'],
      ['🦑', 'squid animal food mollusk nature emoji emoticon symbol icon character'],
      ['🦪', 'oyster diving pearl nature emoji emoticon symbol icon character unicode'],
      ['🐌', 'snail animal escargot garden nature slug emoji emoticon symbol icon'],
      ['🦋', 'butterfly insect pretty nature emoji emoticon symbol icon character unicode'],
      ['🫌', 'monarch butterfly caterpillar change fragile hope insect metamorphosis migration transformation nature'],
      ['🐛', 'bug animal garden insect nature emoji emoticon symbol icon character'],
      ['🐜', 'ant animal garden insect nature emoji emoticon symbol icon character'],
      ['🐝', 'honeybee animal bee bumblebee honey insect nature spring emoji emoticon'],
      ['🪲', 'beetle animal bug insect nature emoji emoticon symbol icon character'],
      ['🐞', 'lady beetle animal garden insect ladybird ladybug nature emoji emoticon'],
      ['🦗', 'cricket orthoptera animal bug grasshopper insect nature emoji emoticon symbol'],
      ['🪳', 'cockroach animal insect pest roach nature emoji emoticon symbol icon'],
      ['🕷️', 'spider animal insect nature emoji emoticon symbol icon character unicode'],
      ['🕸️', 'spider web nature emoji emoticon symbol icon character unicode copy'],
      ['🦂', 'scorpion scorpio scorpius zodiac nature emoji emoticon symbol icon character'],
      ['🦟', 'mosquito bite disease fever insect malaria pest virus nature emoji'],
      ['🪰', 'fly animal disease insect maggot pest rotting nature emoji emoticon'],
      ['🪱', 'worm animal annelid earthworm parasite nature emoji emoticon symbol icon'],
      ['🦠', 'microbe amoeba bacteria science virus nature emoji emoticon symbol icon'],
      ['💐', 'bouquet anniversary birthday date flower love plant romance nature emoji'],
      ['🌸', 'cherry blossom flower plant spring springtime nature emoji emoticon symbol'],
      ['💮', 'white flower nature emoji emoticon symbol icon character unicode copy'],
      ['🪷', 'lotus buddhism hinduism beauty calm flower peace purity serenity nature'],
      ['🏵️', 'rosette plant nature emoji emoticon symbol icon character unicode copy'],
      ['🌹', 'rose beauty elegant flower love plant red valentine nature emoji'],
      ['🥀', 'wilted flower dying rose nature emoji emoticon symbol icon character'],
      ['🌺', 'hibiscus flower plant nature emoji emoticon symbol icon character unicode'],
      ['🌻', 'sunflower flower outdoors plant sun nature emoji emoticon symbol icon'],
      ['🌼', 'blossom buttercup dandelion flower plant nature emoji emoticon symbol icon'],
      ['🌷', 'tulip blossom flower growth plant nature emoji emoticon symbol icon'],
      ['🪻', 'hyacinth bloom bluebonnet flower indigo lavender lilac lupine plant purple shrub snapdragon'],
      ['🌱', 'seedling plant sapling sprout young nature emoji emoticon symbol icon'],
      ['🪴', 'potted plant decor grow house nurturing pot nature emoji emoticon'],
      ['🌲', 'evergreen tree christmas forest pine nature emoji emoticon symbol icon'],
      ['🌳', 'deciduous tree forest green habitat shedding nature emoji emoticon symbol'],
      ['🌴', 'palm tree beach plant tropical nature emoji emoticon symbol icon'],
      ['🌵', 'cactus desert drought nature plant emoji emoticon symbol icon character'],
      ['🌾', 'sheaf rice ear grain grains plant nature emoji emoticon symbol'],
      ['🌿', 'herb leaf plant nature emoji emoticon symbol icon character unicode'],
      ['☘️', 'shamrock irish plant nature emoji emoticon symbol icon character unicode'],
      ['🍀', 'four leaf clover irish lucky plant nature emoji emoticon symbol'],
      ['🍁', 'maple leaf falling nature emoji emoticon symbol icon character unicode'],
      ['🍂', 'fallen leaf autumn fall falling nature emoji emoticon symbol icon'],
      ['🍃', 'leaf fluttering wind blow flutter leaves nature emoji emoticon symbol'],
      ['🪹', 'empty nest branch home nesting nature emoji emoticon symbol icon'],
      ['🪺', 'nest eggs bird branch egg nesting nature emoji emoticon symbol'],
      ['🍄', 'mushroom fungus toadstool nature emoji emoticon symbol icon character unicode'],
      ['🪾', 'leafless tree bare barren branches dead drought trunk winter wood nature']
    ]},
    { id: 'food', icon: '🍎', items: [
      ['🍇', 'grapes dionysus fruit grape food emoji emoticon symbol icon character'],
      ['🍈', 'melon cantaloupe fruit food emoji emoticon symbol icon character unicode'],
      ['🍉', 'watermelon fruit food emoji emoticon symbol icon character unicode copy'],
      ['🍊', 'tangerine citrus fruit nectarine orange vitamin food emoji emoticon symbol'],
      ['🍋', 'lemon citrus fruit sour food emoji emoticon symbol icon character'],
      ['🍋‍🟩', 'lime acidity citrus cocktail fruit garnish key margarita mojito refreshing salsa sour'],
      ['🍌', 'banana fruit potassium food emoji emoticon symbol icon character unicode'],
      ['🍍', 'pineapple colada fruit pina tropical food emoji emoticon symbol icon'],
      ['🥭', 'mango food fruit tropical emoji emoticon symbol icon character unicode'],
      ['🍎', 'red apple diet food fruit health ripe emoji emoticon symbol'],
      ['🍏', 'green apple fruit food emoji emoticon symbol icon character unicode'],
      ['🍐', 'pear fruit food emoji emoticon symbol icon character unicode copy'],
      ['🍑', 'peach fruit food emoji emoticon symbol icon character unicode copy'],
      ['🍒', 'cherries berries cherry fruit red food emoji emoticon symbol icon'],
      ['🍓', 'strawberry berry fruit food emoji emoticon symbol icon character unicode'],
      ['🫐', 'blueberries berries berry bilberry blue blueberry food fruit emoji emoticon'],
      ['🥝', 'kiwi fruit food kiwifruit emoji emoticon symbol icon character unicode'],
      ['🍅', 'tomato food fruit vegetable emoji emoticon symbol icon character unicode'],
      ['🫒', 'olive food emoji emoticon symbol icon character unicode copy paste'],
      ['🥥', 'coconut colada palm piña food emoji emoticon symbol icon character'],
      ['🥑', 'avocado food fruit emoji emoticon symbol icon character unicode copy'],
      ['🍆', 'eggplant aubergine vegetable food emoji emoticon symbol icon character unicode'],
      ['🥔', 'potato food vegetable emoji emoticon symbol icon character unicode copy'],
      ['🥕', 'carrot food vegetable emoji emoticon symbol icon character unicode copy'],
      ['🌽', 'ear corn crops farm maize maze food emoji emoticon symbol'],
      ['🌶️', 'hot pepper food emoji emoticon symbol icon character unicode copy'],
      ['🫑', 'bell pepper capsicum food vegetable emoji emoticon symbol icon character'],
      ['🥒', 'cucumber food pickle vegetable emoji emoticon symbol icon character unicode'],
      ['🫝', 'pickle brine condiment cucumber ferment gherkin relish trouble food emoji'],
      ['🥬', 'leafy green bok burgers cabbage choy kale lettuce salad food'],
      ['🥦', 'broccoli cabbage wild food emoji emoticon symbol icon character unicode'],
      ['🧄', 'garlic flavoring food emoji emoticon symbol icon character unicode copy'],
      ['🧅', 'onion flavoring food emoji emoticon symbol icon character unicode copy'],
      ['🥜', 'peanuts food nut peanut vegetable shelled emoji emoticon symbol icon'],
      ['🫘', 'beans food kidney legume small emoji emoticon symbol icon character'],
      ['🌰', 'chestnut almond plant food emoji emoticon symbol icon character unicode'],
      ['🫚', 'ginger root beer health herb natural spice food emoji emoticon'],
      ['🫛', 'pea pod beans beanstalk edamame legume soybean vegetable veggie food'],
      ['🍄‍🟫', 'brown mushroom food fungi fungus nature pizza portobello shiitake shroom spore sprout'],
      ['🫜', 'root vegetable beet food garden radish salad turnip vegetarian emoji'],
      ['🍞', 'bread carbs food grain loaf restaurant toast wheat emoji emoticon'],
      ['🥐', 'croissant bread breakfast crescent food french roll emoji emoticon symbol'],
      ['🥖', 'baguette bread food french emoji emoticon symbol icon character unicode'],
      ['🫓', 'flatbread arepa bread food gordita lavash naan pita emoji emoticon'],
      ['🥨', 'pretzel convoluted twisted food emoji emoticon symbol icon character unicode'],
      ['🥯', 'bagel bakery bread breakfast schmear food emoji emoticon symbol icon'],
      ['🥞', 'pancakes breakfast crêpe food hotcake pancake emoji emoticon symbol icon'],
      ['🧇', 'waffle breakfast indecisive iron food emoji emoticon symbol icon character'],
      ['🧀', 'cheese wedge food emoji emoticon symbol icon character unicode copy'],
      ['🍖', 'meat bone food emoji emoticon symbol icon character unicode copy'],
      ['🍗', 'poultry leg bone chicken drumstick hungry turkey food emoji emoticon'],
      ['🥩', 'cut meat chop lambchop porkchop red steak food emoji emoticon'],
      ['🥓', 'bacon breakfast food meat emoji emoticon symbol icon character unicode'],
      ['🍔', 'hamburger burger eat fast food hungry emoji emoticon symbol icon'],
      ['🍟', 'french fries fast food emoji emoticon symbol icon character unicode'],
      ['🍕', 'pizza cheese food hungry pepperoni slice emoji emoticon symbol icon'],
      ['🌭', 'hot dog frankfurter hotdog sausage food emoji emoticon symbol icon'],
      ['🥪', 'sandwich bread food emoji emoticon symbol icon character unicode copy'],
      ['🌮', 'taco mexican food emoji emoticon symbol icon character unicode copy'],
      ['🌯', 'burrito mexican wrap food emoji emoticon symbol icon character unicode'],
      ['🫔', 'tamale food mexican pamonha wrapped emoji emoticon symbol icon character'],
      ['🥙', 'stuffed flatbread falafel food gyro kebab pita emoji emoticon symbol'],
      ['🧆', 'falafel chickpea meatball food emoji emoticon symbol icon character unicode'],
      ['🥚', 'egg breakfast food emoji emoticon symbol icon character unicode copy'],
      ['🍳', 'cooking breakfast easy egg fry frying over pan restaurant side sunny up'],
      ['🥘', 'shallow pan food casserole paella emoji emoticon symbol icon character'],
      ['🍲', 'pot food soup stew emoji emoticon symbol icon character unicode'],
      ['🫕', 'fondue cheese chocolate food melted pot ski emoji emoticon symbol'],
      ['🥣', 'bowl spoon breakfast cereal congee oatmeal porridge food emoji emoticon'],
      ['🥗', 'green salad food emoji emoticon symbol icon character unicode copy'],
      ['🍿', 'popcorn corn movie pop food emoji emoticon symbol icon character'],
      ['🧈', 'butter dairy food emoji emoticon symbol icon character unicode copy'],
      ['🧂', 'salt condiment flavor mad salty shaker taste upset food emoji'],
      ['🥫', 'canned food can emoji emoticon symbol icon character unicode copy'],
      ['🍱', 'bento box food emoji emoticon symbol icon character unicode copy'],
      ['🍘', 'rice cracker food emoji emoticon symbol icon character unicode copy'],
      ['🍙', 'rice ball japanese food emoji emoticon symbol icon character unicode'],
      ['🍚', 'cooked rice food emoji emoticon symbol icon character unicode copy'],
      ['🍛', 'curry rice food emoji emoticon symbol icon character unicode copy'],
      ['🍜', 'steaming bowl chopsticks food noodle pho ramen soup emoji emoticon'],
      ['🍝', 'spaghetti food meatballs pasta restaurant emoji emoticon symbol icon character'],
      ['🍠', 'roasted sweet potato food emoji emoticon symbol icon character unicode'],
      ['🍢', 'oden food kebab restaurant seafood skewer stick emoji emoticon symbol'],
      ['🍣', 'sushi food emoji emoticon symbol icon character unicode copy paste'],
      ['🍤', 'fried shrimp prawn tempura food emoji emoticon symbol icon character'],
      ['🍥', 'fish cake swirl food pastry restaurant emoji emoticon symbol icon'],
      ['🥮', 'moon cake autumn festival yuèbǐng food emoji emoticon symbol icon'],
      ['🍡', 'dango japanese dessert skewer stick sweet food emoji emoticon symbol'],
      ['🥟', 'dumpling empanada gyōza jiaozi pierogi potsticker food emoji emoticon symbol'],
      ['🥠', 'fortune cookie prophecy food emoji emoticon symbol icon character unicode'],
      ['🥡', 'takeout box chopsticks delivery food oyster pail emoji emoticon symbol'],
      ['🍦', 'soft ice cream dessert food icecream restaurant serve sweet emoji'],
      ['🍧', 'shaved ice dessert restaurant sweet food emoji emoticon symbol icon'],
      ['🍨', 'ice cream dessert food restaurant sweet emoji emoticon symbol icon'],
      ['🍩', 'doughnut breakfast dessert donut food sweet emoji emoticon symbol icon'],
      ['🍪', 'cookie chip chocolate dessert sweet food emoji emoticon symbol icon'],
      ['🎂', 'birthday cake bday celebration dessert happy pastry sweet food emoji'],
      ['🍰', 'shortcake cake dessert pastry slice sweet food emoji emoticon symbol'],
      ['🧁', 'cupcake bakery dessert sprinkles sugar sweet treat food emoji emoticon'],
      ['🥧', 'pie apple filling fruit meat pastry pumpkin slice food emoji'],
      ['🍫', 'chocolate bar candy dessert halloween sweet tooth food emoji emoticon'],
      ['🍬', 'candy cavities dessert halloween restaurant sweet tooth wrapper food emoji'],
      ['🍭', 'lollipop candy dessert food restaurant sweet emoji emoticon symbol icon'],
      ['🍮', 'custard dessert pudding sweet flan food emoji emoticon symbol icon'],
      ['🍯', 'honey pot barrel bear food honeypot jar sweet emoji emoticon'],
      ['🍼', 'baby bottle babies birth born drink infant milk newborn food'],
      ['🥛', 'glass milk drink food emoji emoticon symbol icon character unicode'],
      ['☕', 'hot beverage cafe caffeine chai coffee drink morning steaming tea food'],
      ['🫖', 'teapot brew drink food pot tea emoji emoticon symbol icon'],
      ['🍵', 'teacup without handle beverage cup drink oolong tea food emoji'],
      ['🍶', 'sake bar beverage bottle cup drink restaurant food emoji emoticon'],
      ['🍾', 'bottle popping cork bar drink champagne food emoji emoticon symbol'],
      ['🍷', 'wine glass alcohol bar beverage booze club drink drinking drinks restaurant food'],
      ['🍸', 'cocktail glass alcohol bar booze club drink drinking drinks mad martini men'],
      ['🍹', 'tropical drink alcohol bar booze club cocktail drinking drinks drunk mai party'],
      ['🍺', 'beer mug alcohol ale bar booze drink drinking drinks octoberfest oktoberfest pint'],
      ['🍻', 'clinking beer mugs alcohol bar booze bottoms cheers clink drinking drinks beers'],
      ['🥂', 'clinking glasses celebrate clink drink glass champagne food emoji emoticon'],
      ['🥃', 'tumbler glass liquor scotch shot whiskey whisky food emoji emoticon'],
      ['🫗', 'pouring liquid accident drink empty glass oops pour spill water food'],
      ['🥤', 'cup straw drink juice malt soda soft water food emoji'],
      ['🧋', 'bubble tea boba food milk pearl drink emoji emoticon symbol'],
      ['🧃', 'beverage box juice straw sweet food emoji emoticon symbol icon'],
      ['🧉', 'mate drink food emoji emoticon symbol icon character unicode copy'],
      ['🧊', 'ice cold cube iceberg food emoji emoticon symbol icon character'],
      ['🥢', 'chopsticks hashi jeotgarak kuaizi food emoji emoticon symbol icon character'],
      ['🍽️', 'fork knife plate cooking dinner eat food emoji emoticon symbol'],
      ['🍴', 'fork knife breakfast breaky cooking cutlery delicious dinner eat feed food hungry'],
      ['🥄', 'spoon eat tableware food emoji emoticon symbol icon character unicode'],
      ['🔪', 'kitchen knife chef cooking hocho tool weapon food emoji emoticon'],
      ['🫙', 'jar condiment container empty nothing sauce store food emoji emoticon'],
      ['🏺', 'amphora aquarius cooking drink jug tool weapon zodiac food emoji']
    ]},
    { id: 'activity', icon: '⚽', items: [
      ['🎃', 'jack lantern celebration halloween pumpkin activity emoji emoticon symbol icon'],
      ['🎄', 'christmas tree celebration activity emoji emoticon symbol icon character unicode'],
      ['🎆', 'fireworks boom celebration entertainment yolo activity emoji emoticon symbol icon'],
      ['🎇', 'sparkler boom celebration fireworks sparkle activity emoji emoticon symbol icon'],
      ['🧨', 'firecracker dynamite explosive fire fireworks light pop popping spark activity'],
      ['✨', 'sparkles magic sparkle star activity emoji emoticon symbol icon character'],
      ['🎈', 'balloon birthday celebrate celebration activity emoji emoticon symbol icon character'],
      ['🎉', 'party popper awesome birthday celebrate celebration excited hooray tada woohoo activity'],
      ['🎊', 'confetti ball celebrate celebration party woohoo activity emoji emoticon symbol'],
      ['🎋', 'tanabata tree japanese banner celebration activity emoji emoticon symbol icon'],
      ['🎍', 'pine decoration japanese bamboo celebration plant activity emoji emoticon symbol'],
      ['🎎', 'japanese dolls celebration doll festival activity emoji emoticon symbol icon'],
      ['🎏', 'carp streamer celebration flags activity emoji emoticon symbol icon character'],
      ['🎐', 'wind chime bell celebration activity emoji emoticon symbol icon character'],
      ['🎑', 'moon viewing ceremony celebration rice scene activity emoji emoticon symbol'],
      ['🧧', 'red envelope gift good hóngbāo lai luck money see activity'],
      ['🎀', 'ribbon celebration activity emoji emoticon symbol icon character unicode copy'],
      ['🎁', 'wrapped gift birthday bow box celebration christmas present surprise activity'],
      ['🎗️', 'reminder ribbon celebration activity emoji emoticon symbol icon character unicode'],
      ['🎟️', 'admission tickets ticket activity emoji emoticon symbol icon character unicode'],
      ['🎫', 'ticket admission stub activity emoji emoticon symbol icon character unicode'],
      ['🎖️', 'military medal award celebration activity emoji emoticon symbol icon character'],
      ['🏆', 'trophy champion champs prize slay sport victory win winning activity'],
      ['🏅', 'sports medal award gold winner activity emoji emoticon symbol icon'],
      ['🥇', '1st place medal first gold activity emoji emoticon symbol icon'],
      ['🥈', '2nd place medal second silver activity emoji emoticon symbol icon'],
      ['🥉', '3rd place medal bronze third activity emoji emoticon symbol icon'],
      ['⚽', 'soccer ball football futbol sport activity emoji emoticon symbol icon'],
      ['⚾', 'baseball ball sport activity emoji emoticon symbol icon character unicode'],
      ['🥎', 'softball ball glove sports underarm activity emoji emoticon symbol icon'],
      ['🏀', 'basketball ball hoop sport activity emoji emoticon symbol icon character'],
      ['🏐', 'volleyball ball game activity emoji emoticon symbol icon character unicode'],
      ['🏈', 'american football ball bowl sport super activity emoji emoticon symbol'],
      ['🏉', 'rugby football ball sport activity emoji emoticon symbol icon character'],
      ['🎾', 'tennis ball racquet sport activity emoji emoticon symbol icon character'],
      ['🥏', 'flying disc ultimate activity emoji emoticon symbol icon character unicode'],
      ['🎳', 'bowling ball game sport strike activity emoji emoticon symbol icon'],
      ['🏏', 'cricket game ball bat activity emoji emoticon symbol icon character'],
      ['🏑', 'field hockey ball game stick activity emoji emoticon symbol icon'],
      ['🏒', 'ice hockey game puck stick activity emoji emoticon symbol icon'],
      ['🥍', 'lacrosse ball goal sports stick activity emoji emoticon symbol icon'],
      ['🏓', 'ping pong ball bat game paddle pingpong table tennis activity'],
      ['🏸', 'badminton birdie game racquet shuttlecock activity emoji emoticon symbol icon'],
      ['🥊', 'boxing glove gloves activity emoji emoticon symbol icon character unicode'],
      ['🥋', 'martial arts uniform judo karate taekwondo activity emoji emoticon symbol'],
      ['🥅', 'goal net activity emoji emoticon symbol icon character unicode copy'],
      ['⛳', 'flag hole golf sport activity emoji emoticon symbol icon character'],
      ['⛸️', 'ice skate skating activity emoji emoticon symbol icon character unicode'],
      ['🎣', 'fishing pole entertainment fish sport activity emoji emoticon symbol icon'],
      ['🤿', 'diving mask scuba snorkeling activity emoji emoticon symbol icon character'],
      ['🎽', 'running shirt athletics sash activity emoji emoticon symbol icon character'],
      ['🎿', 'skis ski snow sport activity emoji emoticon symbol icon character'],
      ['🛷', 'sled luge sledge sleigh snow toboggan activity emoji emoticon symbol'],
      ['🥌', 'curling stone game rock activity emoji emoticon symbol icon character'],
      ['🎯', 'bullseye bull dart direct entertainment game hit target activity emoji'],
      ['🪀', 'yo fluctuate toy activity emoji emoticon symbol icon character unicode'],
      ['🪁', 'kite fly soar activity emoji emoticon symbol icon character unicode'],
      ['🔫', 'water pistol gun handgun revolver tool weapon activity emoji emoticon'],
      ['🎱', 'pool ball 8ball billiard eight game billiards activity emoji emoticon'],
      ['🔮', 'crystal ball fairy fairytale fantasy fortune future magic tale tool activity'],
      ['🪄', 'magic wand magician witch wizard activity emoji emoticon symbol icon'],
      ['🎮', 'video game controller entertainment activity emoji emoticon symbol icon character'],
      ['🕹️', 'joystick game video videogame activity emoji emoticon symbol icon character'],
      ['🎰', 'slot machine casino gamble gambling game slots activity emoji emoticon'],
      ['🎲', 'game die dice entertainment activity emoji emoticon symbol icon character'],
      ['🧩', 'puzzle piece clue interlocking jigsaw activity emoji emoticon symbol icon'],
      ['🧸', 'teddy bear plaything plush stuffed toy activity emoji emoticon symbol'],
      ['🪅', 'piñata candy celebrate celebration cinco de festive mayo party pinada pinata activity'],
      ['🪩', 'mirror ball dance disco glitter party activity emoji emoticon symbol'],
      ['🪆', 'nesting dolls babooshka baboushka babushka doll matryoshka russia activity emoji'],
      ['♠️', 'spade suit card game spades activity emoji emoticon symbol icon'],
      ['♥️', 'heart suit card emotion game hearts activity emoji emoticon symbol'],
      ['♦️', 'diamond suit card game diamonds activity emoji emoticon symbol icon'],
      ['♣️', 'club suit card clubs game activity emoji emoticon symbol icon'],
      ['♟️', 'chess pawn dupe expendable activity emoji emoticon symbol icon character'],
      ['🃏', 'joker card game wildcard black activity emoji emoticon symbol icon'],
      ['🀄', 'mahjong red dragon game activity emoji emoticon symbol icon character'],
      ['🎴', 'flower playing cards japanese card game activity emoji emoticon symbol'],
      ['🎭', 'performing arts actor actress art entertainment mask theater theatre thespian activity'],
      ['🖼️', 'framed picture art frame museum painting photo activity emoji emoticon'],
      ['🎨', 'artist palette art artsy arty colorful creative entertainment museum painter painting activity'],
      ['🧵', 'thread needle sewing spool string activity emoji emoticon symbol icon'],
      ['🪡', 'sewing needle embroidery sew stitches sutures tailoring thread activity emoji'],
      ['🧶', 'yarn ball crochet knit activity emoji emoticon symbol icon character'],
      ['🪢', 'knot cord rope tangled tie twine twist activity emoji emoticon']
    ]},
    { id: 'travel', icon: '🚗', items: [
      ['🌍', 'globe showing europe africa earth world travel emoji emoticon symbol'],
      ['🌎', 'globe showing americas earth world travel emoji emoticon symbol icon'],
      ['🌏', 'globe showing asia australia earth world travel emoji emoticon symbol'],
      ['🌐', 'globe meridians earth internet web world worldwide travel emoji emoticon'],
      ['🗺️', 'world map travel emoji emoticon symbol icon character unicode copy'],
      ['🗾', 'map japan travel emoji emoticon symbol icon character unicode copy'],
      ['🧭', 'compass direction magnetic navigation orienteering travel emoji emoticon symbol icon'],
      ['🏔️', 'snow capped mountain cold travel emoji emoticon symbol icon character'],
      ['⛰️', 'mountain travel emoji emoticon symbol icon character unicode copy paste'],
      ['🛘', 'landslide avalanche danger disaster earthquake mountain mudslide rocks travel emoji'],
      ['🌋', 'volcano eruption mountain nature travel emoji emoticon symbol icon character'],
      ['🗻', 'mount fuji mountain nature travel emoji emoticon symbol icon character'],
      ['🏕️', 'camping travel emoji emoticon symbol icon character unicode copy paste'],
      ['🏖️', 'beach umbrella travel emoji emoticon symbol icon character unicode copy'],
      ['🏜️', 'desert travel emoji emoticon symbol icon character unicode copy paste'],
      ['🏝️', 'desert island travel emoji emoticon symbol icon character unicode copy'],
      ['🏞️', 'national park travel emoji emoticon symbol icon character unicode copy'],
      ['🏟️', 'stadium travel emoji emoticon symbol icon character unicode copy paste'],
      ['🏛️', 'classical building travel emoji emoticon symbol icon character unicode copy'],
      ['🏗️', 'building construction crane site travel emoji emoticon symbol icon character'],
      ['🧱', 'brick bricks clay mortar wall travel emoji emoticon symbol icon'],
      ['🪨', 'rock boulder heavy solid stone tough travel emoji emoticon symbol'],
      ['🪵', 'wood log lumber timber travel emoji emoticon symbol icon character'],
      ['🛖', 'hut home house roundhouse shelter yurt travel emoji emoticon symbol'],
      ['🏘️', 'houses house homes buildings travel emoji emoticon symbol icon character'],
      ['🏚️', 'derelict house home abandoned building travel emoji emoticon symbol icon'],
      ['🏠', 'house building country heart home ranch settle simple suburban suburbia where travel'],
      ['🏡', 'house garden building country heart home ranch settle simple suburban suburbia where'],
      ['🏢', 'office building city cubical job travel emoji emoticon symbol icon'],
      ['🏣', 'japanese post office building travel emoji emoticon symbol icon character'],
      ['🏤', 'post office european building travel emoji emoticon symbol icon character'],
      ['🏥', 'hospital building doctor medicine travel emoji emoticon symbol icon character'],
      ['🏦', 'bank building travel emoji emoticon symbol icon character unicode copy'],
      ['🏨', 'hotel building travel emoji emoticon symbol icon character unicode copy'],
      ['🏩', 'love hotel building travel emoji emoticon symbol icon character unicode'],
      ['🏪', 'convenience store 24 building hours travel emoji emoticon symbol icon'],
      ['🏫', 'school building travel emoji emoticon symbol icon character unicode copy'],
      ['🏬', 'department store building travel emoji emoticon symbol icon character unicode'],
      ['🏭', 'factory building travel emoji emoticon symbol icon character unicode copy'],
      ['🏯', 'japanese castle building travel emoji emoticon symbol icon character unicode'],
      ['🏰', 'castle european building travel emoji emoticon symbol icon character unicode'],
      ['💒', 'wedding chapel hitched nuptials romance travel emoji emoticon symbol icon'],
      ['🗼', 'tokyo tower travel emoji emoticon symbol icon character unicode copy'],
      ['🗽', 'statue liberty new ny nyc york travel emoji emoticon symbol'],
      ['⛪', 'church christian bless chapel cross religion travel emoji emoticon symbol'],
      ['🕌', 'mosque muslim islam masjid religion travel emoji emoticon symbol icon'],
      ['🛕', 'hindu temple travel emoji emoticon symbol icon character unicode copy'],
      ['🕍', 'synagogue jew jewish judaism religion temple travel emoji emoticon symbol'],
      ['⛩️', 'shinto shrine religion travel emoji emoticon symbol icon character unicode'],
      ['🕋', 'kaaba muslim hajj islam religion umrah travel emoji emoticon symbol'],
      ['⛲', 'fountain travel emoji emoticon symbol icon character unicode copy paste'],
      ['⛺', 'tent camping travel emoji emoticon symbol icon character unicode copy'],
      ['🌁', 'foggy fog travel emoji emoticon symbol icon character unicode copy'],
      ['🌃', 'night stars star travel emoji emoticon symbol icon character unicode'],
      ['🏙️', 'cityscape city travel emoji emoticon symbol icon character unicode copy'],
      ['🌄', 'sunrise over mountains morning sun travel emoji emoticon symbol icon'],
      ['🌅', 'sunrise morning nature sun travel emoji emoticon symbol icon character'],
      ['🌆', 'cityscape dusk building city evening landscape sun sunset travel emoji'],
      ['🌇', 'sunset building dusk sun city sunrise travel emoji emoticon symbol'],
      ['🌉', 'bridge night travel emoji emoticon symbol icon character unicode copy'],
      ['♨️', 'hot springs hotsprings steaming travel emoji emoticon symbol icon character'],
      ['🎠', 'carousel horse entertainment travel emoji emoticon symbol icon character unicode'],
      ['🛝', 'playground slide amusement park play playing sliding theme travel emoji'],
      ['🎡', 'ferris wheel amusement park theme travel emoji emoticon symbol icon'],
      ['🎢', 'roller coaster amusement park theme travel emoji emoticon symbol icon'],
      ['💈', 'barber pole cut fresh haircut shave travel emoji emoticon symbol'],
      ['🎪', 'circus tent travel emoji emoticon symbol icon character unicode copy'],
      ['🚂', 'locomotive caboose engine railway steam train trains travel emoji emoticon'],
      ['🚃', 'railway car electric train tram travel trolleybus emoji emoticon symbol'],
      ['🚄', 'high speed train railway shinkansen bullettrain side travel emoji emoticon'],
      ['🚅', 'bullet train high speed nose railway shinkansen travel bullettrain front'],
      ['🚆', 'train arrived choo railway train2 travel emoji emoticon symbol icon'],
      ['🚇', 'metro subway travel emoji emoticon symbol icon character unicode copy'],
      ['🚈', 'light rail arrived monorail railway travel emoji emoticon symbol icon'],
      ['🚉', 'station railway train travel emoji emoticon symbol icon character unicode'],
      ['🚊', 'tram trolleybus travel emoji emoticon symbol icon character unicode copy'],
      ['🚝', 'monorail vehicle travel emoji emoticon symbol icon character unicode copy'],
      ['🚞', 'mountain railway car trip travel emoji emoticon symbol icon character'],
      ['🚋', 'tram car bus trolley trolleybus train travel emoji emoticon symbol'],
      ['🚌', 'bus school vehicle travel emoji emoticon symbol icon character unicode'],
      ['🚍', 'oncoming bus cars travel emoji emoticon symbol icon character unicode'],
      ['🚎', 'trolleybus bus tram trolley travel emoji emoticon symbol icon character'],
      ['🚐', 'minibus bus drive van vehicle travel emoji emoticon symbol icon'],
      ['🚑', 'ambulance emergency vehicle travel emoji emoticon symbol icon character unicode'],
      ['🚒', 'fire engine truck travel emoji emoticon symbol icon character unicode'],
      ['🚓', 'police car cops patrol travel emoji emoticon symbol icon character'],
      ['🚔', 'oncoming police car travel emoji emoticon symbol icon character unicode'],
      ['🚕', 'taxi cab cabbie car drive vehicle yellow travel emoji emoticon'],
      ['🚖', 'oncoming taxi cab cabbie cars drove hail yellow travel emoji'],
      ['🚗', 'automobile car driving vehicle red travel emoji emoticon symbol icon'],
      ['🚘', 'oncoming automobile car cars drove vehicle travel emoji emoticon symbol'],
      ['🚙', 'sport utility vehicle car drive recreational sportutility blue suv travel'],
      ['🛻', 'pickup truck automobile car flatbed pick up transportation travel emoji'],
      ['🚚', 'delivery truck car drive vehicle travel emoji emoticon symbol icon'],
      ['🚛', 'articulated lorry car drive move semi truck vehicle travel emoji'],
      ['🚜', 'tractor vehicle travel emoji emoticon symbol icon character unicode copy'],
      ['🏎️', 'racing car zoom race travel emoji emoticon symbol icon character'],
      ['🏍️', 'motorcycle racing travel emoji emoticon symbol icon character unicode copy'],
      ['🛵', 'motor scooter motorbike travel emoji emoticon symbol icon character unicode'],
      ['🦽', 'manual wheelchair accessibility travel emoji emoticon symbol icon character unicode'],
      ['🦼', 'motorized wheelchair accessibility travel emoji emoticon symbol icon character unicode'],
      ['🛺', 'auto rickshaw tuk travel emoji emoticon symbol icon character unicode'],
      ['🚲', 'bicycle bike class cycle cycling cyclist gang ride spin spinning travel'],
      ['🛴', 'kick scooter travel emoji emoticon symbol icon character unicode copy'],
      ['🛹', 'skateboard board skate skater wheels travel emoji emoticon symbol icon'],
      ['🛼', 'roller skate blades skates sport travel emoji emoticon symbol icon'],
      ['🚏', 'bus stop busstop travel emoji emoticon symbol icon character unicode'],
      ['🛣️', 'motorway highway road travel emoji emoticon symbol icon character unicode'],
      ['🛤️', 'railway track train railroad travel emoji emoticon symbol icon character'],
      ['🛢️', 'oil drum travel emoji emoticon symbol icon character unicode copy'],
      ['⛽', 'fuel pump diesel fuelpump gas gasoline station travel emoji emoticon'],
      ['🛞', 'wheel car circle tire turn vehicle travel emoji emoticon symbol'],
      ['🚨', 'police car light alarm alert beacon emergency revolving siren rotating travel'],
      ['🚥', 'horizontal traffic light intersection signal stop stoplight travel emoji emoticon'],
      ['🚦', 'vertical traffic light drove intersection signal stop stoplight travel emoji'],
      ['🛑', 'stop sign octagonal travel emoji emoticon symbol icon character unicode'],
      ['🚧', 'construction barrier travel emoji emoticon symbol icon character unicode copy'],
      ['🛙', 'lighthouse beacon enlightenment guidance hope light maritime navigation sea signal travel'],
      ['⚓', 'anchor ship tool travel emoji emoticon symbol icon character unicode'],
      ['🛟', 'ring buoy float life lifesaver preserver rescue safety save saver swim lifebuoy'],
      ['⛵', 'sailboat boat resort sailing sea yacht travel emoji emoticon symbol'],
      ['🛶', 'canoe boat kayak travel emoji emoticon symbol icon character unicode'],
      ['🚤', 'speedboat billionaire boat lake luxury millionaire summer travel emoji emoticon'],
      ['🛳️', 'passenger ship cruise travel emoji emoticon symbol icon character unicode'],
      ['⛴️', 'ferry boat passenger travel emoji emoticon symbol icon character unicode'],
      ['🛥️', 'motor boat motorboat travel emoji emoticon symbol icon character unicode'],
      ['🚢', 'ship boat passenger travel emoji emoticon symbol icon character unicode'],
      ['✈️', 'airplane aeroplane fly flying jet plane travel emoji emoticon symbol'],
      ['🛩️', 'small airplane aeroplane plane travel emoji emoticon symbol icon character'],
      ['🛫', 'airplane departure aeroplane check departures plane travel emoji emoticon symbol'],
      ['🛬', 'airplane arrival aeroplane arrivals arriving landing plane travel emoji emoticon'],
      ['🪂', 'parachute hang glide parasail skydive travel emoji emoticon symbol icon'],
      ['💺', 'seat chair travel emoji emoticon symbol icon character unicode copy'],
      ['🚁', 'helicopter copter roflcopter travel vehicle emoji emoticon symbol icon character'],
      ['🚟', 'suspension railway travel emoji emoticon symbol icon character unicode copy'],
      ['🚠', 'mountain cableway cable gondola lift ski travel emoji emoticon symbol'],
      ['🚡', 'aerial tramway cable car gondola ropeway travel emoji emoticon symbol'],
      ['🛰️', 'satellite space orbital travel emoji emoticon symbol icon character unicode'],
      ['🚀', 'rocket launch rockets space travel emoji emoticon symbol icon character'],
      ['🛸', 'flying saucer ufo aliens extra terrestrial travel emoji emoticon symbol'],
      ['🛎️', 'bellhop bell hotel travel emoji emoticon symbol icon character unicode'],
      ['🧳', 'luggage bag packing roller suitcase travel emoji emoticon symbol icon'],
      ['⌛', 'hourglass done sand time timer travel emoji emoticon symbol icon'],
      ['⏳', 'hourglass not done flowing hours sand timer waiting yolo travel'],
      ['⌚', 'watch clock time travel emoji emoticon symbol icon character unicode'],
      ['⏰', 'alarm clock hours hrs late time waiting travel emoji emoticon'],
      ['⏱️', 'stopwatch clock time travel emoji emoticon symbol icon character unicode'],
      ['⏲️', 'timer clock travel emoji emoticon symbol icon character unicode copy'],
      ['🕰️', 'mantelpiece clock time mantlepiece travel emoji emoticon symbol icon character'],
      ['🕛', 'twelve oclock 12 00 clock time clock12 travel emoji emoticon'],
      ['🕧', 'twelve thirty 12 30 clock time clock1230 travel emoji emoticon'],
      ['🕐', 'one oclock 00 clock time clock1 travel emoji emoticon symbol'],
      ['🕜', 'one thirty 30 clock time clock130 travel emoji emoticon symbol'],
      ['🕑', 'two oclock 00 clock time clock2 travel emoji emoticon symbol'],
      ['🕝', 'two thirty 30 clock time clock230 travel emoji emoticon symbol'],
      ['🕒', 'three oclock 00 clock time clock3 travel emoji emoticon symbol'],
      ['🕞', 'three thirty 30 clock time clock330 travel emoji emoticon symbol'],
      ['🕓', 'four oclock 00 clock time clock4 travel emoji emoticon symbol'],
      ['🕟', 'four thirty 30 clock time clock430 travel emoji emoticon symbol'],
      ['🕔', 'five oclock 00 clock time clock5 travel emoji emoticon symbol'],
      ['🕠', 'five thirty 30 clock time clock530 travel emoji emoticon symbol'],
      ['🕕', 'six oclock 00 clock time clock6 travel emoji emoticon symbol'],
      ['🕡', 'six thirty 30 clock clock630 travel emoji emoticon symbol icon'],
      ['🕖', 'seven oclock 00 clock clock7 travel emoji emoticon symbol icon'],
      ['🕢', 'seven thirty 30 clock clock730 travel emoji emoticon symbol icon'],
      ['🕗', 'eight oclock 00 clock time clock8 travel emoji emoticon symbol'],
      ['🕣', 'eight thirty 30 clock time clock830 travel emoji emoticon symbol'],
      ['🕘', 'nine oclock 00 clock time clock9 travel emoji emoticon symbol'],
      ['🕤', 'nine thirty 30 clock time clock930 travel emoji emoticon symbol'],
      ['🕙', 'ten oclock 10 00 clock clock10 travel emoji emoticon symbol'],
      ['🕥', 'ten thirty 10 30 clock time clock1030 travel emoji emoticon'],
      ['🕚', 'eleven oclock 11 00 clock time clock11 travel emoji emoticon'],
      ['🕦', 'eleven thirty 11 30 clock time clock1130 travel emoji emoticon'],
      ['🌑', 'new moon dark space travel emoji emoticon symbol icon character'],
      ['🌒', 'waxing crescent moon dreams space travel emoji emoticon symbol icon'],
      ['🌓', 'first quarter moon space travel emoji emoticon symbol icon character'],
      ['🌔', 'waxing gibbous moon space travel emoji emoticon symbol icon character'],
      ['🌕', 'full moon space travel emoji emoticon symbol icon character unicode'],
      ['🌖', 'waning gibbous moon space travel emoji emoticon symbol icon character'],
      ['🌗', 'last quarter moon space travel emoji emoticon symbol icon character'],
      ['🌘', 'waning crescent moon space travel emoji emoticon symbol icon character'],
      ['🌙', 'crescent moon ramadan space travel emoji emoticon symbol icon character'],
      ['🌚', 'new moon face space travel emoji emoticon symbol icon character'],
      ['🌛', 'first quarter moon face space travel emoji emoticon symbol icon'],
      ['🌜', 'last quarter moon face dreams travel emoji emoticon symbol icon'],
      ['🌡️', 'thermometer weather travel emoji emoticon symbol icon character unicode copy'],
      ['☀️', 'sun bright rays space sunny weather travel emoji emoticon symbol'],
      ['🌝', 'full moon face bright travel emoji emoticon symbol icon character'],
      ['🌞', 'sun face beach bright day heat shine sunny sunshine weather travel'],
      ['🪐', 'ringed planet saturn saturnine travel emoji emoticon symbol icon character'],
      ['⭐', 'star astronomy medium stars white travel emoji emoticon symbol icon'],
      ['🌟', 'glowing star glittery glow night shining sparkle win star2 travel'],
      ['🌠', 'shooting star falling night space stars travel emoji emoticon symbol'],
      ['🌌', 'milky way space travel emoji emoticon symbol icon character unicode'],
      ['☁️', 'cloud weather travel emoji emoticon symbol icon character unicode copy'],
      ['⛅', 'sun behind cloud cloudy weather partly sunny travel emoji emoticon'],
      ['⛈️', 'cloud lightning rain thunder thunderstorm stormy travel emoji emoticon symbol'],
      ['🌤️', 'sun behind small cloud weather sunny white travel emoji emoticon'],
      ['🌥️', 'sun behind large cloud weather cloudy white travel emoji emoticon'],
      ['🌦️', 'sun behind rain cloud weather white travel emoji emoticon symbol'],
      ['🌧️', 'cloud rain weather rainy travel emoji emoticon symbol icon character'],
      ['🌨️', 'cloud snow cold weather snowy travel emoji emoticon symbol icon'],
      ['🌩️', 'cloud lightning weather travel emoji emoticon symbol icon character unicode'],
      ['🌪️', 'tornado cloud weather whirlwind travel emoji emoticon symbol icon character'],
      ['🌫️', 'fog cloud weather travel emoji emoticon symbol icon character unicode'],
      ['🌬️', 'wind face blow cloud blowing travel emoji emoticon symbol icon'],
      ['🌀', 'cyclone dizzy hurricane twister typhoon weather travel emoji emoticon symbol'],
      ['🌈', 'rainbow gay genderqueer glbt glbtq lesbian lgbt lgbtq lgbtqia nature pride queer'],
      ['🌂', 'closed umbrella clothing rain travel emoji emoticon symbol icon character'],
      ['☂️', 'umbrella clothing rain umbrella2 travel emoji emoticon symbol icon character'],
      ['☔', 'umbrella rain drops clothing drop weather travel emoji emoticon symbol'],
      ['⛱️', 'umbrella ground rain sun beach travel emoji emoticon symbol icon'],
      ['⚡', 'high voltage danger electric electricity lightning nature thunder thunderbolt zap travel'],
      ['❄️', 'snowflake cold snow weather travel emoji emoticon symbol icon character'],
      ['☃️', 'snowman cold man snow snowman2 travel emoji emoticon symbol icon'],
      ['⛄', 'snowman without snow cold man travel emoji emoticon symbol icon'],
      ['☄️', 'comet space travel emoji emoticon symbol icon character unicode copy'],
      ['🪋', 'meteor apocalypse falling fireball gravity rock space star travel emoji'],
      ['🔥', 'fire af burn flame hot lit litaf tool travel emoji'],
      ['💧', 'droplet cold comic drop nature sad sweat tear water weather travel'],
      ['🌊', 'water wave nature ocean surf surfer surfing travel emoji emoticon']
    ]},
    { id: 'objects', icon: '💡', items: [
      ['👓', 'glasses clothing eye eyeglasses eyewear objects emoji emoticon symbol icon'],
      ['🕶️', 'sunglasses dark eye eyewear glasses objects emoji emoticon symbol icon'],
      ['🥽', 'goggles dive eye protection scuba swimming welding objects emoji emoticon'],
      ['🥼', 'lab coat clothes doctor dr experiment jacket scientist white objects'],
      ['🦺', 'safety vest emergency objects emoji emoticon symbol icon character unicode'],
      ['👔', 'necktie clothing employed serious shirt tie objects emoji emoticon symbol'],
      ['👕', 'shirt blue casual clothes clothing collar dressed shopping tshirt weekend objects'],
      ['👖', 'jeans blue casual clothes clothing denim dressed pants shopping trousers weekend objects'],
      ['🧣', 'scarf bundle cold neck up objects emoji emoticon symbol icon'],
      ['🧤', 'gloves hand objects emoji emoticon symbol icon character unicode copy'],
      ['🧥', 'coat brr bundle cold jacket up objects emoji emoticon symbol'],
      ['🧦', 'socks stocking objects emoji emoticon symbol icon character unicode copy'],
      ['👗', 'dress clothes clothing dressed fancy shopping objects emoji emoticon symbol'],
      ['👘', 'kimono clothing comfortable objects emoji emoticon symbol icon character unicode'],
      ['🥻', 'sari clothing dress objects emoji emoticon symbol icon character unicode'],
      ['🩱', 'one piece swimsuit bathing suit objects emoji emoticon symbol icon'],
      ['🩲', 'briefs bathing one piece suit swimsuit underwear objects emoji emoticon'],
      ['🩳', 'shorts bathing pants suit swimsuit underwear objects emoji emoticon symbol'],
      ['👙', 'bikini bathing beach clothing pool suit swim objects emoji emoticon'],
      ['👚', 'womans clothes blouse clothing collar dress dressed lady shirt shopping woman objects'],
      ['🪭', 'folding hand fan clack clap cool cooling dance flirt flutter hot shy'],
      ['👛', 'purse clothes clothing coin dress fancy handbag shopping objects emoji'],
      ['👜', 'handbag bag clothes clothing dress lady purse shopping objects emoji'],
      ['👝', 'clutch bag clothes clothing dress handbag pouch purse objects emoji'],
      ['🛍️', 'shopping bags bag hotel objects emoji emoticon symbol icon character'],
      ['🎒', 'backpack backpacking bag bookbag education rucksack satchel school objects emoji'],
      ['🩴', 'thong sandal beach flip flop sandals shoe thongs zōri objects'],
      ['👞', 'mans shoe brown clothes clothing feet foot kick man shoes shopping objects'],
      ['👟', 'running shoe athletic clothes clothing fast kick shoes shopping sneaker tennis objects'],
      ['🥾', 'hiking boot backpacking brown camping outdoors shoe objects emoji emoticon'],
      ['🥿', 'flat shoe ballet comfy flats slip slipper womans objects emoji'],
      ['👠', 'high heeled shoe clothes clothing dress fashion heel heels shoes shopping stiletto'],
      ['👡', 'womans sandal clothing shoe woman objects emoji emoticon symbol icon'],
      ['🩰', 'ballet shoes dance objects emoji emoticon symbol icon character unicode'],
      ['👢', 'womans boot clothes clothing dress shoe shoes shopping woman objects'],
      ['🪮', 'hair pick afro comb groom objects emoji emoticon symbol icon'],
      ['👑', 'crown clothing family king medieval queen royal royalty win objects'],
      ['👒', 'womans hat clothes clothing garden hats party woman objects emoji'],
      ['🎩', 'top hat clothes clothing fancy formal magic tophat objects emoji'],
      ['🎓', 'graduation cap celebration clothing education hat scholar mortar board objects'],
      ['🧢', 'billed cap baseball bent dad hat objects emoji emoticon symbol'],
      ['🪖', 'military helmet army soldier war warrior objects emoji emoticon symbol'],
      ['⛑️', 'rescue workers helmet aid cross face hat worker white objects'],
      ['📿', 'prayer beads clothing necklace religion objects emoji emoticon symbol icon'],
      ['💄', 'lipstick cosmetics date makeup objects emoji emoticon symbol icon character'],
      ['💍', 'ring diamond engaged engagement married romance shiny sparkling wedding objects'],
      ['💎', 'gem stone diamond engagement jewel money romance wedding objects emoji'],
      ['🔇', 'muted speaker mute quiet silent sound no objects emoji emoticon'],
      ['🔈', 'speaker low volume soft sound quiet objects emoji emoticon symbol'],
      ['🔉', 'speaker medium volume sound volumne objects emoji emoticon symbol icon'],
      ['🔊', 'speaker high volume loud music sound objects emoji emoticon symbol'],
      ['📢', 'loudspeaker address communication loud public sound objects emoji emoticon symbol'],
      ['📣', 'megaphone cheering sound mega objects emoji emoticon symbol icon character'],
      ['📯', 'postal horn post objects emoji emoticon symbol icon character unicode'],
      ['🔔', 'bell break church sound objects emoji emoticon symbol icon character'],
      ['🔕', 'bell slash forbidden mute no not prohibited quiet silent sound objects'],
      ['🎼', 'musical score music note objects emoji emoticon symbol icon character'],
      ['🎵', 'musical note music sound objects emoji emoticon symbol icon character'],
      ['🎶', 'musical notes music note sound objects emoji emoticon symbol icon'],
      ['🎙️', 'studio microphone mic music microphone2 objects emoji emoticon symbol icon'],
      ['🎚️', 'level slider music objects emoji emoticon symbol icon character unicode'],
      ['🎛️', 'control knobs music objects emoji emoticon symbol icon character unicode'],
      ['🎤', 'microphone karaoke mic music sing sound objects emoji emoticon symbol'],
      ['🎧', 'headphone earbud sound headphones objects emoji emoticon symbol icon character'],
      ['📻', 'radio entertainment tbt video objects emoji emoticon symbol icon character'],
      ['🎷', 'saxophone instrument music sax objects emoji emoticon symbol icon character'],
      ['🎺', 'trumpet instrument music objects emoji emoticon symbol icon character unicode'],
      ['🪊', 'trombone brass instrument jazz music sad slide objects emoji emoticon'],
      ['🪗', 'accordion box concertina instrument music squeeze squeezebox objects emoji emoticon'],
      ['🎸', 'guitar instrument music strat objects emoji emoticon symbol icon character'],
      ['🎹', 'musical keyboard instrument music piano objects emoji emoticon symbol icon'],
      ['🎻', 'violin instrument music objects emoji emoticon symbol icon character unicode'],
      ['🪕', 'banjo music stringed objects emoji emoticon symbol icon character unicode'],
      ['🥁', 'drum drumsticks music objects emoji emoticon symbol icon character unicode'],
      ['🪘', 'long drum beat conga instrument rhythm objects emoji emoticon symbol'],
      ['🪇', 'maracas cha dance instrument music party percussion rattle shake shaker objects'],
      ['🪈', 'flute band fife flautist instrument marching music orchestra piccolo pipe recorder woodwind'],
      ['🪉', 'harp cupid instrument love music orchestra objects emoji emoticon symbol'],
      ['📱', 'mobile phone cell communication telephone android iphone objects emoji emoticon'],
      ['📲', 'mobile phone arrow build call cell communication receive telephone calling objects'],
      ['☎️', 'telephone phone objects emoji emoticon symbol icon character unicode copy'],
      ['📞', 'telephone receiver communication phone voip objects emoji emoticon symbol icon'],
      ['📟', 'pager communication objects emoji emoticon symbol icon character unicode copy'],
      ['📠', 'fax machine communication objects emoji emoticon symbol icon character unicode'],
      ['🔋', 'battery objects emoji emoticon symbol icon character unicode copy paste'],
      ['🪫', 'low battery drained electronic energy power objects emoji emoticon symbol'],
      ['🔌', 'electric plug electricity objects emoji emoticon symbol icon character unicode'],
      ['💻', 'laptop computer office pc personal objects emoji emoticon symbol icon'],
      ['🖥️', 'desktop computer monitor objects emoji emoticon symbol icon character unicode'],
      ['🖨️', 'printer computer objects emoji emoticon symbol icon character unicode copy'],
      ['⌨️', 'keyboard computer objects emoji emoticon symbol icon character unicode copy'],
      ['🖱️', 'computer mouse three button objects emoji emoticon symbol icon character'],
      ['🖲️', 'trackball computer objects emoji emoticon symbol icon character unicode copy'],
      ['💽', 'computer disk minidisk optical minidisc objects emoji emoticon symbol icon'],
      ['💾', 'floppy disk computer objects emoji emoticon symbol icon character unicode'],
      ['💿', 'optical disk cd blu ray computer dvd objects emoji emoticon'],
      ['📀', 'dvd blu ray cd computer disk optical objects emoji emoticon'],
      ['🧮', 'abacus calculation calculator objects emoji emoticon symbol icon character unicode'],
      ['🎥', 'movie camera bollywood cinema film hollywood record objects emoji emoticon'],
      ['🎞️', 'film frames cinema movie objects emoji emoticon symbol icon character'],
      ['📽️', 'film projector cinema movie video objects emoji emoticon symbol icon'],
      ['🎬', 'clapper board action movie objects emoji emoticon symbol icon character'],
      ['📺', 'television tv video objects emoji emoticon symbol icon character unicode'],
      ['📷', 'camera photo selfie snap tbt trip video objects emoji emoticon'],
      ['📸', 'camera flash video objects emoji emoticon symbol icon character unicode'],
      ['📹', 'video camera camcorder tbt objects emoji emoticon symbol icon character'],
      ['📼', 'videocassette old school tape vcr vhs video objects emoji emoticon'],
      ['🔍', 'magnifying glass tilted left lab pointing science search tool mag objects'],
      ['🔎', 'magnifying glass tilted right contact lab pointing science search tool mag objects'],
      ['🕯️', 'candle light objects emoji emoticon symbol icon character unicode copy'],
      ['💡', 'light bulb comic electric idea objects emoji emoticon symbol icon'],
      ['🔦', 'flashlight electric light tool torch objects emoji emoticon symbol icon'],
      ['🏮', 'red paper lantern bar light restaurant izakaya objects emoji emoticon'],
      ['🪔', 'diya lamp light oil objects emoji emoticon symbol icon character'],
      ['📔', 'notebook decorative cover book decorated education school writing objects emoji'],
      ['📕', 'closed book education objects emoji emoticon symbol icon character unicode'],
      ['📖', 'open book education fantasy knowledge library novels reading objects emoji'],
      ['📗', 'green book education fantasy library reading objects emoji emoticon symbol'],
      ['📘', 'blue book education fantasy library reading objects emoji emoticon symbol'],
      ['📙', 'orange book education fantasy library reading objects emoji emoticon symbol'],
      ['📚', 'books book education fantasy knowledge library novels reading school study objects'],
      ['📓', 'notebook objects emoji emoticon symbol icon character unicode copy paste'],
      ['📒', 'ledger notebook objects emoji emoticon symbol icon character unicode copy'],
      ['📃', 'page curl document paper objects emoji emoticon symbol icon character'],
      ['📜', 'scroll paper objects emoji emoticon symbol icon character unicode copy'],
      ['📄', 'page facing up document paper objects emoji emoticon symbol icon'],
      ['📰', 'newspaper communication news paper objects emoji emoticon symbol icon character'],
      ['🗞️', 'rolled up newspaper news paper newspaper2 objects emoji emoticon symbol'],
      ['📑', 'bookmark tabs mark marker objects emoji emoticon symbol icon character'],
      ['🔖', 'bookmark mark objects emoji emoticon symbol icon character unicode copy'],
      ['🏷️', 'label tag objects emoji emoticon symbol icon character unicode copy'],
      ['🪙', 'coin dollar euro gold metal money rich silver treasure objects'],
      ['💰', 'money bag bank bet billion cash cost dollar gold million moneybag paid'],
      ['🪎', 'treasure chest gem gold jewels loot money prize silver valuables wealth objects'],
      ['💴', 'yen banknote bank bill currency money note objects emoji emoticon'],
      ['💵', 'dollar banknote bank bill currency money note objects emoji emoticon'],
      ['💶', 'euro banknote 100 bank bill currency money note rich objects'],
      ['💷', 'pound banknote bank bill billion cash currency money note pounds objects'],
      ['💸', 'money wings bank banknote bill billion cash dollar fly million note pay'],
      ['💳', 'credit card bank cash charge money pay objects emoji emoticon'],
      ['🧾', 'receipt accounting bookkeeping evidence invoice proof objects emoji emoticon symbol'],
      ['💹', 'chart increasing yen bank currency graph growth market money rise trend upward'],
      ['✉️', 'envelope mail email letter objects emoji emoticon symbol icon character'],
      ['📧', 'mail email letter objects emoji emoticon symbol icon character unicode'],
      ['📨', 'incoming envelope delivering mail email letter receive sent objects emoji'],
      ['📩', 'envelope arrow communication down mail email letter outgoing send sent objects'],
      ['📤', 'outbox tray box email letter mail sent objects emoji emoticon'],
      ['📥', 'inbox tray box email letter mail receive zero objects emoji'],
      ['📦', 'package box communication delivery parcel shipping objects emoji emoticon symbol'],
      ['📫', 'closed mailbox raised flag communication mail postbox objects emoji emoticon'],
      ['📪', 'closed mailbox lowered flag mail postbox objects emoji emoticon symbol'],
      ['📬', 'open mailbox raised flag mail postbox objects emoji emoticon symbol'],
      ['📭', 'open mailbox lowered flag mail postbox no objects emoji emoticon'],
      ['📮', 'postbox mail mailbox objects emoji emoticon symbol icon character unicode'],
      ['🗳️', 'ballot box objects emoji emoticon symbol icon character unicode copy'],
      ['✏️', 'pencil pencil2 objects emoji emoticon symbol icon character unicode copy'],
      ['✒️', 'black nib pen objects emoji emoticon symbol icon character unicode'],
      ['🖋️', 'fountain pen lower left objects emoji emoticon symbol icon character'],
      ['🖊️', 'pen ballpoint lower left objects emoji emoticon symbol icon character'],
      ['🖌️', 'paintbrush painting lower left objects emoji emoticon symbol icon character'],
      ['🖍️', 'crayon lower left objects emoji emoticon symbol icon character unicode'],
      ['📝', 'memo communication media notes pencil objects emoji emoticon symbol icon'],
      ['🪌', 'eraser correction delete drawing erase error mistake remove rub undo writing objects'],
      ['💼', 'briefcase office objects emoji emoticon symbol icon character unicode copy'],
      ['📁', 'file folder objects emoji emoticon symbol icon character unicode copy'],
      ['📂', 'open file folder objects emoji emoticon symbol icon character unicode'],
      ['🗂️', 'card index dividers objects emoji emoticon symbol icon character unicode'],
      ['📅', 'calendar date objects emoji emoticon symbol icon character unicode copy'],
      ['📆', 'tear off calendar objects emoji emoticon symbol icon character unicode'],
      ['🗒️', 'spiral notepad note pad objects emoji emoticon symbol icon character'],
      ['🗓️', 'spiral calendar pad objects emoji emoticon symbol icon character unicode'],
      ['📇', 'card index old rolodex school objects emoji emoticon symbol icon'],
      ['📈', 'chart increasing data graph growth right trend up upward upwards objects'],
      ['📉', 'chart decreasing data down downward graph negative trend downwards objects'],
      ['📊', 'bar chart data graph objects emoji emoticon symbol icon character'],
      ['📋', 'clipboard do list notes objects emoji emoticon symbol icon character'],
      ['📌', 'pushpin collage pin objects emoji emoticon symbol icon character unicode'],
      ['📍', 'round pushpin location map pin objects emoji emoticon symbol icon'],
      ['📎', 'paperclip objects emoji emoticon symbol icon character unicode copy paste'],
      ['🖇️', 'linked paperclips link paperclip objects emoji emoticon symbol icon character'],
      ['📏', 'straight ruler angle edge math straightedge objects emoji emoticon symbol'],
      ['📐', 'triangular ruler angle math rule set slide triangle objects emoji'],
      ['✂️', 'scissors cut cutting paper tool objects emoji emoticon symbol icon'],
      ['🗃️', 'card file box objects emoji emoticon symbol icon character unicode'],
      ['🗄️', 'file cabinet filing paper objects emoji emoticon symbol icon character'],
      ['🗑️', 'wastebasket can garbage trash waste trashcan objects emoji emoticon symbol'],
      ['🔒', 'locked closed lock private objects emoji emoticon symbol icon character'],
      ['🔓', 'unlocked cracked lock open unlock objects emoji emoticon symbol icon'],
      ['🔏', 'locked pen ink lock nib privacy objects emoji emoticon symbol'],
      ['🔐', 'locked key bike closed lock secure objects emoji emoticon symbol'],
      ['🔑', 'key keys lock major password unlock objects emoji emoticon symbol'],
      ['🗝️', 'old key clue lock key2 objects emoji emoticon symbol icon'],
      ['🪍', 'net handle catch collect mesh trap objects emoji emoticon symbol'],
      ['🔨', 'hammer home improvement repairs tool objects emoji emoticon symbol icon'],
      ['🪓', 'axe ax chop hatchet split wood objects emoji emoticon symbol'],
      ['⛏️', 'pick hammer mining tool objects emoji emoticon symbol icon character'],
      ['⚒️', 'hammer pick tool objects emoji emoticon symbol icon character unicode'],
      ['🛠️', 'hammer wrench spanner tool tools objects emoji emoticon symbol icon'],
      ['🗡️', 'dagger knife weapon objects emoji emoticon symbol icon character unicode'],
      ['⚔️', 'crossed swords weapon objects emoji emoticon symbol icon character unicode'],
      ['💣', 'bomb boom comic dangerous explosion hot objects emoji emoticon symbol'],
      ['🪃', 'boomerang rebound repercussion weapon objects emoji emoticon symbol icon character'],
      ['🏹', 'bow arrow sagittarius archer archery tool weapon zodiac objects emoji'],
      ['🛡️', 'shield weapon objects emoji emoticon symbol icon character unicode copy'],
      ['🪚', 'carpentry saw carpenter cut lumber tool trim objects emoji emoticon'],
      ['🔧', 'wrench home improvement spanner tool objects emoji emoticon symbol icon'],
      ['🪛', 'screwdriver flathead handy screw tool objects emoji emoticon symbol icon'],
      ['🔩', 'nut bolt home improvement tool objects emoji emoticon symbol icon'],
      ['⚙️', 'gear cog cogwheel tool objects emoji emoticon symbol icon character'],
      ['🗜️', 'clamp compress tool vice compression objects emoji emoticon symbol icon'],
      ['⚖️', 'balance scale libra justice scales tool weight zodiac objects emoji'],
      ['🦯', 'white cane accessibility blind probing objects emoji emoticon symbol icon'],
      ['🔗', 'link links objects emoji emoticon symbol icon character unicode copy'],
      ['⛓️‍💥', 'broken chain break breaking cuffs freedom objects emoji emoticon symbol'],
      ['⛓️', 'chains chain objects emoji emoticon symbol icon character unicode copy'],
      ['🪝', 'hook catch crook curve ensnare point selling objects emoji emoticon'],
      ['🧰', 'toolbox box chest mechanic red tool objects emoji emoticon symbol'],
      ['🧲', 'magnet attraction horseshoe magnetic negative positive shape objects emoji emoticon'],
      ['🪜', 'ladder climb rung step objects emoji emoticon symbol icon character'],
      ['🪏', 'shovel bury dig garden hole plant scoop snow spade objects'],
      ['⚗️', 'alembic chemistry tool objects emoji emoticon symbol icon character unicode'],
      ['🧪', 'test tube chemist chemistry experiment lab science objects emoji emoticon'],
      ['🧫', 'petri dish bacteria biologist biology culture lab objects emoji emoticon'],
      ['🧬', 'dna biologist evolution gene genetics life double helix objects emoji'],
      ['🔬', 'microscope experiment lab science tool objects emoji emoticon symbol icon'],
      ['🔭', 'telescope contact extraterrestrial science tool objects emoji emoticon symbol icon'],
      ['📡', 'satellite antenna aliens contact dish science objects emoji emoticon symbol'],
      ['💉', 'syringe doctor flu medicine needle shot sick tool vaccination objects'],
      ['🩸', 'drop blood bleed donation injury medicine menstruation objects emoji emoticon'],
      ['💊', 'pill doctor drugs medicated medicine pills sick vitamin objects emoji'],
      ['🩹', 'adhesive bandage bandaid objects emoji emoticon symbol icon character unicode'],
      ['🩼', 'crutch aid cane disability help hurt injured mobility stick objects'],
      ['🩺', 'stethoscope doctor heart medicine objects emoji emoticon symbol icon character'],
      ['🩻', 'ray bones doctor medical skeleton skull xray objects emoji emoticon'],
      ['🚪', 'door back closet front objects emoji emoticon symbol icon character'],
      ['🛗', 'elevator accessibility hoist lift objects emoji emoticon symbol icon character'],
      ['🪞', 'mirror makeup reflection reflector speculum objects emoji emoticon symbol icon'],
      ['🪟', 'window air frame fresh opening transparent view objects emoji emoticon'],
      ['🛏️', 'bed hotel sleep objects emoji emoticon symbol icon character unicode'],
      ['🛋️', 'couch lamp hotel objects emoji emoticon symbol icon character unicode'],
      ['🪑', 'chair seat sit objects emoji emoticon symbol icon character unicode'],
      ['🚽', 'toilet bathroom objects emoji emoticon symbol icon character unicode copy'],
      ['🪠', 'plunger cup force plumber poop suction toilet objects emoji emoticon'],
      ['🚿', 'shower water objects emoji emoticon symbol icon character unicode copy'],
      ['🛁', 'bathtub bath objects emoji emoticon symbol icon character unicode copy'],
      ['🪤', 'mouse trap bait cheese lure mousetrap snare objects emoji emoticon'],
      ['🪒', 'razor sharp shave objects emoji emoticon symbol icon character unicode'],
      ['🧴', 'lotion bottle moisturizer shampoo sunscreen squeeze objects emoji emoticon symbol'],
      ['🧷', 'safety pin diaper punk rock objects emoji emoticon symbol icon'],
      ['🧹', 'broom cleaning sweeping witch objects emoji emoticon symbol icon character'],
      ['🧺', 'basket farming laundry picnic objects emoji emoticon symbol icon character'],
      ['🧻', 'roll paper toilet towels objects emoji emoticon symbol icon character'],
      ['🪣', 'bucket cask pail vat objects emoji emoticon symbol icon character'],
      ['🧼', 'soap bar bathing clean cleaning lather soapdish objects emoji emoticon'],
      ['🫧', 'bubbles bubble burp clean floating pearl soap underwater objects emoji'],
      ['🪥', 'toothbrush bathroom brush clean dental hygiene teeth toiletry objects emoji'],
      ['🧽', 'sponge absorbing cleaning porous soak objects emoji emoticon symbol icon'],
      ['🧯', 'fire extinguisher extinguish quench objects emoji emoticon symbol icon character'],
      ['🛒', 'shopping cart trolley objects emoji emoticon symbol icon character unicode'],
      ['🚬', 'cigarette smoking objects emoji emoticon symbol icon character unicode copy'],
      ['⚰️', 'coffin dead death vampire objects emoji emoticon symbol icon character'],
      ['🪦', 'headstone cemetery dead grave graveyard memorial rip tomb tombstone objects'],
      ['⚱️', 'funeral urn ashes death objects emoji emoticon symbol icon character'],
      ['🧿', 'nazar amulet bead blue charm evil eye talisman objects emoji'],
      ['🪬', 'hamsa fatima mary miriam amulet fortune guide hand palm protect protection objects'],
      ['🗿', 'moai face moyai statue stoneface travel objects emoji emoticon symbol'],
      ['🪧', 'placard card demonstration notice picket plaque protest sign objects emoji'],
      ['🪪', 'identification card id credentials document license security objects emoji emoticon']
    ]},
    { id: 'symbols', icon: '❤️', items: [
      ['🏧', 'atm sign automated bank cash money teller symbols emoji emoticon'],
      ['🚮', 'litter bin sign litterbin put its place symbols emoji emoticon'],
      ['🚰', 'potable water drinking symbols emoji emoticon symbol icon character unicode'],
      ['♿', 'wheelchair symbol access handicap handicapped symbols emoji emoticon icon character'],
      ['🚹', 'mens room wc bathroom lavatory man restroom toilet symbols emoji'],
      ['🚺', 'womens room wc bathroom lavatory restroom toilet woman symbols emoji'],
      ['🚻', 'restroom wc bathroom lavatory toilet symbols emoji emoticon symbol icon'],
      ['🚼', 'baby symbol changing symbols emoji emoticon icon character unicode copy'],
      ['🚾', 'water closet wc bathroom lavatory restroom toilet symbols emoji emoticon'],
      ['🛂', 'passport control symbols emoji emoticon symbol icon character unicode copy'],
      ['🛃', 'customs packing symbols emoji emoticon symbol icon character unicode copy'],
      ['🛄', 'baggage claim arrived bags case checked journey packing plane ready travel trip'],
      ['🛅', 'left luggage baggage case locker symbols emoji emoticon symbol icon'],
      ['⚠️', 'warning caution symbols emoji emoticon symbol icon character unicode copy'],
      ['🚸', 'children crossing child pedestrian traffic symbols emoji emoticon symbol icon'],
      ['⛔', 'no entry do fail forbidden not pass prohibited traffic symbols'],
      ['🚫', 'prohibited entry forbidden no not smoke sign symbols emoji emoticon'],
      ['🚳', 'no bicycles bicycle bike forbidden not prohibited symbols emoji emoticon'],
      ['🚭', 'no smoking forbidden not prohibited smoke symbols emoji emoticon symbol'],
      ['🚯', 'no littering forbidden litter not prohibited do symbols emoji emoticon'],
      ['🚱', 'non potable water dry drinking prohibited symbols emoji emoticon symbol'],
      ['🚷', 'no pedestrians forbidden not pedestrian prohibited symbols emoji emoticon symbol'],
      ['📵', 'no mobile phones cell forbidden not phone prohibited telephone symbols'],
      ['🔞', 'no one under eighteen 18 age forbidden not prohibited restriction underage symbols'],
      ['☢️', 'radioactive sign symbols emoji emoticon symbol icon character unicode copy'],
      ['☣️', 'biohazard sign symbols emoji emoticon symbol icon character unicode copy'],
      ['⬆️', 'up arrow cardinal direction north symbols emoji emoticon symbol icon'],
      ['↗️', 'up right arrow direction intercardinal northeast upper symbols emoji emoticon'],
      ['➡️', 'right arrow cardinal direction east symbols emoji emoticon symbol icon'],
      ['↘️', 'down right arrow direction intercardinal southeast lower symbols emoji emoticon'],
      ['⬇️', 'down arrow cardinal direction south symbols emoji emoticon symbol icon'],
      ['↙️', 'down left arrow direction intercardinal southwest lower symbols emoji emoticon'],
      ['⬅️', 'left arrow cardinal direction west symbols emoji emoticon symbol icon'],
      ['↖️', 'up left arrow direction intercardinal northwest upper symbols emoji emoticon'],
      ['↕️', 'up down arrow symbols emoji emoticon symbol icon character unicode'],
      ['↔️', 'left right arrow symbols emoji emoticon symbol icon character unicode'],
      ['↩️', 'right arrow curving left hook leftwards symbols emoji emoticon symbol'],
      ['↪️', 'left arrow curving right hook rightwards symbols emoji emoticon symbol'],
      ['⤴️', 'right arrow curving up heading symbols emoji emoticon symbol icon'],
      ['⤵️', 'right arrow curving down heading symbols emoji emoticon symbol icon'],
      ['🔃', 'clockwise vertical arrows arrow refresh reload symbols emoji emoticon symbol'],
      ['🔄', 'counterclockwise arrows button again anticlockwise arrow deja refresh rewindershins vu symbols'],
      ['🔙', 'back arrow symbols emoji emoticon symbol icon character unicode copy'],
      ['🔚', 'end arrow symbols emoji emoticon symbol icon character unicode copy'],
      ['🔛', 'arrow mark symbols emoji emoticon symbol icon character unicode copy'],
      ['🔜', 'soon arrow brb omw symbols emoji emoticon symbol icon character'],
      ['🔝', 'top arrow homie up symbols emoji emoticon symbol icon character'],
      ['🛐', 'place worship pray religion symbol symbols emoji emoticon icon character'],
      ['⚛️', 'atom symbol atheist symbols emoji emoticon icon character unicode copy'],
      ['🕉️', 'om hindu religion symbol symbols emoji emoticon icon character unicode'],
      ['✡️', 'star david jew jewish judaism religion symbols emoji emoticon symbol'],
      ['☸️', 'wheel dharma buddhist religion symbols emoji emoticon symbol icon character'],
      ['☯️', 'yin yang difficult lives religion tao taoist total yinyang symbols'],
      ['✝️', 'latin cross christian christ religion symbols emoji emoticon symbol icon'],
      ['☦️', 'orthodox cross christian religion symbols emoji emoticon symbol icon character'],
      ['☪️', 'star crescent muslim islam ramadan religion symbols emoji emoticon symbol'],
      ['☮️', 'peace symbol healing peaceful symbols emoji emoticon icon character unicode'],
      ['🕎', 'menorah candelabrum candlestick hanukkah jewish judaism religion symbols emoji emoticon'],
      ['🔯', 'dotted six pointed star fortune jewish judaism symbols emoji emoticon'],
      ['🪯', 'khanda deg fateh khalsa sikh sikhism tegh religion symbols emoji'],
      ['♈', 'aries horoscope ram zodiac symbols emoji emoticon symbol icon character'],
      ['♉', 'taurus bull horoscope ox zodiac symbols emoji emoticon symbol icon'],
      ['♊', 'gemini horoscope twins zodiac symbols emoji emoticon symbol icon character'],
      ['♋', 'cancer crab horoscope zodiac symbols emoji emoticon symbol icon character'],
      ['♌', 'leo horoscope lion zodiac symbols emoji emoticon symbol icon character'],
      ['♍', 'virgo horoscope zodiac symbols emoji emoticon symbol icon character unicode'],
      ['♎', 'libra balance horoscope justice scales zodiac symbols emoji emoticon symbol'],
      ['♏', 'scorpio scorpius horoscope scorpion zodiac symbols emoji emoticon symbol icon'],
      ['♐', 'sagittarius archer horoscope zodiac symbols emoji emoticon symbol icon character'],
      ['♑', 'capricorn goat horoscope zodiac symbols emoji emoticon symbol icon character'],
      ['♒', 'aquarius bearer horoscope water zodiac symbols emoji emoticon symbol icon'],
      ['♓', 'pisces fish horoscope zodiac symbols emoji emoticon symbol icon character'],
      ['⛎', 'ophiuchus bearer serpent snake zodiac symbols emoji emoticon symbol icon'],
      ['🔀', 'shuffle tracks button arrow crossed twisted rightwards arrows symbols emoji'],
      ['🔁', 'repeat button arrow clockwise symbols emoji emoticon symbol icon character'],
      ['🔂', 'repeat single button arrow clockwise once one symbols emoji emoticon'],
      ['▶️', 'play button arrow right triangle forward symbols emoji emoticon symbol'],
      ['⏩', 'fast forward button arrow double symbols emoji emoticon symbol icon'],
      ['⏭️', 'next track button arrow scene triangle symbols emoji emoticon symbol'],
      ['⏯️', 'play pause button arrow right triangle symbols emoji emoticon symbol'],
      ['◀️', 'reverse button arrow left triangle backward symbols emoji emoticon symbol'],
      ['⏪', 'fast reverse button arrow double rewind symbols emoji emoticon symbol'],
      ['⏮️', 'last track button arrow previous scene triangle symbols emoji emoticon'],
      ['🔼', 'upwards button arrow red up small symbols emoji emoticon symbol'],
      ['⏫', 'fast up button arrow double symbols emoji emoticon symbol icon'],
      ['🔽', 'downwards button arrow down red small symbols emoji emoticon symbol'],
      ['⏬', 'fast down button arrow double symbols emoji emoticon symbol icon'],
      ['⏸️', 'pause button bar double vertical symbols emoji emoticon symbol icon'],
      ['⏹️', 'stop button square symbols emoji emoticon symbol icon character unicode'],
      ['⏺️', 'record button circle symbols emoji emoticon symbol icon character unicode'],
      ['⏏️', 'eject button symbol symbols emoji emoticon icon character unicode copy'],
      ['🎦', 'cinema camera film movie symbols emoji emoticon symbol icon character'],
      ['🔅', 'dim button brightness low symbols emoji emoticon symbol icon character'],
      ['🔆', 'bright button brightness light high symbols emoji emoticon symbol icon'],
      ['📶', 'antenna bars bar cell communication mobile phone signal telephone strength symbols'],
      ['🛜', 'wireless broadband computer connectivity hotspot internet network router smartphone wi fi wifi'],
      ['📳', 'vibration mode cell communication mobile phone telephone symbols emoji emoticon'],
      ['📴', 'mobile phone off cell telephone symbols emoji emoticon symbol icon'],
      ['♀️', 'female sign woman symbols emoji emoticon symbol icon character unicode'],
      ['♂️', 'male sign man symbols emoji emoticon symbol icon character unicode'],
      ['⚧️', 'transgender symbol symbols emoji emoticon icon character unicode copy paste'],
      ['✖️', 'multiply cancel multiplication sign heavy symbols emoji emoticon symbol icon'],
      ['➕', 'plus heavy sign symbols emoji emoticon symbol icon character unicode'],
      ['➖', 'minus heavy math sign symbols emoji emoticon symbol icon character'],
      ['➗', 'divide division heavy math sign symbols emoji emoticon symbol icon'],
      ['🟰', 'heavy equals sign answer equal equality math symbols emoji emoticon'],
      ['♾️', 'infinity forever unbounded universal symbols emoji emoticon symbol icon character'],
      ['‼️', 'double exclamation mark bangbang punctuation symbols emoji emoticon symbol icon'],
      ['⁉️', 'exclamation question mark interrobang punctuation symbols emoji emoticon symbol icon'],
      ['❓', 'red question mark punctuation symbols emoji emoticon symbol icon character'],
      ['❔', 'white question mark outlined punctuation grey symbols emoji emoticon symbol'],
      ['❕', 'white exclamation mark bang outlined punctuation grey symbols emoji emoticon'],
      ['❗', 'red exclamation mark bang punctuation symbols emoji emoticon symbol icon'],
      ['〰️', 'wavy dash punctuation symbols emoji emoticon symbol icon character unicode'],
      ['💱', 'currency exchange bank money symbols emoji emoticon symbol icon character'],
      ['💲', 'heavy dollar sign billion cash charge currency million money pay symbols'],
      ['⚕️', 'medical symbol aesculapius medicine staff symbols emoji emoticon icon character'],
      ['♻️', 'recycling symbol recycle symbols emoji emoticon icon character unicode copy'],
      ['⚜️', 'fleur de lis knights symbols emoji emoticon symbol icon character'],
      ['🔱', 'trident emblem anchor poseidon ship tool symbols emoji emoticon symbol'],
      ['📛', 'name badge symbols emoji emoticon symbol icon character unicode copy'],
      ['🔰', 'japanese symbol beginner chevron green leaf tool yellow symbols emoji'],
      ['⭕', 'hollow red circle heavy large symbols emoji emoticon symbol icon'],
      ['✅', 'check mark button checked checkmark complete completed done fixed tick white symbols'],
      ['☑️', 'check box ballot checked done off tick symbols emoji emoticon'],
      ['✔️', 'check mark checked checkmark done heavy tick symbols emoji emoticon'],
      ['❌', 'cross mark cancel multiplication multiply symbols emoji emoticon symbol icon'],
      ['❎', 'cross mark button multiplication multiply square negative squared symbols emoji'],
      ['➰', 'curly loop curl symbols emoji emoticon symbol icon character unicode'],
      ['➿', 'double curly loop curl symbols emoji emoticon symbol icon character'],
      ['〽️', 'part alternation mark symbols emoji emoticon symbol icon character unicode'],
      ['✳️', 'eight spoked asterisk symbols emoji emoticon symbol icon character unicode'],
      ['✴️', 'eight pointed star black symbols emoji emoticon symbol icon character'],
      ['❇️', 'sparkle symbols emoji emoticon symbol icon character unicode copy paste'],
      ['©️', 'copyright symbols emoji emoticon symbol icon character unicode copy paste'],
      ['®️', 'registered symbols emoji emoticon symbol icon character unicode copy paste'],
      ['™️', 'trade mark tm trademark symbols emoji emoticon symbol icon character'],
      ['🫟', 'splatter drip holi ink liquid mess paint spill stain symbols'],
      ['#️⃣', 'keycap hash number sign symbols emoji emoticon symbol icon character'],
      ['*️⃣', 'keycap asterisk symbols emoji emoticon symbol icon character unicode copy'],
      ['0️⃣', 'keycap zero symbols emoji emoticon symbol icon character unicode copy'],
      ['1️⃣', 'keycap one symbols emoji emoticon symbol icon character unicode copy'],
      ['2️⃣', 'keycap two symbols emoji emoticon symbol icon character unicode copy'],
      ['3️⃣', 'keycap three symbols emoji emoticon symbol icon character unicode copy'],
      ['4️⃣', 'keycap four symbols emoji emoticon symbol icon character unicode copy'],
      ['5️⃣', 'keycap five symbols emoji emoticon symbol icon character unicode copy'],
      ['6️⃣', 'keycap six symbols emoji emoticon symbol icon character unicode copy'],
      ['7️⃣', 'keycap seven symbols emoji emoticon symbol icon character unicode copy'],
      ['8️⃣', 'keycap eight symbols emoji emoticon symbol icon character unicode copy'],
      ['9️⃣', 'keycap nine symbols emoji emoticon symbol icon character unicode copy'],
      ['🔟', 'keycap 10 ten symbols emoji emoticon symbol icon character unicode'],
      ['🔠', 'input latin uppercase abcd letters capital symbols emoji emoticon symbol'],
      ['🔡', 'input latin lowercase abcd letters symbols emoji emoticon symbol icon'],
      ['🔢', 'input numbers 1234 symbols emoji emoticon symbol icon character unicode'],
      ['🔣', 'input symbols emoji emoticon symbol icon character unicode copy paste'],
      ['🔤', 'input latin letters abc alphabet symbols emoji emoticon symbol icon'],
      ['🅰️', 'button blood type symbols emoji emoticon symbol icon character unicode'],
      ['🆎', 'ab button blood type symbols emoji emoticon symbol icon character'],
      ['🅱️', 'button blood type symbols emoji emoticon symbol icon character unicode'],
      ['🆑', 'cl button symbols emoji emoticon symbol icon character unicode copy'],
      ['🆒', 'cool button symbols emoji emoticon symbol icon character unicode copy'],
      ['🆓', 'free button symbols emoji emoticon symbol icon character unicode copy'],
      ['ℹ️', 'information info source symbols emoji emoticon symbol icon character unicode'],
      ['🆔', 'id button identity symbols emoji emoticon symbol icon character unicode'],
      ['Ⓜ️', 'circled circle symbols emoji emoticon symbol icon character unicode copy'],
      ['🆕', 'new button symbols emoji emoticon symbol icon character unicode copy'],
      ['🆖', 'ng button symbols emoji emoticon symbol icon character unicode copy'],
      ['🅾️', 'button blood type o2 symbols emoji emoticon symbol icon character'],
      ['🆗', 'ok button okay symbols emoji emoticon symbol icon character unicode'],
      ['🅿️', 'button parking symbols emoji emoticon symbol icon character unicode copy'],
      ['🆘', 'sos button help symbols emoji emoticon symbol icon character unicode'],
      ['🆙', 'up button mark up2 symbols emoji emoticon symbol icon character'],
      ['🆚', 'vs button versus symbols emoji emoticon symbol icon character unicode'],
      ['🈁', 'japanese here button katakana ja koko symbols emoji emoticon symbol'],
      ['🈂️', 'japanese service charge button katakana ja sa symbols emoji emoticon'],
      ['🈷️', 'japanese monthly amount button ideograph ja u6708 symbols emoji emoticon'],
      ['🈶', 'japanese not free charge button ideograph ja carge u6709 symbols'],
      ['🈯', 'japanese reserved button ideograph ja u6307 symbols emoji emoticon symbol'],
      ['🉐', 'japanese bargain button ideograph advantage ja symbols emoji emoticon symbol'],
      ['🈹', 'japanese discount button ideograph ja u5272 symbols emoji emoticon symbol'],
      ['🈚', 'japanese free charge button ideograph ja u7121 symbols emoji emoticon'],
      ['🈲', 'japanese prohibited button ideograph ja u7981 symbols emoji emoticon symbol'],
      ['🉑', 'japanese acceptable button ideograph accept ja symbols emoji emoticon symbol'],
      ['🈸', 'japanese application button ideograph ja u7533 symbols emoji emoticon symbol'],
      ['🈴', 'japanese passing grade button ideograph ja u5408 symbols emoji emoticon'],
      ['🈳', 'japanese vacancy button ideograph ja u7a7a symbols emoji emoticon symbol'],
      ['㊗️', 'japanese congratulations button ideograph ja symbols emoji emoticon symbol icon'],
      ['㊙️', 'japanese secret button ideograph ja symbols emoji emoticon symbol icon'],
      ['🈺', 'japanese open business button ideograph ja u55b6 symbols emoji emoticon'],
      ['🈵', 'japanese no vacancy button ideograph ja u6e80 symbols emoji emoticon'],
      ['🔴', 'red circle geometric symbols emoji emoticon symbol icon character unicode'],
      ['🟠', 'orange circle symbols emoji emoticon symbol icon character unicode copy'],
      ['🟡', 'yellow circle symbols emoji emoticon symbol icon character unicode copy'],
      ['🟢', 'green circle symbols emoji emoticon symbol icon character unicode copy'],
      ['🔵', 'blue circle geometric symbols emoji emoticon symbol icon character unicode'],
      ['🟣', 'purple circle symbols emoji emoticon symbol icon character unicode copy'],
      ['🟤', 'brown circle symbols emoji emoticon symbol icon character unicode copy'],
      ['⚫', 'black circle geometric symbols emoji emoticon symbol icon character unicode'],
      ['⚪', 'white circle geometric symbols emoji emoticon symbol icon character unicode'],
      ['🟥', 'red square card penalty symbols emoji emoticon symbol icon character'],
      ['🟧', 'orange square symbols emoji emoticon symbol icon character unicode copy'],
      ['🟨', 'yellow square card penalty symbols emoji emoticon symbol icon character'],
      ['🟩', 'green square symbols emoji emoticon symbol icon character unicode copy'],
      ['🟦', 'blue square symbols emoji emoticon symbol icon character unicode copy'],
      ['🟪', 'purple square symbols emoji emoticon symbol icon character unicode copy'],
      ['🟫', 'brown square symbols emoji emoticon symbol icon character unicode copy'],
      ['⬛', 'black large square geometric symbols emoji emoticon symbol icon character'],
      ['⬜', 'white large square geometric symbols emoji emoticon symbol icon character'],
      ['◼️', 'black medium square geometric symbols emoji emoticon symbol icon character'],
      ['◻️', 'white medium square geometric symbols emoji emoticon symbol icon character'],
      ['◾', 'black medium small square geometric symbols emoji emoticon symbol icon'],
      ['◽', 'white medium small square geometric symbols emoji emoticon symbol icon'],
      ['▪️', 'black small square geometric symbols emoji emoticon symbol icon character'],
      ['▫️', 'white small square geometric symbols emoji emoticon symbol icon character'],
      ['🔶', 'large orange diamond geometric symbols emoji emoticon symbol icon character'],
      ['🔷', 'large blue diamond geometric symbols emoji emoticon symbol icon character'],
      ['🔸', 'small orange diamond geometric symbols emoji emoticon symbol icon character'],
      ['🔹', 'small blue diamond geometric symbols emoji emoticon symbol icon character'],
      ['🔺', 'red triangle pointed up geometric small symbols emoji emoticon symbol'],
      ['🔻', 'red triangle pointed down geometric small symbols emoji emoticon symbol'],
      ['💠', 'diamond dot comic geometric shape inside symbols emoji emoticon symbol'],
      ['🔘', 'radio button geometric symbols emoji emoticon symbol icon character unicode'],
      ['🔳', 'white square button geometric outlined symbols emoji emoticon symbol icon'],
      ['🔲', 'black square button geometric symbols emoji emoticon symbol icon character'],
      ['🏁', 'chequered flag checkered finish flags game race racing sport win symbols'],
      ['🚩', 'triangular flag construction golf post symbols emoji emoticon symbol icon'],
      ['🎌', 'crossed flags japanese celebration cross symbols emoji emoticon symbol icon'],
      ['🏴', 'black flag waving symbols emoji emoticon symbol icon character unicode'],
      ['🏳️', 'white flag waving symbols emoji emoticon symbol icon character unicode'],
      ['🏳️‍🌈', 'rainbow flag bisexual gay genderqueer glbt glbtq lesbian lgbt lgbtq lgbtqia pride'],
      ['🏳️‍⚧️', 'transgender flag blue light pink white symbols emoji emoticon symbol'],
      ['🏴‍☠️', 'pirate flag jolly roger plunder treasure symbols emoji emoticon symbol'],
      ['🇦🇨', 'flag ascension island ac symbols emoji emoticon symbol icon character'],
      ['🇦🇩', 'flag andorra ad symbols emoji emoticon symbol icon character unicode'],
      ['🇦🇪', 'flag united arab emirates ae symbols emoji emoticon symbol icon'],
      ['🇦🇫', 'flag afghanistan af symbols emoji emoticon symbol icon character unicode'],
      ['🇦🇬', 'flag antigua barbuda ag symbols emoji emoticon symbol icon character'],
      ['🇦🇮', 'flag anguilla ai symbols emoji emoticon symbol icon character unicode'],
      ['🇦🇱', 'flag albania al symbols emoji emoticon symbol icon character unicode'],
      ['🇦🇲', 'flag armenia am symbols emoji emoticon symbol icon character unicode'],
      ['🇦🇴', 'flag angola ao symbols emoji emoticon symbol icon character unicode'],
      ['🇦🇶', 'flag antarctica aq symbols emoji emoticon symbol icon character unicode'],
      ['🇦🇷', 'flag argentina ar symbols emoji emoticon symbol icon character unicode'],
      ['🇦🇸', 'flag american samoa symbols emoji emoticon symbol icon character unicode'],
      ['🇦🇹', 'flag austria symbols emoji emoticon symbol icon character unicode copy'],
      ['🇦🇺', 'flag australia au symbols emoji emoticon symbol icon character unicode'],
      ['🇦🇼', 'flag aruba aw symbols emoji emoticon symbol icon character unicode'],
      ['🇦🇽', 'flag åland islands ax aland symbols emoji emoticon symbol icon'],
      ['🇦🇿', 'flag azerbaijan az symbols emoji emoticon symbol icon character unicode'],
      ['🇧🇦', 'flag bosnia herzegovina ba symbols emoji emoticon symbol icon character'],
      ['🇧🇧', 'flag barbados bb symbols emoji emoticon symbol icon character unicode'],
      ['🇧🇩', 'flag bangladesh bd symbols emoji emoticon symbol icon character unicode'],
      ['🇧🇪', 'flag belgium be symbols emoji emoticon symbol icon character unicode'],
      ['🇧🇫', 'flag burkina faso bf symbols emoji emoticon symbol icon character'],
      ['🇧🇬', 'flag bulgaria bg symbols emoji emoticon symbol icon character unicode'],
      ['🇧🇭', 'flag bahrain bh symbols emoji emoticon symbol icon character unicode'],
      ['🇧🇮', 'flag burundi bi symbols emoji emoticon symbol icon character unicode'],
      ['🇧🇯', 'flag benin bj symbols emoji emoticon symbol icon character unicode'],
      ['🇧🇱', 'flag st barthélemy bl barthelemy symbols emoji emoticon symbol icon'],
      ['🇧🇲', 'flag bermuda bm symbols emoji emoticon symbol icon character unicode'],
      ['🇧🇳', 'flag brunei bn symbols emoji emoticon symbol icon character unicode'],
      ['🇧🇴', 'flag bolivia bo symbols emoji emoticon symbol icon character unicode'],
      ['🇧🇶', 'flag caribbean netherlands bq symbols emoji emoticon symbol icon character'],
      ['🇧🇷', 'flag brazil br symbols emoji emoticon symbol icon character unicode'],
      ['🇧🇸', 'flag bahamas bs symbols emoji emoticon symbol icon character unicode'],
      ['🇧🇹', 'flag bhutan bt symbols emoji emoticon symbol icon character unicode'],
      ['🇧🇻', 'flag bouvet island bv symbols emoji emoticon symbol icon character'],
      ['🇧🇼', 'flag botswana bw symbols emoji emoticon symbol icon character unicode'],
      ['🇧🇾', 'flag belarus symbols emoji emoticon symbol icon character unicode copy'],
      ['🇧🇿', 'flag belize bz symbols emoji emoticon symbol icon character unicode'],
      ['🇨🇦', 'flag canada ca symbols emoji emoticon symbol icon character unicode'],
      ['🇨🇨', 'flag cocos keeling islands cc symbols emoji emoticon symbol icon'],
      ['🇨🇩', 'flag congo kinshasa cd symbols emoji emoticon symbol icon character'],
      ['🇨🇫', 'flag central african republic cf symbols emoji emoticon symbol icon'],
      ['🇨🇬', 'flag congo brazzaville cg symbols emoji emoticon symbol icon character'],
      ['🇨🇭', 'flag switzerland ch symbols emoji emoticon symbol icon character unicode'],
      ['🇨🇮', 'flag côte divoire ci cote symbols emoji emoticon symbol icon'],
      ['🇨🇰', 'flag cook islands ck symbols emoji emoticon symbol icon character'],
      ['🇨🇱', 'flag chile cl symbols emoji emoticon symbol icon character unicode'],
      ['🇨🇲', 'flag cameroon cm symbols emoji emoticon symbol icon character unicode'],
      ['🇨🇳', 'flag china cn symbols emoji emoticon symbol icon character unicode'],
      ['🇨🇴', 'flag colombia co symbols emoji emoticon symbol icon character unicode'],
      ['🇨🇵', 'flag clipperton island cp symbols emoji emoticon symbol icon character'],
      ['🇨🇶', 'flag sark cq symbols emoji emoticon symbol icon character unicode'],
      ['🇨🇷', 'flag costa rica cr symbols emoji emoticon symbol icon character'],
      ['🇨🇺', 'flag cuba cu symbols emoji emoticon symbol icon character unicode'],
      ['🇨🇻', 'flag cape verde cv symbols emoji emoticon symbol icon character'],
      ['🇨🇼', 'flag curaçao cw curacao symbols emoji emoticon symbol icon character'],
      ['🇨🇽', 'flag christmas island cx symbols emoji emoticon symbol icon character'],
      ['🇨🇾', 'flag cyprus cy symbols emoji emoticon symbol icon character unicode'],
      ['🇨🇿', 'flag czechia cz czech republic symbols emoji emoticon symbol icon'],
      ['🇩🇪', 'flag germany de symbols emoji emoticon symbol icon character unicode'],
      ['🇩🇬', 'flag diego garcia dg symbols emoji emoticon symbol icon character'],
      ['🇩🇯', 'flag djibouti dj symbols emoji emoticon symbol icon character unicode'],
      ['🇩🇰', 'flag denmark dk symbols emoji emoticon symbol icon character unicode'],
      ['🇩🇲', 'flag dominica dm symbols emoji emoticon symbol icon character unicode'],
      ['🇩🇴', 'flag dominican republic do symbols emoji emoticon symbol icon character'],
      ['🇩🇿', 'flag algeria dz symbols emoji emoticon symbol icon character unicode'],
      ['🇪🇦', 'flag ceuta melilla ea symbols emoji emoticon symbol icon character'],
      ['🇪🇨', 'flag ecuador ec symbols emoji emoticon symbol icon character unicode'],
      ['🇪🇪', 'flag estonia ee symbols emoji emoticon symbol icon character unicode'],
      ['🇪🇬', 'flag egypt eg symbols emoji emoticon symbol icon character unicode'],
      ['🇪🇭', 'flag western sahara eh symbols emoji emoticon symbol icon character'],
      ['🇪🇷', 'flag eritrea er symbols emoji emoticon symbol icon character unicode'],
      ['🇪🇸', 'flag spain es symbols emoji emoticon symbol icon character unicode'],
      ['🇪🇹', 'flag ethiopia et symbols emoji emoticon symbol icon character unicode'],
      ['🇪🇺', 'flag european union eu symbols emoji emoticon symbol icon character'],
      ['🇫🇮', 'flag finland fi symbols emoji emoticon symbol icon character unicode'],
      ['🇫🇯', 'flag fiji fj symbols emoji emoticon symbol icon character unicode'],
      ['🇫🇰', 'flag falkland islands fk symbols emoji emoticon symbol icon character'],
      ['🇫🇲', 'flag micronesia fm symbols emoji emoticon symbol icon character unicode'],
      ['🇫🇴', 'flag faroe islands fo symbols emoji emoticon symbol icon character'],
      ['🇫🇷', 'flag france fr symbols emoji emoticon symbol icon character unicode'],
      ['🇬🇦', 'flag gabon ga symbols emoji emoticon symbol icon character unicode'],
      ['🇬🇧', 'flag united kingdom gb uk symbols emoji emoticon symbol icon'],
      ['🇬🇩', 'flag grenada gd symbols emoji emoticon symbol icon character unicode'],
      ['🇬🇪', 'flag georgia ge symbols emoji emoticon symbol icon character unicode'],
      ['🇬🇫', 'flag french guiana gf symbols emoji emoticon symbol icon character'],
      ['🇬🇬', 'flag guernsey gg symbols emoji emoticon symbol icon character unicode'],
      ['🇬🇭', 'flag ghana gh symbols emoji emoticon symbol icon character unicode'],
      ['🇬🇮', 'flag gibraltar gi symbols emoji emoticon symbol icon character unicode'],
      ['🇬🇱', 'flag greenland gl symbols emoji emoticon symbol icon character unicode'],
      ['🇬🇲', 'flag gambia gm symbols emoji emoticon symbol icon character unicode'],
      ['🇬🇳', 'flag guinea gn symbols emoji emoticon symbol icon character unicode'],
      ['🇬🇵', 'flag guadeloupe gp symbols emoji emoticon symbol icon character unicode'],
      ['🇬🇶', 'flag equatorial guinea gq symbols emoji emoticon symbol icon character'],
      ['🇬🇷', 'flag greece gr symbols emoji emoticon symbol icon character unicode'],
      ['🇬🇸', 'flag south georgia sandwich islands gs symbols emoji emoticon symbol'],
      ['🇬🇹', 'flag guatemala gt symbols emoji emoticon symbol icon character unicode'],
      ['🇬🇺', 'flag guam gu symbols emoji emoticon symbol icon character unicode'],
      ['🇬🇼', 'flag guinea bissau gw symbols emoji emoticon symbol icon character'],
      ['🇬🇾', 'flag guyana gy symbols emoji emoticon symbol icon character unicode'],
      ['🇭🇰', 'flag hong kong sar china hk symbols emoji emoticon symbol'],
      ['🇭🇲', 'flag heard island mcdonald islands hm symbols emoji emoticon symbol'],
      ['🇭🇳', 'flag honduras hn symbols emoji emoticon symbol icon character unicode'],
      ['🇭🇷', 'flag croatia hr symbols emoji emoticon symbol icon character unicode'],
      ['🇭🇹', 'flag haiti ht symbols emoji emoticon symbol icon character unicode'],
      ['🇭🇺', 'flag hungary hu symbols emoji emoticon symbol icon character unicode'],
      ['🇮🇨', 'flag canary islands ic symbols emoji emoticon symbol icon character'],
      ['🇮🇩', 'flag indonesia id symbols emoji emoticon symbol icon character unicode'],
      ['🇮🇪', 'flag ireland ie symbols emoji emoticon symbol icon character unicode'],
      ['🇮🇱', 'flag israel il symbols emoji emoticon symbol icon character unicode'],
      ['🇮🇲', 'flag isle man im symbols emoji emoticon symbol icon character'],
      ['🇮🇳', 'flag india symbols emoji emoticon symbol icon character unicode copy'],
      ['🇮🇴', 'flag british indian ocean territory io symbols emoji emoticon symbol'],
      ['🇮🇶', 'flag iraq iq symbols emoji emoticon symbol icon character unicode'],
      ['🇮🇷', 'flag iran ir symbols emoji emoticon symbol icon character unicode'],
      ['🇮🇸', 'flag iceland symbols emoji emoticon symbol icon character unicode copy'],
      ['🇮🇹', 'flag italy symbols emoji emoticon symbol icon character unicode copy'],
      ['🇯🇪', 'flag jersey je symbols emoji emoticon symbol icon character unicode'],
      ['🇯🇲', 'flag jamaica jm symbols emoji emoticon symbol icon character unicode'],
      ['🇯🇴', 'flag jordan jo symbols emoji emoticon symbol icon character unicode'],
      ['🇯🇵', 'flag japan jp symbols emoji emoticon symbol icon character unicode'],
      ['🇰🇪', 'flag kenya ke symbols emoji emoticon symbol icon character unicode'],
      ['🇰🇬', 'flag kyrgyzstan kg symbols emoji emoticon symbol icon character unicode'],
      ['🇰🇭', 'flag cambodia kh symbols emoji emoticon symbol icon character unicode'],
      ['🇰🇮', 'flag kiribati ki symbols emoji emoticon symbol icon character unicode'],
      ['🇰🇲', 'flag comoros km symbols emoji emoticon symbol icon character unicode'],
      ['🇰🇳', 'flag st kitts nevis kn symbols emoji emoticon symbol icon'],
      ['🇰🇵', 'flag north korea kp symbols emoji emoticon symbol icon character'],
      ['🇰🇷', 'flag south korea kr symbols emoji emoticon symbol icon character'],
      ['🇰🇼', 'flag kuwait kw symbols emoji emoticon symbol icon character unicode'],
      ['🇰🇾', 'flag cayman islands ky symbols emoji emoticon symbol icon character'],
      ['🇰🇿', 'flag kazakhstan kz symbols emoji emoticon symbol icon character unicode'],
      ['🇱🇦', 'flag laos la symbols emoji emoticon symbol icon character unicode'],
      ['🇱🇧', 'flag lebanon lb symbols emoji emoticon symbol icon character unicode'],
      ['🇱🇨', 'flag st lucia lc symbols emoji emoticon symbol icon character'],
      ['🇱🇮', 'flag liechtenstein li symbols emoji emoticon symbol icon character unicode'],
      ['🇱🇰', 'flag sri lanka lk symbols emoji emoticon symbol icon character'],
      ['🇱🇷', 'flag liberia lr symbols emoji emoticon symbol icon character unicode'],
      ['🇱🇸', 'flag lesotho ls symbols emoji emoticon symbol icon character unicode'],
      ['🇱🇹', 'flag lithuania lt symbols emoji emoticon symbol icon character unicode'],
      ['🇱🇺', 'flag luxembourg lu symbols emoji emoticon symbol icon character unicode'],
      ['🇱🇻', 'flag latvia lv symbols emoji emoticon symbol icon character unicode'],
      ['🇱🇾', 'flag libya ly symbols emoji emoticon symbol icon character unicode'],
      ['🇲🇦', 'flag morocco ma symbols emoji emoticon symbol icon character unicode'],
      ['🇲🇨', 'flag monaco mc symbols emoji emoticon symbol icon character unicode'],
      ['🇲🇩', 'flag moldova md symbols emoji emoticon symbol icon character unicode'],
      ['🇲🇪', 'flag montenegro me symbols emoji emoticon symbol icon character unicode'],
      ['🇲🇫', 'flag st martin mf symbols emoji emoticon symbol icon character'],
      ['🇲🇬', 'flag madagascar mg symbols emoji emoticon symbol icon character unicode'],
      ['🇲🇭', 'flag marshall islands mh symbols emoji emoticon symbol icon character'],
      ['🇲🇰', 'flag north macedonia mk symbols emoji emoticon symbol icon character'],
      ['🇲🇱', 'flag mali ml symbols emoji emoticon symbol icon character unicode'],
      ['🇲🇲', 'flag myanmar burma mm symbols emoji emoticon symbol icon character'],
      ['🇲🇳', 'flag mongolia mn symbols emoji emoticon symbol icon character unicode'],
      ['🇲🇴', 'flag macao sar china mo macau symbols emoji emoticon symbol'],
      ['🇲🇵', 'flag northern mariana islands mp symbols emoji emoticon symbol icon'],
      ['🇲🇶', 'flag martinique mq symbols emoji emoticon symbol icon character unicode'],
      ['🇲🇷', 'flag mauritania mr symbols emoji emoticon symbol icon character unicode'],
      ['🇲🇸', 'flag montserrat ms symbols emoji emoticon symbol icon character unicode'],
      ['🇲🇹', 'flag malta mt symbols emoji emoticon symbol icon character unicode'],
      ['🇲🇺', 'flag mauritius mu symbols emoji emoticon symbol icon character unicode'],
      ['🇲🇻', 'flag maldives mv symbols emoji emoticon symbol icon character unicode'],
      ['🇲🇼', 'flag malawi mw symbols emoji emoticon symbol icon character unicode'],
      ['🇲🇽', 'flag mexico mx symbols emoji emoticon symbol icon character unicode'],
      ['🇲🇾', 'flag malaysia my symbols emoji emoticon symbol icon character unicode'],
      ['🇲🇿', 'flag mozambique mz symbols emoji emoticon symbol icon character unicode'],
      ['🇳🇦', 'flag namibia na symbols emoji emoticon symbol icon character unicode'],
      ['🇳🇨', 'flag new caledonia nc symbols emoji emoticon symbol icon character'],
      ['🇳🇪', 'flag niger ne symbols emoji emoticon symbol icon character unicode'],
      ['🇳🇫', 'flag norfolk island nf symbols emoji emoticon symbol icon character'],
      ['🇳🇬', 'flag nigeria ng symbols emoji emoticon symbol icon character unicode'],
      ['🇳🇮', 'flag nicaragua ni symbols emoji emoticon symbol icon character unicode'],
      ['🇳🇱', 'flag netherlands nl symbols emoji emoticon symbol icon character unicode'],
      ['🇳🇴', 'flag norway no symbols emoji emoticon symbol icon character unicode'],
      ['🇳🇵', 'flag nepal np symbols emoji emoticon symbol icon character unicode'],
      ['🇳🇷', 'flag nauru nr symbols emoji emoticon symbol icon character unicode'],
      ['🇳🇺', 'flag niue nu symbols emoji emoticon symbol icon character unicode'],
      ['🇳🇿', 'flag new zealand nz symbols emoji emoticon symbol icon character'],
      ['🇴🇲', 'flag oman om symbols emoji emoticon symbol icon character unicode'],
      ['🇵🇦', 'flag panama pa symbols emoji emoticon symbol icon character unicode'],
      ['🇵🇪', 'flag peru pe symbols emoji emoticon symbol icon character unicode'],
      ['🇵🇫', 'flag french polynesia pf symbols emoji emoticon symbol icon character'],
      ['🇵🇬', 'flag papua new guinea pg symbols emoji emoticon symbol icon'],
      ['🇵🇭', 'flag philippines ph symbols emoji emoticon symbol icon character unicode'],
      ['🇵🇰', 'flag pakistan pk symbols emoji emoticon symbol icon character unicode'],
      ['🇵🇱', 'flag poland pl symbols emoji emoticon symbol icon character unicode'],
      ['🇵🇲', 'flag st pierre miquelon pm symbols emoji emoticon symbol icon'],
      ['🇵🇳', 'flag pitcairn islands pn symbols emoji emoticon symbol icon character'],
      ['🇵🇷', 'flag puerto rico pr symbols emoji emoticon symbol icon character'],
      ['🇵🇸', 'flag palestinian territories ps symbols emoji emoticon symbol icon character'],
      ['🇵🇹', 'flag portugal pt symbols emoji emoticon symbol icon character unicode'],
      ['🇵🇼', 'flag palau pw symbols emoji emoticon symbol icon character unicode'],
      ['🇵🇾', 'flag paraguay py symbols emoji emoticon symbol icon character unicode'],
      ['🇶🇦', 'flag qatar qa symbols emoji emoticon symbol icon character unicode'],
      ['🇷🇪', 'flag réunion re reunion symbols emoji emoticon symbol icon character'],
      ['🇷🇴', 'flag romania ro symbols emoji emoticon symbol icon character unicode'],
      ['🇷🇸', 'flag serbia rs symbols emoji emoticon symbol icon character unicode'],
      ['🇷🇺', 'flag russia ru symbols emoji emoticon symbol icon character unicode'],
      ['🇷🇼', 'flag rwanda rw symbols emoji emoticon symbol icon character unicode'],
      ['🇸🇦', 'flag saudi arabia sa saudiarabia symbols emoji emoticon symbol icon'],
      ['🇸🇧', 'flag solomon islands sb symbols emoji emoticon symbol icon character'],
      ['🇸🇨', 'flag seychelles sc symbols emoji emoticon symbol icon character unicode'],
      ['🇸🇩', 'flag sudan sd symbols emoji emoticon symbol icon character unicode'],
      ['🇸🇪', 'flag sweden se symbols emoji emoticon symbol icon character unicode'],
      ['🇸🇬', 'flag singapore sg symbols emoji emoticon symbol icon character unicode'],
      ['🇸🇭', 'flag st helena ascension tristan da cunha sh symbols emoji'],
      ['🇸🇮', 'flag slovenia si symbols emoji emoticon symbol icon character unicode'],
      ['🇸🇯', 'flag svalbard jan mayen sj symbols emoji emoticon symbol icon'],
      ['🇸🇰', 'flag slovakia sk symbols emoji emoticon symbol icon character unicode'],
      ['🇸🇱', 'flag sierra leone sl symbols emoji emoticon symbol icon character'],
      ['🇸🇲', 'flag san marino sm symbols emoji emoticon symbol icon character'],
      ['🇸🇳', 'flag senegal sn symbols emoji emoticon symbol icon character unicode'],
      ['🇸🇴', 'flag somalia so symbols emoji emoticon symbol icon character unicode'],
      ['🇸🇷', 'flag suriname sr symbols emoji emoticon symbol icon character unicode'],
      ['🇸🇸', 'flag south sudan ss symbols emoji emoticon symbol icon character'],
      ['🇸🇹', 'flag são tomé príncipe st sao tome principe symbols emoji'],
      ['🇸🇻', 'flag el salvador sv symbols emoji emoticon symbol icon character'],
      ['🇸🇽', 'flag sint maarten sx symbols emoji emoticon symbol icon character'],
      ['🇸🇾', 'flag syria sy symbols emoji emoticon symbol icon character unicode'],
      ['🇸🇿', 'flag eswatini sz swaziland symbols emoji emoticon symbol icon character'],
      ['🇹🇦', 'flag tristan da cunha ta symbols emoji emoticon symbol icon'],
      ['🇹🇨', 'flag turks caicos islands tc symbols emoji emoticon symbol icon'],
      ['🇹🇩', 'flag chad td symbols emoji emoticon symbol icon character unicode'],
      ['🇹🇫', 'flag french southern antarctic lands tf territories symbols emoji emoticon'],
      ['🇹🇬', 'flag togo tg symbols emoji emoticon symbol icon character unicode'],
      ['🇹🇭', 'flag thailand th symbols emoji emoticon symbol icon character unicode'],
      ['🇹🇯', 'flag tajikistan tj symbols emoji emoticon symbol icon character unicode'],
      ['🇹🇰', 'flag tokelau tk symbols emoji emoticon symbol icon character unicode'],
      ['🇹🇱', 'flag timor leste tl symbols emoji emoticon symbol icon character'],
      ['🇹🇲', 'flag turkmenistan tm symbols emoji emoticon symbol icon character unicode'],
      ['🇹🇳', 'flag tunisia tn symbols emoji emoticon symbol icon character unicode'],
      ['🇹🇴', 'flag tonga symbols emoji emoticon symbol icon character unicode copy'],
      ['🇹🇷', 'flag türkiye tr turkey symbols emoji emoticon symbol icon character'],
      ['🇹🇹', 'flag trinidad tobago tt symbols emoji emoticon symbol icon character'],
      ['🇹🇻', 'flag tuvalu tv symbols emoji emoticon symbol icon character unicode'],
      ['🇹🇼', 'flag taiwan tw symbols emoji emoticon symbol icon character unicode'],
      ['🇹🇿', 'flag tanzania tz symbols emoji emoticon symbol icon character unicode'],
      ['🇺🇦', 'flag ukraine ua symbols emoji emoticon symbol icon character unicode'],
      ['🇺🇬', 'flag uganda ug symbols emoji emoticon symbol icon character unicode'],
      ['🇺🇲', 'flag outlying islands um us symbols emoji emoticon symbol icon'],
      ['🇺🇳', 'flag united nations un symbols emoji emoticon symbol icon character'],
      ['🇺🇸', 'flag united states us usa symbols emoji emoticon symbol icon'],
      ['🇺🇾', 'flag uruguay uy symbols emoji emoticon symbol icon character unicode'],
      ['🇺🇿', 'flag uzbekistan uz symbols emoji emoticon symbol icon character unicode'],
      ['🇻🇦', 'flag vatican city va symbols emoji emoticon symbol icon character'],
      ['🇻🇨', 'flag st vincent grenadines vc symbols emoji emoticon symbol icon'],
      ['🇻🇪', 'flag venezuela ve symbols emoji emoticon symbol icon character unicode'],
      ['🇻🇬', 'flag british virgin islands vg symbols emoji emoticon symbol icon'],
      ['🇻🇮', 'flag virgin islands vi us symbols emoji emoticon symbol icon'],
      ['🇻🇳', 'flag vietnam vn symbols emoji emoticon symbol icon character unicode'],
      ['🇻🇺', 'flag vanuatu vu symbols emoji emoticon symbol icon character unicode'],
      ['🇼🇫', 'flag wallis futuna wf symbols emoji emoticon symbol icon character'],
      ['🇼🇸', 'flag samoa ws symbols emoji emoticon symbol icon character unicode'],
      ['🇽🇰', 'flag kosovo xk symbols emoji emoticon symbol icon character unicode'],
      ['🇾🇪', 'flag yemen ye symbols emoji emoticon symbol icon character unicode'],
      ['🇾🇹', 'flag mayotte yt symbols emoji emoticon symbol icon character unicode'],
      ['🇿🇦', 'flag south africa za symbols emoji emoticon symbol icon character'],
      ['🇿🇲', 'flag zambia zm symbols emoji emoticon symbol icon character unicode'],
      ['🇿🇼', 'flag zimbabwe zw symbols emoji emoticon symbol icon character unicode'],
      ['🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'flag england gbeng symbols emoji emoticon symbol icon character unicode'],
      ['🏴󠁧󠁢󠁳󠁣󠁴󠁿', 'flag scotland gbsct symbols emoji emoticon symbol icon character unicode'],
      ['🏴󠁧󠁢󠁷󠁬󠁳󠁿', 'flag wales gbwls symbols emoji emoticon symbol icon character unicode']
    ]}
  ];

  // -- Recherche --------------------------------------------------------------
  function norm(s) {
    s = String(s == null ? '' : s).toLowerCase();
    try {
      s = s.replace(/\u0153/g, 'oe').replace(/\u00e6/g, 'ae');
      if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    } catch (e) {}
    return s;
  }
  var INDEX = [];
  for (var ci = 0; ci < CATS.length; ci++) {
    var c = CATS[ci];
    for (var ii = 0; ii < c.items.length; ii++) {
      INDEX.push({ ch: c.items[ii][0], kw: c.items[ii][1], hay: norm(c.items[ii][1]), cat: c.id });
    }
  }

  // -- Récents (persistés) ------------------------------------------------------
  var RECENTS_KEY = 'emojiRecent';
  var RECENTS_MAX = 16;
  function getRecents() {
    try {
      var r = window.BTTStore ? window.BTTStore.get(RECENTS_KEY, []) : null;
      return Array.isArray(r) ? r.filter(function (x) { return typeof x === 'string' && x; }) : [];
    } catch (e) { return []; }
  }
  function pushRecent(ch) {
    try {
      var r = getRecents().filter(function (x) { return x !== ch; });
      r.unshift(ch);
      if (r.length > RECENTS_MAX) r = r.slice(0, RECENTS_MAX);
      if (window.BTTStore) window.BTTStore.set(RECENTS_KEY, r);
    } catch (e) {}
  }

  // -- Localisation ---------------------------------------------------------------
  function _te(key, def, params) {
    try {
      if (window.BTTI18n && typeof window.BTTI18n.t === 'function') {
        var s = window.BTTI18n.t(key, params);
        if (s != null && s !== key) return s;
      }
    } catch (e) {}
    return def;
  }
  // -- Styles ------------------------------------------------------------------
  function ensureStyle() {
    try {
      var head = document.head || document.getElementsByTagName('head')[0];
      if (!head || document.getElementById('bt-emoji-css')) return;
      var el = document.createElement('style');
      el.id = 'bt-emoji-css';
      el.setAttribute('data-bt-root', '1');
      el.textContent = [
        '#bt-emoji-btn{position:fixed;z-index:2147483645;width:30px;height:30px;padding:0;',
        'display:inline-flex;align-items:center;justify-content:center;font-size:16px;line-height:1;',
        'cursor:pointer;background:var(--btt-surface,#1c2630);color:var(--btt-text,#fff);',
        'border:1px solid var(--btt-border,#3d4f60);border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,.35);',
        'opacity:.85;transition:opacity .15s ease,transform .15s ease;font-family:inherit;}',
        '#bt-emoji-btn:hover{opacity:1;transform:translateY(-1px);}',
        '#bt-emoji-btn.bt-on{background:var(--btt-accent,#6c5ce7);border-color:transparent;opacity:1;}',
        '#bt-emoji-box{position:fixed;z-index:2147483646;width:322px;height:392px;display:none;flex-direction:column;',
        'background:var(--btt-surface,#1c2630);color:var(--btt-text,#fff);border:1px solid var(--btt-border,#3d4f60);',
        'border-radius:12px;box-shadow:0 12px 32px rgba(0,0,0,.5);font-family:sans-serif;font-size:13px;overflow:hidden;}',
        '#bt-emoji-box.bt-open{display:flex;}',
        '.bt-emj-search{display:flex;align-items:center;gap:6px;padding:8px;border-bottom:1px solid var(--btt-border,#3d4f60);}',
        '.bt-emj-searchbtn{flex:0 0 auto;width:26px;height:26px;border-radius:6px;border:1px solid var(--btt-border,#3d4f60);',
        'background:transparent;color:inherit;cursor:pointer;font-size:12px;line-height:1;padding:0;}',
        '.bt-emj-searchbtn:hover{background:rgba(108,92,231,.25);}',
        '.bt-emj-search input{flex:1;min-width:0;padding:6px 8px;border:1px solid var(--btt-border,#3d4f60);border-radius:7px;',
        'background:rgba(0,0,0,.25);color:inherit;font-size:13px;outline:none;}',
        '.bt-emj-search input:focus{border-color:var(--btt-accent,#6c5ce7);}',
        '.bt-emj-tabs{display:flex;gap:2px;padding:6px 8px 4px;overflow-x:auto;border-bottom:1px solid var(--btt-border,#3d4f60);}',
        '.bt-emj-tabs::-webkit-scrollbar{height:0;}',
        '.bt-emj-tab{flex:0 0 auto;width:32px;height:28px;border:none;background:transparent;color:inherit;font-size:15px;',
        'cursor:pointer;border-radius:6px;opacity:.55;padding:0;line-height:1;}',
        '.bt-emj-tab:hover{opacity:1;background:rgba(255,255,255,.08);}',
        '.bt-emj-tab.bt-on{opacity:1;background:var(--btt-accent,#6c5ce7);}',
        '.bt-emj-grid{flex:1;overflow-y:auto;display:grid;grid-template-columns:repeat(8,1fr);gap:2px;padding:8px;align-content:start;}',
        '.bt-emj-grid::-webkit-scrollbar{width:8px;}',
        '.bt-emj-grid::-webkit-scrollbar-thumb{background:var(--btt-border,#3d4f60);border-radius:4px;}',
        '.bt-emj-cell{height:34px;border:none;background:transparent;border-radius:7px;font-size:20px;line-height:1;',
        'cursor:pointer;padding:0;}',
        '.bt-emj-cell:hover{background:rgba(108,92,231,.25);transform:scale(1.12);}',
        '.bt-emj-empty{grid-column:1/-1;text-align:center;opacity:.7;padding:26px 8px;}',
        '.bt-emj-foot{padding:4px 10px;font-size:10.5px;opacity:.55;border-top:1px solid var(--btt-border,#3d4f60);',
        'display:flex;justify-content:space-between;gap:8px;}'
      ].join('\n');
      head.appendChild(el);
    } catch (e) {}
  }
  // -- Cible & insertion ---------------------------------------------------------
  var snap = { el: null, start: 0, end: 0, range: null };

  BandUI.prototype._emojiTarget = function () {
    try {
      var el = this.adapter && this.adapter.getChatInput ? this.adapter.getChatInput() : null;
      if (el && this._isEditable(el)) return el;
      var act = document.activeElement;
      if (act && this._isEditable(act) && !(act.closest && act.closest('[data-bt-root]'))) return act;
    } catch (e) {}
    return null;
  };

  /** Mémorise la cible + le caret AVANT que la recherche ne vole le focus. */
  BandUI.prototype._emojiSnapshot = function () {
    try {
      var el = document.activeElement;
      if (!(el && this._isEditable(el)) || (el.closest && el.closest('[data-bt-root]'))) {
        if (snap.el && document.body.contains(snap.el)) return; // garde l'instantané
        el = this._emojiTarget();
      }
      if (!el) return;
      var s = { el: el, start: 0, end: 0, range: null };
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        try { s.start = el.selectionStart; s.end = el.selectionEnd; }
        catch (e2) { s.start = s.end = String(el.value || '').length; }
        if (typeof s.start !== 'number') s.start = String(el.value || '').length;
        if (typeof s.end !== 'number') s.end = s.start;
      } else if (el.isContentEditable) {
        var sel = window.getSelection();
        if (sel && sel.rangeCount && el.contains(sel.anchorNode)) s.range = sel.getRangeAt(0).cloneRange();
      }
      snap = s;
    } catch (e) {}
  };

  /** Insère un emoji à la position mémorisée (React-compatible, sans réseau). */
  BandUI.prototype._emojiInsert = function (ch) {
    var self = this;
    try {
      if (!ch) return;
      var el = snap.el && document.body.contains(snap.el) ? snap.el : this._emojiTarget();
      if (!el) {
        if (window.__BTT_toast) window.__BTT_toast(_te('emoji.noInput', 'No text field found'), 'error');
        return;
      }
      var done = false;
      var dispatch = false;
      try { el.focus(); } catch (e) {}
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        try {
          var len = String(el.value || '').length;
          var a = Math.min(typeof snap.start === 'number' ? snap.start : len, len);
          var b = Math.min(typeof snap.end === 'number' ? snap.end : len, len);
          if (a > b) { var tmp = a; a = b; b = tmp; }
          if (a < 0) a = 0;
          if (b < 0) b = 0;
          if (el.setRangeText) el.setRangeText(ch, a, b, 'end');
          else el.value = String(el.value || '').slice(0, a) + ch + String(el.value || '').slice(b);
          try { el.setSelectionRange(a + ch.length, a + ch.length); } catch (e2) {}
          done = true;
          dispatch = true;
        } catch (e3) {}
      } else if (el.isContentEditable) {
        try {
          if (snap.range && document.body.contains(snap.range.startContainer)) {
            var sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(snap.range);
          }
        } catch (e4) {}
        try { done = document.execCommand('insertText', false, ch); } catch (e5) { done = false; }
        if (!done) {
          try {
            var sel2 = window.getSelection();
            var range = sel2 && sel2.rangeCount ? sel2.getRangeAt(0) : null;
            if (!range || !el.contains(range.startContainer)) {
              range = document.createRange();
              range.selectNodeContents(el);
              range.collapse(false);
            }
            range.deleteContents();
            var node = document.createTextNode(ch);
            range.insertNode(node);
            range.setStartAfter(node);
            range.collapse(true);
            sel2.removeAllRanges();
            sel2.addRange(range);
            done = true;
            dispatch = true;
          } catch (e6) {}
        }
      }
      if (done) {
        if (dispatch) {
          try { el.dispatchEvent(new InputEvent('input', { bubbles: true, data: ch, inputType: 'insertText' })); }
          catch (e7) { try { el.dispatchEvent(new Event('input', { bubbles: true })); } catch (e8) {} }
        }
        try {
          if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
            snap.el = el; snap.start = snap.end = el.selectionStart;
          } else {
            var sel4 = window.getSelection();
            if (sel4 && sel4.rangeCount && el.contains(sel4.anchorNode)) {
              snap.el = el; snap.range = sel4.getRangeAt(0).cloneRange();
            } else { snap.el = el; snap.range = null; }
          }
        } catch (e9) {}
        pushRecent(ch);
        return;
      }
      // Repli : valeur entière recalculée via _setValue (couche React de BAND).
      var text = self._readValue ? self._readValue(el) : String(el.textContent || '');
      var caret = typeof snap.start === 'number' ? snap.start : text.length;
      if (caret > text.length) caret = text.length;
      if (caret < 0) caret = 0;
      var end = typeof snap.end === 'number' ? snap.end : caret;
      if (end < caret) end = caret;
      if (end > text.length) end = text.length;
      var next = text.slice(0, caret) + ch + text.slice(end);
      if (self._setValue) self._setValue(el, next);
      snap.el = el; snap.start = snap.end = caret + ch.length;
      pushRecent(ch);
    } catch (e) {
      if (window.__BTT_toast) window.__BTT_toast('emoji: ' + e, 'error');
    }
  };
  // -- Panneau ------------------------------------------------------------------
  var CAT_LABELS = {
    recent: ['emoji.recent', 'Recently used'],
    smileys: ['emoji.cat.smileys', 'Smileys'],
    people: ['emoji.cat.people', 'People & gestures'],
    nature: ['emoji.cat.nature', 'Nature & animals'],
    food: ['emoji.cat.food', 'Food & drink'],
    activity: ['emoji.cat.activity', 'Activities & sports'],
    travel: ['emoji.cat.travel', 'Travel & places'],
    objects: ['emoji.cat.objects', 'Objects'],
    symbols: ['emoji.cat.symbols', 'Symbols']
  };
  var GRID_MAX = 240;

  function ensureBox(self) {
    var box = document.getElementById('bt-emoji-box');
    if (box && document.body.contains(box)) return box;
    ensureStyle();
    box = document.createElement('div');
    box.id = 'bt-emoji-box';
    box.setAttribute('data-bt-root', '1');
    box.innerHTML =
      '<div class="bt-emj-search">' +
        '<button type="button" class="bt-emj-searchbtn" tabindex="-1">🔍</button>' +
        '<input type="search" spellcheck="false" autocomplete="off">' +
      '</div>' +
      '<div class="bt-emj-tabs"></div>' +
      '<div class="bt-emj-grid"></div>' +
      '<div class="bt-emj-foot"><span class="bt-emj-count"></span><span class="bt-emj-hint"></span></div>';
    document.body.appendChild(box);

    var input = box.querySelector('input');
    var sbtn = box.querySelector('.bt-emj-searchbtn');
    input.placeholder = _te('emoji.search', 'Search emoji…');
    box.querySelector('.bt-emj-hint').textContent = _te('emoji.closeHint', 'Esc — close');
    sbtn.title = input.placeholder;
    // Bouton 🔍 : (re)focus + sélectionne la recherche.
    sbtn.addEventListener('click', function () {
      try { input.focus(); input.select(); } catch (e) {}
    });
    input.addEventListener('input', function () { try { self._emojiRender(); } catch (e) {} });
    input.addEventListener('keydown', function (e) {
      try {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (e.stopImmediatePropagation) e.stopImmediatePropagation();
          var first = box.querySelector('.bt-emj-cell');
          if (first) self._emojiInsert(first.getAttribute('data-e'));
          return;
        }
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (e.stopImmediatePropagation) e.stopImmediatePropagation();
          var f = box.querySelector('.bt-emj-cell');
          if (f) f.focus();
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          if (e.stopImmediatePropagation) e.stopImmediatePropagation();
          self._emojiClose();
        }
      } catch (err) {}
    });
    box.querySelector('.bt-emj-tabs').addEventListener('click', function (e) {
      try {
        var tab = e.target && e.target.closest ? e.target.closest('.bt-emj-tab') : null;
        if (!tab) return;
        self._emjCat = tab.getAttribute('data-cat') || 'smileys';
        var si = box.querySelector('input');
        if (si && si.value) si.value = '';
        self._emojiRender();
      } catch (err) {}
    });
    // mousedown : empêche le changement de focus (garde le caret du composer) ;
    // l'insertion se fait au clic (couvre aussi la navigation clavier Enter).
    box.addEventListener('mousedown', function (e) {
      try {
        var cell = e.target && e.target.closest ? e.target.closest('.bt-emj-cell') : null;
        if (cell) e.preventDefault();
      } catch (err) {}
    });
    box.addEventListener('click', function (e) {
      try {
        var cell = e.target && e.target.closest ? e.target.closest('.bt-emj-cell') : null;
        if (!cell) return;
        self._emojiInsert(cell.getAttribute('data-e'));
        if (self._emjCat === 'recent') self._emojiRender();
      } catch (err) {}
    });
    return box;
  }
  /** Rendu : onglet courant (ou recherche globale) dans la grille. */
  BandUI.prototype._emojiRender = function () {
    try {
      var box = ensureBox(this);
      var input = box.querySelector('input');
      input.placeholder = _te('emoji.search', 'Search emoji…');
      var hint = box.querySelector('.bt-emj-hint');
      if (hint) hint.textContent = _te('emoji.closeHint', 'Esc — close');
      var grid = box.querySelector('.bt-emj-grid');
      var tabs = box.querySelector('.bt-emj-tabs');
      var count = box.querySelector('.bt-emj-count');
      var q = norm(String(input.value || '').trim());
      var recents = getRecents();

      // Onglets
      var tabList = [];
      if (recents.length) tabList.push({ id: 'recent', icon: '🕐' });
      for (var t = 0; t < CATS.length; t++) tabList.push({ id: CATS[t].id, icon: CATS[t].icon });
      if (!recents.length && this._emjCat === 'recent') this._emjCat = 'smileys';
      if (!this._emjCat) this._emjCat = 'smileys';
      var tabsHtml = '';
      for (var ti = 0; ti < tabList.length; ti++) {
        var tb = tabList[ti];
        var lab = CAT_LABELS[tb.id] || ['', tb.id];
        tabsHtml += '<button type="button" class="bt-emj-tab' + (!q && this._emjCat === tb.id ? ' bt-on' : '') +
          '" data-cat="' + tb.id + '" title="' + escapeHtml(_te(lab[0], lab[1])) + '">' + tb.icon + '</button>';
      }
      tabs.innerHTML = tabsHtml;

      // Éléments
      var items = [];
      if (q) {
        var tokens = q.split(/\s+/);
        for (var i = 0; i < INDEX.length && items.length < 800; i++) {
          var rec = INDEX[i];
          var ok = true;
          for (var k = 0; k < tokens.length; k++) {
            if (tokens[k] && rec.hay.indexOf(tokens[k]) === -1) { ok = false; break; }
          }
          if (ok) items.push(rec);
        }
      } else if (this._emjCat === 'recent') {
        for (var r = 0; r < recents.length; r++) items.push({ ch: recents[r], kw: '', hay: '' });
      } else {
        var cat = null;
        for (var c = 0; c < CATS.length; c++) if (CATS[c].id === this._emjCat) cat = CATS[c];
        if (!cat) cat = CATS[0];
        for (var j = 0; j < cat.items.length; j++) {
          items.push({ ch: cat.items[j][0], kw: cat.items[j][1], hay: norm(cat.items[j][1]) });
        }
      }

      var shown = items.slice(0, GRID_MAX);
      var html = '';
      for (var s = 0; s < shown.length; s++) {
        html += '<button type="button" class="bt-emj-cell" data-e="' + shown[s].ch + '" title="' +
          escapeHtml(shown[s].kw || shown[s].ch) + '">' + shown[s].ch + '</button>';
      }
      if (!shown.length) {
        html = '<div class="bt-emj-empty">' + escapeHtml(_te('emoji.empty', 'No emoji found')) + '</div>';
      }
      grid.innerHTML = html;
      grid.scrollTop = 0;
      count.textContent = items.length > GRID_MAX ? GRID_MAX + '+ / ' + items.length : String(items.length);
    } catch (e) {
      if (this.adapter && this.adapter.log) this.adapter.log('emoji render KO :', e);
    }
  };
  // -- Ouverture / fermeture / position ------------------------------------------
  BandUI.prototype._emojiClose = function () {
    try {
      this._emjOpen = false;
      var box = document.getElementById('bt-emoji-box');
      if (box) box.classList.remove('bt-open');
      var btn = document.getElementById('bt-emoji-btn');
      if (btn) btn.classList.remove('bt-on');
    } catch (e) {}
  };

  BandUI.prototype._emojiToggle = function () {
    if (this._emjOpen) { this._emojiClose(); return; }
    try {
      if (!this._emojiTarget()) {
        if (window.__BTT_toast) window.__BTT_toast(_te('emoji.noInput', 'No text field found'), 'error');
        return;
      }
      this._emojiSnapshot();
      var box = ensureBox(this);
      if (!this._emjCat) this._emjCat = getRecents().length ? 'recent' : 'smileys';
      if (this._emjCat === 'recent' && !getRecents().length) this._emjCat = 'smileys';
      var si = box.querySelector('input');
      si.value = '';
      this._emojiRender();
      this._emjOpen = true;
      box.classList.add('bt-open');
      var btn = document.getElementById('bt-emoji-btn');
      if (btn) btn.classList.add('bt-on');
      this._emojiPlace();
      setTimeout(function () { try { si.focus(); } catch (e) {} }, 0);
    } catch (e) {
      if (this.adapter && this.adapter.log) this.adapter.log('emoji toggle KO :', e);
    }
  };

  /** Ancre le panneau au-dessus (ou sous) le composer, dans la fenêtre. */
  BandUI.prototype._emojiPlace = function () {
    try {
      var box = document.getElementById('bt-emoji-box');
      if (!box || !this._emjOpen) return;
      var input = this._emojiTarget();
      var r = input ? input.getBoundingClientRect() : null;
      if (!r || r.width < 40) {
        var btn = document.getElementById('bt-emoji-btn');
        if (btn && btn.style.display !== 'none') r = btn.getBoundingClientRect();
      }
      if (!r || !r.width) { this._emojiClose(); return; }
      var w = 322, h = 392;
      var left = r.right - w;
      if (left < 8) left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8));
      var top = r.top - h - 10;
      if (top < 8) top = Math.min(r.bottom + 10, window.innerHeight - h - 8);
      if (top < 8) top = 8;
      box.style.left = left + 'px';
      box.style.top = top + 'px';
    } catch (e) {}
  };
  /**
   * (Ré)injecte le bouton 😀 et le repositionne près du champ de saisie.
   * Appelé par ensureInjected (tick ~1 s de main.js) + scroll/resize.
   */
  BandUI.prototype._ensureEmojiUI = function () {
    var self = this;
    try {
      if (!document.body) return;
      ensureStyle();
      var btn = document.getElementById('bt-emoji-btn');
      if (btn && !document.body.contains(btn)) btn = null;
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'bt-emoji-btn';
        btn.setAttribute('data-bt-root', '1');
        btn.textContent = '😀';
        btn.style.display = 'none';
        document.body.appendChild(btn);
        btn.addEventListener('mousedown', function () {
          try { self._emojiSnapshot(); } catch (e) {}
        });
        btn.addEventListener('click', function () {
          try { self._emojiToggle(); } catch (e) {}
        });
      }
      btn.title = _te('emoji.btn', 'Emoji picker');
      btn.setAttribute('aria-label', btn.title);

      // Caché pendant que la page Paramètres (Unbanded) est ouverte.
      var stOpen = !!this.settingsVisible;
      if (!stOpen) {
        var st = document.getElementById('bt-settings');
        if (st) {
          try {
            var sr = st.getBoundingClientRect();
            stOpen = sr.width > 0 && sr.height > 0;
          } catch (e) {}
        }
      }
      if (stOpen) {
        btn.style.display = 'none';
        if (this._emjOpen) this._emojiClose();
        return;
      }

      var input = this._emojiTarget();
      var r = input ? input.getBoundingClientRect() : null;
      var show = !!(r && r.width > 60 && r.height > 16 &&
        r.bottom > 4 && r.top < window.innerHeight - 4 &&
        r.height < window.innerHeight * 0.6);
      if (!show) {
        btn.style.display = 'none';
        if (this._emjOpen) this._emojiClose();
        return;
      }
      btn.style.display = 'inline-flex';
      var left = Math.min(r.right - 34, window.innerWidth - 42);
      var top = r.top - 36;
      if (top < 6) {
        // Pas la place au-dessus : à l'intérieur du champ, bord droit.
        top = r.top + Math.max(4, (r.height - 30) / 2);
        left = Math.min(r.right - 38, window.innerWidth - 44);
      }
      if (left < 6) left = 6;
      btn.style.left = left + 'px';
      btn.style.top = top + 'px';
      if (this._emjOpen) this._emojiPlace();
    } catch (e) {
      if (this.adapter && this.adapter.log) this.adapter.log('ensureEmojiUI KO :', e);
    }
  };

  // -- Écouteurs globaux (enregistrés une seule fois) ------------------------------
  (function () {
    var inited = false;
    var orig = BandUI.prototype._ensureEmojiUI;
    BandUI.prototype._ensureEmojiUI = function () {
      orig.call(this);
      if (inited) return;
      if (!document.body || !document.addEventListener) return;
      inited = true;
      var self = this;
      // Ferme le panneau si on clique ailleurs.
      document.addEventListener('mousedown', function (e) {
        try {
          if (!self._emjOpen) return;
          var t = e.target;
          if (!t || !t.closest) return;
          if (t.closest('#bt-emoji-box') || t.closest('#bt-emoji-btn')) return;
          self._emojiClose();
        } catch (err) {}
      }, true);
      // Échap ferme le panneau (les handlers de commandes restent libres).
      document.addEventListener('keydown', function (e) {
        try {
          if (!self._emjOpen || !e || e.key !== 'Escape') return;
          self._emojiClose();
          if (e.preventDefault) e.preventDefault();
        } catch (err) {}
      }, true);
      // Recalage du bouton/panneau sur scroll & resize (throttle rAF).
      var raf = 0;
      var onMove = function () {
        if (raf) return;
        var cb = function () { raf = 0; try { self._ensureEmojiUI(); } catch (e) {} };
        raf = window.requestAnimationFrame ? window.requestAnimationFrame(cb) : setTimeout(cb, 16);
      };
      try {
        window.addEventListener('scroll', onMove, true);
        window.addEventListener('resize', onMove);
      } catch (err) {}
      if (self.adapter && self.adapter.log) self.adapter.log('Emoji picker actif (bouton 😀 + recherche).');
    };
  })();
})();
