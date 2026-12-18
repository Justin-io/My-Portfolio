/*
 * Hand-typed ASCII sea life. No images, no sampled fields: every creature is
 * plain characters, facing right, with its own frame animation. Left-facing
 * art is produced by mirroring characters ( < > / \ ( ) [ ] { } ), never by
 * flipping pixels, so it always reads as real ASCII.
 */
export type Anim =
  | 'tail' // fish: tail fin flexes left/right (horizontal shear)
  | 'fluke' // mammals & sharks: tail beats up and down
  | 'wave' // eels, squid arms: travelling vertical wave along the body
  | 'sway' // jellies, octopus, seahorse fronds: rows swing side to side
  | 'reed' // garden eel: sways from the sand up
  | 'legs' // crustaceans: legs step
  | 'frames' // explicit hand-drawn frames (wings, flippers, shells)
  | 'none';

export interface Art {
  name: string;
  anim: Anim;
  /** Animation strength in cells (default 1). */
  amp?: number;
  /** Row/column where the animated region starts or ends. */
  from?: number;
  frames: string[][];
  alt?: { flare?: string[]; puff?: string[]; contract?: string[] };
}

function A(s: string): string[] {
  const lines = s.replace(/\r/g, '').split('\n');
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  const rows = lines.map((l) => l.replace(/\s+$/, ''));
  const indent = Math.min(
    ...rows.filter((l) => l.trim()).map((l) => l.match(/^ */)![0].length),
  );
  const out = rows.map((l) => l.slice(indent));
  const w = Math.max(...out.map((l) => l.length));
  return out.map((l) => l.padEnd(w, ' '));
}

const one = (s: string) => [A(s)];

export const ARTS: Art[] = [
  // 0 Lionfish
  {
    name: 'Lionfish',
    anim: 'tail',
    frames: one(String.raw`
          \ \ | / /
       \ \ \|||// /
     ___\_\\|||//_/__
  |\/ ||||||||||||  o\
  | > ||||||||||||  __>
  |/\_||||||||||||___/
        // /|||\ \\
       /  / / \ \  \
`),
    alt: {
      flare: A(String.raw`
     \  \  \ | /  /  /
      \  \ \\|//  / /
   \ \ \\_\\|||//_// /
  |\/ ||||||||||||  o\
  | > ||||||||||||  __>
  |/\_||||||||||||___/
   / / //  /|||\ \\ \ \
  /  /  / / / \ \ \  \
`),
    },
  },
  // 1 Silver arowana
  {
    name: 'Silver arowana',
    anim: 'tail',
    frames: one(String.raw`
          _.-------------.__
   |\_.-'  : : : : : : :  '-._
   | >  : : : : : : : : : : o =>
   |/ '-._ : : : : : : _.--'
          '------------'
`),
  },
  // 2 Veiltail
  {
    name: 'Veiltail',
    anim: 'tail',
    amp: 2,
    frames: one(String.raw`
   ,~~~.       __
  (  ~  \.--'''  ''-.
 (  ~ ~  >  ))))   o \
  ( ~  ~ /.__   ___.-'
   '~~~'     '''
`),
  },
  // 3 Siamese fighter
  {
    name: 'Siamese fighter',
    anim: 'tail',
    amp: 2,
    frames: one(String.raw`
        _.~~~~~~._
   .~~~(          '-._
  (( ~ ~ ))))))     o\
   '~~~( ~~~~~~~~ .-''
     ~~ '~~~~~~~~'
        ~~~~~~
`),
    alt: {
      flare: A(String.raw`
    _.~~~~~~~~~~~~~._
 .~~~(  ~~~~~~~~~~   '-._
((( ~ ~ ))))))))      o\
 '~~~(  ~~~~~~~~~~  .-''
  ~~~ '~~~~~~~~~~~~'
     ~~~~~~~~~~~~
`),
    },
  },
  // 4 Longnose butterflyfish
  {
    name: 'Longnose butterflyfish',
    anim: 'tail',
    frames: one(String.raw`
       ___
     .'| |'.
    / || ||  \
 |\<  || ||  o>------
 |/ \ || || _/
     '.|_|.'
`),
  },
  // 5 Emperor angelfish
  {
    name: 'Emperor angelfish',
    anim: 'tail',
    frames: one(String.raw`
       _,----.
     .' ))))) '.
    /  ))))))  o\
 |\<|  )))))) __=
 |/ \  ))))))   /
     '. ))))) .'
       '----'
`),
  },
  // 6 Surgeonfish
  {
    name: 'Surgeonfish',
    anim: 'tail',
    frames: one(String.raw`
       .-------.
 \\  /  ~ ~ ~  '.
  >-{  ~ ~ ~ ~  o >
 //  \^ ~ ~ ~   .'
       '-------'
`),
  },
  // 7 Reef bream
  {
    name: 'Reef bream',
    anim: 'tail',
    frames: one(String.raw`
      __.----._
  |\.'  : : :  '.
  | > : : : : : o>
  |/'._ : : : _.'
       '----'
`),
  },
  // 8 Pearl cichlid
  {
    name: 'Pearl cichlid',
    anim: 'tail',
    frames: one(String.raw`
      _.-^^^^-._
  /\.' . o . . '.
  \ > o . o . . (o)>
  \/'. . o . o _.'
      '-....-'
`),
  },
  // 9 Spotted blenny
  {
    name: 'Spotted blenny',
    anim: 'tail',
    frames: one(String.raw`
    ,^^^^^^^^^^^^^^.  ~
 |\( . : . : . : . (@)
 |/ '~~~~~~~~~~~~~~-'
`),
  },
  // 10 Silver minnow
  {
    name: 'Silver minnow',
    anim: 'tail',
    frames: one(String.raw`
     _.--._
 ><(((_____o>
`),
  },
  // 11 Marbled grouper
  {
    name: 'Marbled grouper',
    anim: 'tail',
    frames: one(String.raw`
       ___.------.__
   |\.'  % . % . %  '-._
   | > %  . % . % .  o  )=
   |/'._ % . % . %  __.'
        '------.-'''
`),
  },
  // 12 Chub
  {
    name: 'Chub',
    anim: 'tail',
    frames: one(String.raw`
    .-""""-.
 |\(  ::::  o)
 |/ '-....-'
`),
  },
  // 13 Spotfin butterflyfish
  {
    name: 'Spotfin butterflyfish',
    anim: 'tail',
    frames: one(String.raw`
      .-""-.
    .' (@)  '.
 |\<|   ||   o>-
 |/ '.  ||  .'
      '-..-'
`),
  },
  // 14 Silver perch
  {
    name: 'Silver perch',
    anim: 'tail',
    frames: one(String.raw`
      /\_/\_/\
    .' :  :  : '.
 |\<  :  :  :  o >
 |/ '._:__:__:_.'
       \/  \/
`),
  },
  // 15 Reef wrasse
  {
    name: 'Reef wrasse',
    anim: 'tail',
    frames: one(String.raw`
    _____________
 |\=~~~~~~~~~~~~~ o\
 |/ '~~~~~~~~~~~~~-'
`),
  },
  // 16 White shark
  {
    name: 'White shark',
    anim: 'tail',
    frames: one(String.raw`
                      ,
                     /|
  |\        ____.---' '----.___
  | \__.---'                   '--.
  |  >                        o    \
  | /''--.____             '''''''-'>
  |/          ''--._/|___.---'
                    \|
`),
  },
  // 17 Whale shark
  {
    name: 'Whale shark',
    anim: 'tail',
    frames: one(String.raw`
                    _/|
   |\    ___.----''' :|'''----.__
   | \.-' .  :  .  :  .  :  .   '-.
   |  > :  .  :  .  :  .  :  . o   )
   | /'-._.  :  .  :  .  :  . ===='
   |/     '''---.___\/___.---'
`),
  },
  // 18 Tiger shark
  {
    name: 'Tiger shark',
    anim: 'tail',
    frames: one(String.raw`
                    /|
  |\      ____.---'' '---.___
  | \__.-' ||| ||| ||| ||    '-.
  |  >   ||| ||| ||| ||| o     )
  | /''-._______________.------'
  |/           \|  \|
`),
  },
  // 19 Bluefin tuna
  {
    name: 'Bluefin tuna',
    anim: 'tail',
    frames: one(String.raw`
              _/\
  \\    __.--'   '--.__
   >>=<  ::::::::::  o '>
  //    '--.______.--'
             \/  ,,,,
`),
  },
  // 20 Barracuda
  {
    name: 'Barracuda',
    anim: 'tail',
    frames: one(String.raw`
         /\             /\
 |\_____/  \___________/  \_______
 | > / / / / / / / / / / / /  o  /=
 |/''''''\/''''''''''''''\/'''''''
`),
  },
  // 21 Sailfish
  {
    name: 'Sailfish',
    anim: 'tail',
    frames: one(String.raw`
            _.-----------._
          .'| | | | | | | |'.
  \\     /  | | | | | | | |  \__
   >>==<  ' ' ' ' ' ' ' ' '  o  >=========
  //     '--.___________.----'
`),
    alt: {
      flare: A(String.raw`
          _.-'''''''''''''''-._
        .'| | | | | | | | | | |'.
       /  | | | | | | | | | | |  \
  \\  /   | | | | | | | | | | |   \__
   >>=<  ' ' ' ' ' ' ' ' ' ' ' '  o  >=========
  //   '--.______________.------'
`),
    },
  },
  // 22 Jack
  {
    name: 'Jack',
    anim: 'tail',
    frames: one(String.raw`
       __.------._
  \\.-'  ~ ~ ~ ~  '-.
   >  ~ ~ ~ ~ ~ ~  o >
  //'-._ ~ ~ ~ ~ _.-'
        '------'
`),
  },
  // 23 Dorado
  {
    name: 'Dorado',
    anim: 'tail',
    frames: one(String.raw`
       _.-'''''''''-._
  \\ .' . . . . . . .  |
   >< . . . . . . . . o|
  // '._ . . . . . ___.'
        '-------''
`),
  },
  // 24 Atlantic salmon
  {
    name: 'Atlantic salmon',
    anim: 'tail',
    frames: one(String.raw`
            /\
  |\    _.-'  '----.__
  | >--< x  x  x  x   o'>
  |/    '-.________.-'
             \/ \/
`),
  },
  // 25 Rainbow trout
  {
    name: 'Rainbow trout',
    anim: 'tail',
    frames: one(String.raw`
          _/\_
  |\  _.-'    '---.__
  | >< . . ======== o'>
  |/  '-._______.--'
`),
  },
  // 26 Snapper
  {
    name: 'Snapper',
    anim: 'tail',
    frames: one(String.raw`
       /\/\/\/\
  |\ .'        '.
  | >  - - - -  o)
  |/ '. _______.'
       \/   \/
`),
  },
  // 27 Mackerel
  {
    name: 'Mackerel',
    anim: 'tail',
    frames: one(String.raw`
          _      _
 \\  .--'/'----'/'--._
  >=< /\/\/\/\/\/\/  o>
 //  '-.____________.'
`),
  },
  // 28 Herring
  {
    name: 'Herring',
    anim: 'tail',
    frames: one(String.raw`
      __.--.__
 |\.-' ------ o'-.
 |/'-.__________.'
`),
  },
  // 29 Tarpon
  {
    name: 'Tarpon',
    anim: 'tail',
    frames: one(String.raw`
            ,
           /|
  \\   _.-' '-------._
   >==< # # # # # # o  )
  //   '-.____________/
`),
  },
  // 30 Starry shark
  {
    name: 'Starry shark',
    anim: 'tail',
    frames: one(String.raw`
              /|         /|
  |\   ___.--' '-------'' '--.__
  | \-' *  .  *  .  *  .  *     '.
  |  >  .  *  .  *  .  *  .  o   )
  | /'-.___________________.----'
  |/          \|      \|
`),
  },
  // 31 Manta
  {
    name: 'Manta',
    anim: 'frames',
    frames: [
      A(String.raw`
 '-._                      _.-'
     '-._    _.--._    _.-'
         '-.(  ..  ).-'
            '------'---------------
`),
      A(String.raw`

  ----.__   _.--._   __.----
         '-(  ..  )-'
            '------'---------------
`),
      A(String.raw`

            _.--._
   ___.---(  ..  )---.___
 .'          '------'      '.-----------
`),
      A(String.raw`

  ----.__   _.--._   __.----
         '-(  ..  )-'
            '------'---------------
`),
    ],
  },
  // 32 Eagle ray
  {
    name: 'Eagle ray',
    anim: 'frames',
    frames: [
      A(String.raw`
  \.                   ./
   '-.   . . . . .   .-'
      '-( . : . : )-'
         '-.___.-'o===-----------
`),
      A(String.raw`

   '--._ . . . . . _.--'
        '( . : . : )'
         '-.___.-'o===-----------
`),
      A(String.raw`

       _ . . . . . _
  ___.-( . : . : )-.___
 '       '-.___.-'o===-----------
`),
      A(String.raw`

   '--._ . . . . . _.--'
        '( . : . : )'
         '-.___.-'o===-----------
`),
    ],
  },
  // 33 Hawksbill turtle
  {
    name: 'Hawksbill turtle',
    anim: 'frames',
    frames: [
      A(String.raw`
         ___      __
     _.-'/_\'-._ /_/
  <=/  \_/ \_/  \=.__
    \  /_\_/_\  /  ('>
     '-._____.-'\
         \_\     \_\
`),
      A(String.raw`
         ___
     _.-'/_\'-._   __
  <=/  \_/ \_/  \=//_
    \  /_\_/_\  / ('>
     '-._____.-'\\_
          \\     '-\
`),
    ],
  },
  // 34 Green turtle
  {
    name: 'Green turtle',
    anim: 'frames',
    frames: [
      A(String.raw`
          ____      ___
     _.--'_  _'--._/__/
  <=/  /_ \/ _\  \=.___
    \  \__/\__/  /   (_o>
     '--.____.--'\
           \__\   \__\
`),
      A(String.raw`
          ____
     _.--'_  _'--._   ___
  <=/  /_ \/ _\  \=.//__
    \  \__/\__/  /  (_o>
     '--.____.--'\\__
           \\     '--\
`),
    ],
  },
  // 35 Bottlenose dolphin
  {
    name: 'Bottlenose dolphin',
    anim: 'fluke',
    from: 6,
    frames: one(String.raw`
                 __
              _.-' |
  \\      _.-'      '--.____
   >====-'                 o '-.___
  //      '-.____    ___.-----'
                 \  /
                  ''
`),
  },
  // 36 Humpback whale
  {
    name: 'Humpback whale',
    anim: 'fluke',
    from: 7,
    frames: one(String.raw`
                       ___
  \\        ___.---''''   ''''---.___
   \\__.--''                          ''-.
   //  ''--.__                      o    )
  //          ''--.__  ||||||||||||_____/
                     \\
                      \\___
`),
  },
  // 37 Orca
  {
    name: 'Orca',
    anim: 'fluke',
    from: 6,
    frames: one(String.raw`
                  |\
                  | \
  \\       ___.---'  '---.___
   >====--'  ####          (#) '-.
  //      '-.____######_____.---'
                  \ \
                   ''
`),
  },
  // 38 White dolphin
  {
    name: 'White dolphin',
    anim: 'fluke',
    from: 6,
    frames: one(String.raw`
               _
            _.' )
  \\     .-'     '-.____
   >===-'              o'--.__
  //     '-.___   __.-----'
               \ /
`),
  },
  // 39 Blue whale
  {
    name: 'Blue whale',
    anim: 'fluke',
    from: 8,
    frames: one(String.raw`
                                    ,
  \\          ____.-------''''''''''|''''---.___
   \\___.--''' .   .   .   .   .   .   .   .   ''-.
   //   ''--.__ .   .   .   .   .   .   .   o      )
  //           ''--.______________===============-'
                          \_\
`),
  },
  // 40 Fin whale
  {
    name: 'Fin whale',
    anim: 'fluke',
    from: 7,
    frames: one(String.raw`
                           /|
  \\        ___.------'''-' '----.__
   \\__.--''                       ''-.
   //  ''--.__                   o     )
  //          ''--._________=========='
                       \_\
`),
  },
  // 41 Sea lion
  {
    name: 'Sea lion',
    anim: 'frames',
    frames: [
      A(String.raw`
                         _
  _       ___.------.__ / )
  \'-.--''              '' o\
   >                        _=-
  /.-'--.____________.---'
               \__\
`),
      A(String.raw`
                         _
  _       ___.------.__ / )
  \'-.--''              '' o\
   >                        _=-
  /.-'--.______________.--'
               //
              '-'
`),
    ],
  },
  // 42 Manatee
  {
    name: 'Manatee',
    anim: 'fluke',
    from: 8,
    frames: one(String.raw`
         ___.------------.___
   .--.-'                    '-.
  (    )                    o  :)
   '--'-._              __.---'
          '----.______.'\\
                         ''
`),
  },
  // 43 Narwhal
  {
    name: 'Narwhal',
    anim: 'fluke',
    from: 6,
    frames: one(String.raw`
  \\        ___.------.___
   \\__.--'' .  :  .  :   '-.
   //  ''--.__ :  .  :  o    )------------------
  //          ''--.______.--'
                   \_\
`),
  },
  // 44 Sea otter
  {
    name: 'Sea otter',
    anim: 'frames',
    frames: [
      A(String.raw`
              ,-.  .-.
       ___.--( ' )( o")
  ~~~~(  ~  ~ '-'~ \_v/ ~~~~
       '~-~-~-~-~-~-~'
         U          U
`),
      A(String.raw`
              ,-.  .-.
       ___.--( ' )( o")
  ~~~~(  ~  ~ '-'~ \_v/ ~~~~
       '~-~-~-~-~-~-~'
        \U          U/
`),
    ],
  },
  // 45 Penguin
  {
    name: 'Penguin',
    anim: 'frames',
    frames: [
      A(String.raw`
        ___
      .'o  '>
     /  _ \
    /  / \ |\
   |  |   | \
    \  \_/ /
     '.___.'
      ^   ^
`),
      A(String.raw`
        ___
      .'o  '>
     /  _ \
    /| / \ |
   / |  |  |
    \  \_/ /
     '.___.'
      ^   ^
`),
    ],
  },
  // 46 Moon jelly
  {
    name: 'Moon jelly',
    anim: 'sway',
    from: 4,
    frames: [
      A(String.raw`
      _.-----._
    .'  o   o  '.
   /  o  .-.  o  \
   '-.,_(   )_,.-'
     ( ( ) ) ( )
      ) ) ( ( (
     ( (   ) ) )
      )     ( (
`),
      A(String.raw`
       _.---._
     .' o   o '.
    ( o  .-.  o )
     '-,(   ),-'
      ( ( ) ( )
       ) ) ( (
      ( (   ) )
       )     (
`),
    ],
    alt: {
      contract: A(String.raw`
       .---.
     .'o . o'.
     (o (_) o)
      '-...-'
       ((()))
        )()(
`),
    },
  },
  // 47 Sea nettle
  {
    name: 'Sea nettle',
    anim: 'sway',
    from: 3,
    frames: [
      A(String.raw`
      _.=====._
    .'=========''.
   /_=_=_=_=_=_=_\
     ;  ;  ;  ;  ;
     |  :  |  :  |
     ;  |  ;  |  ;
     :  ;  :  ;  :
     |  :  |  :  |
     ;     ;     ;
`),
      A(String.raw`
       _.===._
     .'=======''.
    (_=_=_=_=_=_)
      ;  ;  ;  ;
      |  :  |  :
      ;  |  ;  |
      :  ;  :  ;
      |  :  |  :
      ;     ;
`),
    ],
  },
  // 48 Compass jelly
  {
    name: 'Compass jelly',
    anim: 'sway',
    from: 4,
    frames: [
      A(String.raw`
      _.--^--._
    .' \  |  / '.
   /--- (   ) ---\
   '-./  \|/  \.-'
      )  ) (  (
     (  (   )  )
      )  )     (
     (         )
`),
      A(String.raw`
       _.-^-._
     .'\  |  /'.
    (--- ( ) ---)
     '-./ | \.-'
       ) ) ( (
      ( (   ) )
       ) )   (
`),
    ],
  },
  // 49 Trailing jelly
  {
    name: 'Trailing jelly',
    anim: 'sway',
    amp: 2,
    from: 3,
    frames: [
      A(String.raw`
     _.-""-._
   .'  ::::  '.
  (__.-""""-.__)
    ( ) ( ) ( )
     ) ) ( ( )
    ( (   ) ) (
     )     ( ( )
    (       )   (
     )     (     )
    (       )   (
`),
      A(String.raw`
      _.--._
    .' :::: '.
   (_.-""""-._)
     ( ) ( ) (
      ) ) ( (
     ( (   ) )
      )     ( (
     (       )
      )     (
     (       )
`),
    ],
  },
  // 50 Seahorse
  {
    name: 'Seahorse',
    anim: 'sway',
    amp: 0.6,
    from: 5,
    frames: one(String.raw`
      _.-.
    (( o \___
     \'.  ___\
     /''')
    ( {{( <
     \{{{ \
      |{{{ )
      /{{ /
      \  (_)
       '--'
`),
  },
  // 51 Leafy sea dragon
  {
    name: 'Leafy sea dragon',
    anim: 'sway',
    from: 0,
    frames: one(String.raw`
     %%    %%
   %% \ __/ %%   _.-.
      ( ;; )_.-'  o '======
   %%-( ;;; ;;  _.-'
      ( ;; ) %%'
   %% /    \  %%
     %%  )  %%
       %%(%%
         )  %%
       %%
`),
  },
  // 52 Squid
  {
    name: 'Squid',
    anim: 'wave',
    from: 0,
    frames: one(String.raw`
  ~~~~~~~~~~_______
  ~~~~~~~~~/ (O)   ''--.__
  ~~~~~~~~<      : : : :  >>
  ~~~~~~~~~\_(O)____.--''
`),
  },
  // 53 Octopus
  {
    name: 'Octopus',
    anim: 'sway',
    amp: 1.5,
    from: 4,
    frames: [
      A(String.raw`
        .----.
      .'      '.
     (  O    O  )
      '.  __  .'
    __.' (  ) '.__
   (  .-'/||\'-.  )
    ) )  ) )( ( ( (
   ( (  ( (  ) ) ) )
    '-'  '-  '-' '-'
`),
      A(String.raw`
        .----.
      .'      '.
     (  O    O  )
      '.  __  .'
     _.' (  ) '._
    ( .-'/||\'-. )
   ( (  ( (  ) ) )
    ) )  ) )( ( (
   '-'  '-'  '- '-'
`),
    ],
  },
  // 54 Krill
  {
    name: 'Krill',
    anim: 'legs',
    frames: [
      A(String.raw`
  ___.,--._
 =__.-:::::o=---
     ////\\
`),
      A(String.raw`
  ___.,--._
 =__.-:::::o=---
     \\\\//
`),
    ],
  },
  // 55 Glass prawn
  {
    name: 'Glass prawn',
    anim: 'legs',
    frames: [
      A(String.raw`
       _.-~~~-.______----
  <\_.' : : : :  o )-----
  </ '-.____.__.-'
        |/|/|/|/
`),
      A(String.raw`
       _.-~~~-.______----
  <\_.' : : : :  o )-----
  </ '-.____.__.-'
        \|\|\|\|
`),
    ],
  },
  // 56 Lobster
  {
    name: 'Lobster',
    anim: 'legs',
    frames: [
      A(String.raw`
                       __
   _               ___/ <
  < \__.=========-(     >--.__--
   \/  [][][][]=(o)>___/ <
       /\/\/\/\        \__
`),
      A(String.raw`
                       __
   _               ___/ <
  < \__.=========-(     >--.__--
   \/  [][][][]=(o)>___/ <
       \/\/\/\/        \__
`),
    ],
  },
  // 57 Shore crab
  {
    name: 'Shore crab',
    anim: 'legs',
    frames: [
      A(String.raw`
    ,,      o  o      ,,
   (  )    _|__|_    (  )
    \ \__.'      '.__/ /
     '-(            )-'
       /'-.______.-'\
      /  /  |  |  \  \
`),
      A(String.raw`
    ,,      o  o      ,,
   (  )    _|__|_    (  )
    \ \__.'      '.__/ /
     '-(            )-'
       /'-.______.-'\
       \  \ |  | /  /
`),
    ],
  },
  // 58 Ribbon eel
  {
    name: 'Ribbon eel',
    anim: 'wave',
    amp: 1.5,
    frames: one(String.raw`
  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~=(o<=
`),
  },
  // 59 Moray
  {
    name: 'Moray',
    anim: 'wave',
    frames: one(String.raw`
   _.-------------------------._
  (_.:.:.:.:.:.:.:.:.:.:.:.:.:  o\
    '-------------------------\vv>
`),
  },
  // 60 Garden eel
  {
    name: 'Garden eel',
    anim: 'reed',
    frames: one(String.raw`
     o)
    (|
     )
    (
     )
    (
     )
  .:;:.
`),
  },
  // 61 Lamprey
  {
    name: 'Lamprey',
    anim: 'wave',
    frames: one(String.raw`
   _______________________________
  <_ . . . . . . o o o o o o o   (@)
`),
  },
  // 62 Bell jelly
  {
    name: 'Bell jelly',
    anim: 'sway',
    from: 4,
    frames: [
      A(String.raw`
       .-""-.
     .'      '.
    /   .''.   \
    |  (    )  |
    '._ '--' _.'
     | | || | |
     ( ) )( ( )
      ) (  ) (
`),
      A(String.raw`
       .-""-.
      /      \
     /  .''.  \
    (  (    )  )
     '._'--'_.'
      | |||| |
      ( )()( )
       ) () (
`),
    ],
  },
  // 63 Thimble jelly
  {
    name: 'Thimble jelly',
    anim: 'sway',
    from: 3,
    frames: [
      A(String.raw`
     ._.
   .' : '.
  ( : . : )
   '.,,,.'
    ;;;;;
     ; ;
`),
      A(String.raw`
     ._.
    / : \
   (: . :)
    ',,,'
    ;;;;;
    ; ; ;
`),
    ],
  },
  // 64 Lantern jelly
  {
    name: 'Lantern jelly',
    anim: 'sway',
    from: 4,
    frames: one(String.raw`
       _.--._
     .' *  * '.
    ( *  ()  * )
    |'-.,__,.-'|
    \  *    *  /
     '--____--'
        :  :
        ;  ;
`),
  },
  // 65 Sea star
  {
    name: 'Sea star',
    anim: 'frames',
    frames: [
      A(String.raw`
        /\
  _____/  \_____
  \  .  **  .  /
   '.   **   .'
   /   .''.   \
  /__.'    '.__\
`),
      A(String.raw`
        /\
  ____ /  \ ____
  \  .  **  .  /
   '.   **   .'
   /   .''.   \
   \_.'    '._/
`),
    ],
  },
  // 66 Nautilus
  {
    name: 'Nautilus',
    anim: 'sway',
    amp: 0.6,
    from: 2,
    frames: one(String.raw`
      .-""""""-.
    .'.-"""-.   '.
   / / .-. ) )  o ;=-
  | | ( @ ) ) )  /=-
   \ \ '-' / ' /==-
    '.'---' .-'=-
      '----'
`),
  },
  // 67 Scallop
  {
    name: 'Scallop',
    anim: 'frames',
    frames: [
      A(String.raw`
     _.-\|||||/-._
   .' |||||||||| '.
  /_||_||_||_||_||_\
  o o o o o o o o o
  \_||_||_||_||_||_/
     '-.______.-'
`),
      A(String.raw`


     _.-\|||||/-._
   .' |||||||||| '.
  /_||_||_||_||_||_\
  '-.____________.-'
`),
    ],
  },
  // 68 Tadpole
  {
    name: 'Tadpole',
    anim: 'wave',
    amp: 1.2,
    frames: one(String.raw`
            __
  ~~~~~~~~-(o )
            ''
`),
  },
  // 69 Cuttlefish
  {
    name: 'Cuttlefish',
    anim: 'frames',
    frames: [
      A(String.raw`
   ~~~~~.------------.
  ~~~~.'  ~  ~  ~  ~ '.(O)
  ~~~<  ~  ~  ~  ~  ~  ==<<<
  ~~~~'.  ~  ~  ~  ~ .'(O)
   ~~~~~'------------'
`),
      A(String.raw`
   ~~~~~.------------.
  ~~~~.' ~  ~  ~  ~  '.(O)
  ~~~< ~  ~  ~  ~  ~   =<<<<
  ~~~~'. ~  ~  ~  ~  .'(O)
   ~~~~~'------------'
`),
    ],
  },
  // 70 Spotted puffer
  {
    name: 'Spotted puffer',
    anim: 'tail',
    frames: one(String.raw`
       .----.
  |\.'  . . o'.
  | > . . . . :)
  |/'. . . . .'
      '----'
`),
    alt: {
      puff: A(String.raw`
       \ | | | /
     \ .-------. /
   -.'  . . .  o'.-
  |\  . . . . . .  :)
  |/  . . . . . . .'
   -'. . . . . . .'-
     / '-------' \
       / | | | \
`),
    },
  },
  // 71 Zebra angelfish
  {
    name: 'Zebra angelfish',
    anim: 'tail',
    frames: one(String.raw`
         /|
        / |
     .-'| | |'-.
 |\<  | | | | | o>
 |/ '-| | | | .-'
        \ |
         \|
`),
  },
  // 72 Striped marlin
  {
    name: 'Striped marlin',
    anim: 'tail',
    frames: one(String.raw`
            /|\
  \\    _.-'|||'---.__
   >>=<  |  |  |  |  o >=========
  //    '--.______.--'
             \/
`),
  },
  // 73 Needlefish
  {
    name: 'Needlefish',
    anim: 'tail',
    frames: one(String.raw`
 |\_____________________________
 |/-----------------------o====-
`),
  },
  // 74 Tiger barb
  {
    name: 'Tiger barb',
    anim: 'tail',
    frames: one(String.raw`
     .-"-"-.
 |\.' | | | o'.
 |/'. | | | .'
     '-"-"-'
`),
  },
  // 75 Pencilfish
  {
    name: 'Pencilfish',
    anim: 'tail',
    frames: one(String.raw`
 >-=============o-
`),
  },
  // 76 Spotted dace
  {
    name: 'Spotted dace',
    anim: 'tail',
    frames: one(String.raw`
      __.---.__
  |\.' . : . : o'.
  |/'-.________.-'
`),
  },
  // 77 Longfin angelfish
  {
    name: 'Longfin angelfish',
    anim: 'tail',
    amp: 1.5,
    frames: one(String.raw`
        /\
       /  \
      / .-.\
  ~~~<|( | o>
      \ '-'/
       \  /
        \/
        ||
        ''
`),
  },
  // 78 Striped discus
  {
    name: 'Striped discus',
    anim: 'tail',
    frames: one(String.raw`
       .-""""-.
     .' ) ) ) '.
 |\<| ) ) ) ) o |
 |/ '. ) ) ) .'
       '-....-'
`),
  },
  // 79 Spotted sunfish
  {
    name: 'Spotted sunfish',
    anim: 'tail',
    frames: one(String.raw`
       _.---._
  |\ .' * . * '.
  | >  . * . * o)
  |/ '. * . * .'
       '-----'
`),
  },
];

export const ASCII_SPECIES_COUNT = ARTS.length;

const MIRROR: Record<string, string> = {
  '<': '>',
  '>': '<',
  '/': '\\',
  '\\': '/',
  '(': ')',
  ')': '(',
  '[': ']',
  ']': '[',
  '{': '}',
  '}': '{',
  d: 'b',
  b: 'd',
  p: 'q',
  q: 'p',
};

/** Mirror ASCII rows so a right-facing creature faces left. */
export function mirrorRows(rows: string[]): string[] {
  return rows.map((r) =>
    r
      .split('')
      .reverse()
      .map((c) => MIRROR[c] ?? c)
      .join(''),
  );
}

export function artSize(sp: number): { cols: number; rows: number } {
  const art = ARTS[sp];
  let cols = 0;
  let rows = 0;
  const all = [...art.frames, ...Object.values(art.alt ?? {})];
  for (const f of all) {
    rows = Math.max(rows, f.length);
    for (const l of f) cols = Math.max(cols, l.length);
  }
  return { cols, rows };
}
