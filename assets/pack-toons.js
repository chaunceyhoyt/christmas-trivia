/* Theme pack: Animation. Same round lineup as Movie Night (minus the picture/sound/video rounds).
   Rows: [tough, question, answer, [three wrong answers], fun fact]. Name That Year rows: [tough, title, year, fun fact]. */
(() => {
  const R = window.ROUNDS, theme = "toons";
  const add = (meta, rows) => {
    const r = Object.assign({ theme }, meta);
    r.tough = rows.map(x => x[0]).join("");
    r.qs = rows.map(x => r.years ? [x[1], x[2], [], x[3] || ""] : x.slice(1));
    R.push(r);
  };
  const tag = arr => arr.map(x => Object.assign({ theme }, x));

add({id:"tn-disney",kind:"feature",title:"Disney Classics",sub:"Hand-drawn favorites from Snow White to Tarzan"},[
[1,"In Cinderella, what does the pumpkin turn into?","A carriage",["A horse","A castle","A gown"],"It turns back at midnight."],
[1,"In The Little Mermaid, what’s the name of Ariel’s fish friend?","Flounder",["Sebastian","Scuttle","Nemo"],"Sebastian is the crab, Scuttle the seagull."],
[1,"In Snow White, how many dwarfs are there?","Seven",["Five","Six","Eight"],"Doc, Grumpy, Happy, Sleepy, Bashful, Sneezy and Dopey."],
[2,"In Dumbo, what makes Dumbo believe he can fly?","A “magic” feather",["A magic hat","A balloon","Fairy dust"],"He could fly all along."],
[1,"In Pinocchio, what happens when Pinocchio lies?","His nose grows",["His ears grow","He shrinks","He turns green"],"Jiminy Cricket is his conscience."],
[2,"In Bambi, what’s the name of Bambi’s rabbit friend?","Thumper",["Flower","Hopper","Bugsy"],"Flower is the skunk."],
[2,"In The Jungle Book, what kind of animal is Baloo?","A bear",["A panther","A tiger","An ape"],"Bagheera is the panther."],
[2,"In Sleeping Beauty, what does Aurora prick her finger on?","A spinning wheel",["A rose","A needle","A sword"],"Maleficent cursed her as a baby."],
[2,"In 101 Dalmatians, who wants to make a coat out of the puppies?","Cruella de Vil",["Ursula","Maleficent","Madame Medusa"],"Her name sounds like “cruel devil.”"],
[2,"In Aladdin, what does Aladdin wish for first?","To be a prince",["To be free","Gold","To marry Jasmine"],"He becomes Prince Ali."],
[2,"In The Lion King, what does “Hakuna Matata” mean?","No worries",["Be happy","Good morning","Let’s eat"],"It’s Swahili."],
[2,"In Lady and the Tramp, what dish do they share?","Spaghetti and meatballs",["Pizza","Hot dogs","Lasagna"],"Walt Disney almost cut the scene."],
[2,"In Hercules, who is the god of the underworld?","Hades",["Zeus","Ares","Pain"],"James Woods voices him."],
[2,"In Robin Hood (1973), what animal is Robin Hood?","A fox",["A wolf","A lion","A bear"],"Little John is a bear."],
[3,"In Mulan, what’s the name of the dragon who helps her?","Mushu",["Cri-Kee","Khan","Shan Yu"],"Eddie Murphy voices him. Cri-Kee is the lucky cricket."],
[2,"Who wrote and sang the songs in Tarzan?","Phil Collins",["Elton John","Sting","Billy Joel"],"He recorded them in five languages."]
]);

add({id:"tn-pixar",kind:"feature",title:"Pixar Perfect",sub:"Toys, monsters, fish and feelings"},[
[1,"In Finding Nemo, what kind of fish is Dory?","A blue tang",["A clownfish","A goldfish","An angelfish"],"Ellen DeGeneres voices her."],
[1,"In Monsters, Inc., what powers the city at the start of the movie?","Screams",["Laughs","Electricity","Candy"],"By the end, laughs work even better."],
[2,"In Cars, what number is Lightning McQueen?","95",["43","86","1"],"It honors 1995, the year Toy Story came out."],
[1,"In Up, how does Carl lift his house into the sky?","Balloons",["A rocket","A crane","A blimp"],"Over 10,000 balloons, according to Pixar."],
[2,"In Ratatouille, what’s the rat chef’s name?","Remy",["Emile","Linguini","Gusteau"],"Emile is his brother."],
[2,"In Inside Out, which emotion is blue?","Sadness",["Fear","Disgust","Joy"],"Fear is purple, Disgust is green."],
[2,"In Coco, what instrument does Miguel want to play?","Guitar",["Trumpet","Piano","Violin"],"His family has banned music."],
[2,"In Brave, what does Merida’s mom turn into?","A bear",["A wolf","A horse","A bird"],"Thanks to a witch’s cake."],
[2,"In A Bug’s Life, what’s the name of the grasshopper gang leader?","Hopper",["Flik","Molt","Dim"],"Kevin Spacey voiced him."],
[2,"In Toy Story 2, what’s the name of the yodeling cowgirl?","Jessie",["Bo Peep","Annie","Sally"],"Her song “When She Loved Me” makes everybody cry."],
[2,"In Luca, what are Luca and Alberto secretly?","Sea monsters",["Mermaids","Fish","Ghosts"],"They turn human when they’re dry."],
[2,"In Turning Red, what does Mei turn into?","A red panda",["A fox","A bear","A dragon"],"It happens when she gets too emotional."],
[2,"In Soul, what’s Joe’s dream job?","Jazz musician",["Teacher","Chef","Astronaut"],"He teaches middle school band."],
[2,"In Elemental, what element is Ember?","Fire",["Water","Air","Earth"],"Wade is water."],
[3,"What was Pixar’s very first feature film?","Toy Story",["A Bug’s Life","Monsters, Inc.","Cars"],"It was the first fully computer-animated movie ever."],
[3,"What’s the name of the lamp in Pixar’s logo?","Luxo Jr.",["Lumière","Lampy","Pixie"],"He starred in a 1986 short film."]
]);

add({id:"tn-dreamworks",kind:"feature",title:"DreamWorks & Friends",sub:"Ogres, dragons, pandas and Minions"},[
[1,"What color is Shrek?","Green",["Blue","Gray","Brown"],"Mike Myers voices him."],
[1,"Who is Shrek’s talking sidekick?","Donkey",["Puss in Boots","Gingy","Pinocchio"],"Eddie Murphy voices him."],
[1,"In Despicable Me, what are Gru’s little yellow helpers called?","Minions",["Gremlins","Smurfs","Oompa Loompas"],"They speak a mash-up of languages."],
[2,"In Madagascar, what kind of animal is Alex?","A lion",["A zebra","A hippo","A giraffe"],"Ben Stiller voices him."],
[2,"In Madagascar, which animals act like a secret commando team?","The penguins",["The lemurs","The monkeys","The chimps"],"Skipper, Kowalski, Rico and Private."],
[2,"In How to Train Your Dragon, what’s the name of Hiccup’s dragon?","Toothless",["Stormfly","Hookfang","Meatlug"],"He’s a Night Fury."],
[2,"In Kung Fu Panda, who trains Po?","Master Shifu",["Tigress","Tai Lung","Mantis"],"Dustin Hoffman voices him."],
[2,"In Kung Fu Panda, what does Po’s dad cook?","Noodle soup",["Dumplings","Fried rice","Pizza"],"His dad, Mr. Ping, is a goose."],
[2,"In Trolls, who is the grumpy troll?","Branch",["Poppy","Biggie","Cooper"],"Justin Timberlake voices him."],
[2,"In Ice Age, what is Scrat always chasing?","An acorn",["A pine cone","A banana","A snowball"],"He’s a saber-toothed squirrel."],
[2,"In The Boss Baby, who voices the baby?","Alec Baldwin",["Will Ferrell","Kevin Hart","Steve Carell"],"Steve Carell voices Gru."],
[2,"In Shrek 2, what’s the name of Fiona’s home kingdom?","Far Far Away",["Duloc","Fairy Godland","Dreamland"],"Duloc is Lord Farquaad’s kingdom."],
[2,"In Puss in Boots: The Last Wish, how many lives does Puss have left at the start?","One",["Two","Three","Nine"],"He’s used up eight."],
[2,"In Sing, what kind of animal is Buster Moon?","A koala",["A pig","A mouse","A gorilla"],"Matthew McConaughey voices him."],
[2,"In The Wild Robot, what’s the robot’s name?","Roz",["Eve","Baymax","Kit"],"Lupita Nyong’o voices her."],
[3,"In Shrek, who is the tiny ruler of Duloc?","Lord Farquaad",["Prince Charming","King Harold","Rumpelstiltskin"],"John Lithgow voices him."]
]);

add({id:"tn-princess",kind:"feature",title:"The Royal Court",sub:"Princesses, queens and magical families"},[
[1,"Which princess has very long magic hair?","Rapunzel",["Belle","Aurora","Elsa"],"It glows when she sings."],
[1,"In Frozen, who has ice powers?","Elsa",["Anna","Kristoff","Hans"],"“Let It Go” won an Oscar."],
[1,"Which princess loves books more than anything?","Belle",["Jasmine","Ariel","Snow White"],"The Beast gives her a giant library."],
[2,"What is Jasmine’s pet tiger named?","Rajah",["Abu","Shere Khan","Iago"],"Abu is Aladdin’s monkey."],
[2,"In The Princess and the Frog, what does Tiana dream of opening?","A restaurant",["A bakery","A school","A dress shop"],"It’s set in New Orleans."],
[2,"Which princess sails across the ocean with a demigod?","Moana",["Pocahontas","Raya","Ariel"],"Dwayne Johnson voices Maui."],
[2,"In Tangled, what’s the name of Rapunzel’s chameleon?","Pascal",["Maximus","Flynn","Pierre"],"Maximus is the horse."],
[2,"In Brave, what is Merida great at?","Archery",["Sword fighting","Singing","Horse racing"],"She wins her own hand in marriage."],
[2,"What does Ariel trade to become human?","Her voice",["Her tail","Her crown","Her shell collection"],"Ursula keeps it in a shell necklace."],
[2,"In Frozen, what’s Anna and Elsa’s kingdom called?","Arendelle",["Corona","Agrabah","Atlantica"],"It’s based on Norway."],
[2,"Who are the three good fairies in Sleeping Beauty?","Flora, Fauna and Merryweather",["Faith, Hope and Charity","Daisy, Rose and Lily","Snow, Frost and Ice"],"They argue about pink or blue for her dress."],
[2,"In Wish (2023), who makes a wish on a star?","Asha",["Mirabel","Raya","Moana"],"Ariana DeBose voices her."],
[2,"In Encanto, which family member “we don’t talk about”?","Bruno",["Mirabel","Luisa","Isabela"],"No, no, no!"],
[2,"In Raya and the Last Dragon, what’s the dragon’s name?","Sisu",["Mushu","Toothless","Shenron"],"Awkwafina voices her."],
[3,"Who was the first Disney princess?","Snow White",["Cinderella","Aurora","Belle"],"Her movie came out in 1937."]
]);

add({id:"tn-sidekicks",kind:"feature",title:"Sidekicks & Scoundrels",sub:"Best friends and baddies"},[
[1,"In Frozen, which snowman loves warm hugs?","Olaf",["Marshmallow","Sven","Frosty"],"Josh Gad voices him."],
[1,"In Aladdin, what’s the name of Aladdin’s monkey?","Abu",["Rajah","Iago","Meeko"],"Iago is Jafar’s parrot."],
[1,"In The Little Mermaid, which sea witch steals Ariel’s voice?","Ursula",["Maleficent","Cruella","Yzma"],"She was inspired by the drag queen Divine."],
[1,"In The Lion King, who is Simba’s evil uncle?","Scar",["Mufasa","Rafiki","Shenzi"],"Jeremy Irons voices him."],
[1,"In Peter Pan, what’s the name of the fairy?","Tinker Bell",["Wendy","Silvermist","Fauna"],"She became Disney’s mascot."],
[2,"In Tangled, what’s the palace horse’s name?","Maximus",["Pascal","Philippe","Samson"],"Philippe is Belle’s horse."],
[2,"In Beauty and the Beast, which candlestick sings “Be Our Guest”?","Lumière",["Cogsworth","Chip","Gaston"],"Cogsworth is the clock."],
[2,"In Mulan, who is the leader of the Huns?","Shan Yu",["Jafar","Shang","Chi Fu"],"His falcon is named Hayabusa."],
[2,"In Pocahontas, what’s the name of her raccoon?","Meeko",["Flit","Percy","Rocket"],"Flit is the hummingbird."],
[2,"In Moana, what is Maui’s magic weapon?","A giant fishhook",["A trident","An oar","A spear"],"He uses it to shape-shift."],
[2,"In Tangled, who keeps Rapunzel locked in a tower?","Mother Gothel",["Maleficent","Lady Tremaine","Yzma"],"She wants Rapunzel’s magic hair."],
[2,"In The Emperor’s New Groove, what does Kuzco turn into?","A llama",["A frog","A goat","A pig"],"“Wrong lever!”"],
[2,"In Toy Story, who is Buzz Lightyear’s evil emperor enemy?","Zurg",["Lotso","Stinky Pete","Sid"],"He reveals he’s Buzz’s father in Toy Story 2."],
[2,"What are the names of Hades’ two little demons in Hercules?","Pain and Panic",["Fear and Doubt","Rage and Gloom","Fire and Brimstone"],"Bobcat Goldthwait voices Pain."],
[3,"In The Emperor’s New Groove, what’s the name of Yzma’s strong helper?","Kronk",["Pacha","Gaston","LeFou"],"Patrick Warburton voices him."]
]);

add({id:"tn-saturday",kind:"feature",title:"Saturday Morning Cartoons",sub:"Pour the cereal and grab the remote"},[
[1,"Where does SpongeBob live?","In a pineapple",["In a rock","In a shell","In a coconut"],"Under the sea, of course."],
[1,"Who says “What’s up, Doc?”","Bugs Bunny",["Daffy Duck","Porky Pig","Elmer Fudd"],"Mel Blanc voiced him."],
[1,"In Tom and Jerry, which one is the cat?","Tom",["Jerry","Both","Neither"],"Jerry is the mouse."],
[1,"What color are the Smurfs?","Blue",["Green","Purple","Red"],"They’re “three apples high.”"],
[1,"Who lives under a rock next to SpongeBob?","Patrick Star",["Squidward","Mr. Krabs","Plankton"],"Squidward lives in an Easter Island head."],
[2,"What breed of dog is Scooby-Doo?","A Great Dane",["A beagle","A bulldog","A poodle"],"He first appeared in 1969."],
[2,"What snack does Shaggy share with Scooby?","Scooby Snacks",["Doggy Donuts","Bone Bites","Mystery Munchies"],"They’ll do anything for one."],
[2,"What’s the name of the Flintstones’ pet dinosaur?","Dino",["Rex","Spike","Bamm-Bamm"],"Bamm-Bamm is the Rubbles’ son."],
[2,"Which company makes all of Wile E. Coyote’s gadgets?","Acme",["Ajax","Wayne Enterprises","Spacely Sprockets"],"Spacely Sprockets is where George Jetson works."],
[2,"Where does SpongeBob work?","The Krusty Krab",["The Chum Bucket","Goofy Goober’s","Weenie Hut Jr’s"],"Plankton runs the Chum Bucket."],
[2,"In Rugrats, who is the bossy three-year-old?","Angelica",["Susie","Lil","Phil"],"“You dumb babies!”"],
[2,"Who is Fred Flintstone’s best friend?","Barney Rubble",["Mr. Slate","Dino","George Jetson"],"They live next door in Bedrock."],
[2,"What’s the name of the Jetsons’ robot maid?","Rosie",["Robbie","Daisy","Bessie"],"She has a Brooklyn accent."],
[2,"In Hey Arnold!, what shape is Arnold’s head?","A football",["A triangle","A square","A peanut"],"Helga calls him “Football Head.”"],
[2,"What’s the name of the Scooby gang’s van?","The Mystery Machine",["The Mystery Mobile","The Groovy Van","The Snack Wagon"],"Fred usually drives."],
[3,"Which Looney Tunes character says “Sufferin’ succotash!”?","Sylvester",["Daffy Duck","Foghorn Leghorn","Yosemite Sam"],"He’s always after Tweety."]
]);

add({id:"tn-primetime",kind:"feature",title:"Prime Time Toons",sub:"Springfield, Bluey and the best TV cartoons"},[
[1,"What town do the Simpsons live in?","Springfield",["Shelbyville","Quahog","Arlen"],"Nobody knows which state it’s in."],
[1,"What does Homer Simpson say when he messes up?","“D’oh!”",["“Ay caramba!”","“Eat my shorts!”","“Excellent!”"],"It’s in the Oxford English Dictionary."],
[1,"What color is Marge Simpson’s hair?","Blue",["Purple","Green","Red"],"It hides a few surprises."],
[2,"In Bluey, what kind of dog is Bluey?","A Blue Heeler",["A Border Collie","A Corgi","A Kelpie"],"Her sister Bingo is a Red Heeler."],
[2,"In Bluey, what’s the name of Bluey’s little sister?","Bingo",["Muffin","Socks","Coco"],"Muffin and Socks are their cousins."],
[2,"In Phineas and Ferb, what is Perry the Platypus secretly?","A secret agent",["A superhero","A robot","An alien"],"He’s Agent P."],
[2,"In Phineas and Ferb, who is Perry’s evil nemesis?","Dr. Doofenshmirtz",["Major Monogram","Candace","Buford"],"His evil company is Doofenshmirtz Evil Incorporated."],
[2,"In Avatar: The Last Airbender, what’s the name of Aang’s flying bison?","Appa",["Momo","Naga","Pabu"],"Momo is the lemur."],
[2,"What’s the name of the Simpsons’ bartender?","Moe",["Barney","Apu","Otto"],"Moe’s Tavern."],
[2,"In Gravity Falls, what are the twins’ names?","Dipper and Mabel",["Phineas and Ferb","Fred and George","Max and Ruby"],"They spend the summer with Grunkle Stan."],
[2,"In Bob’s Burgers, which kid always wears bunny ears?","Louise",["Tina","Gene","Linda"],"Nobody knows what’s under them."],
[2,"Who is Homer Simpson’s boss?","Mr. Burns",["Mr. Smithers","Ned Flanders","Principal Skinner"],"“Excellent.”"],
[2,"How many fingers do Simpsons characters have on each hand?","Four",["Five","Three","Six"],"Except God, who has five."],
[3,"In King of the Hill, what does Hank Hill sell?","Propane and propane accessories",["Hardware","Cars","Lawn mowers"],"He works at Strickland Propane."],
[3,"In what year did The Simpsons get its own TV show?","1989",["1987","1992","1995"],"It started as short clips on The Tracey Ullman Show in 1987."]
]);

add({id:"tn-world",kind:"feature",title:"Anime & Beyond",sub:"Ghibli, Pokémon and stop-motion magic"},[
[1,"What type of Pokémon is Pikachu?","Electric",["Fire","Water","Grass"],"Pika means “sparkle” and chu means “squeak” in Japanese."],
[1,"Who is Pikachu’s trainer in the cartoon?","Ash Ketchum",["Brock","Misty","Gary Oak"],"His goal: “Gotta catch ’em all!”"],
[2,"In My Neighbor Totoro, what does the Catbus look like?","A bus-shaped cat",["A cat-shaped car","A flying train","A giant mouse"],"Its headlights are mice."],
[2,"In Spirited Away, what happens to Chihiro’s parents?","They turn into pigs",["They turn into frogs","They fall asleep","They vanish"],"They ate food meant for the spirits."],
[2,"Which studio made Spirited Away and My Neighbor Totoro?","Studio Ghibli",["Toei Animation","Pixar","Aardman"],"Totoro is in its logo."],
[2,"In Kiki’s Delivery Service, what does Kiki fly on?","A broomstick",["A bike","A dragon","A cloud"],"Her talking cat is Jiji."],
[2,"In Wallace & Gromit, what food does Wallace love most?","Cheese",["Pie","Toast","Jelly"],"Especially Wensleydale."],
[2,"What kind of animal is Gromit?","A dog",["A sheep","A rabbit","A cat"],"He never says a word."],
[2,"Which studio made Chicken Run and Wallace & Gromit?","Aardman",["Laika","Studio Ghibli","Illumination"],"It’s based in Bristol, England."],
[2,"Which stop-motion movie is about a girl who finds a secret door to an “Other Mother”?","Coraline",["Corpse Bride","ParaNorman","Kubo and the Two Strings"],"Laika made it."],
[2,"In Dragon Ball, how many Dragon Balls do you need to call the dragon?","Seven",["Five","Six","Nine"],"The dragon is named Shenron."],
[2,"Which Pokémon is number one in the Pokédex?","Bulbasaur",["Pikachu","Charmander","Mew"],"Pikachu is number 25."],
[2,"Who voices Mr. Fox in Fantastic Mr. Fox?","George Clooney",["Bill Murray","Owen Wilson","Brad Pitt"],"Wes Anderson directed it."],
[3,"Who co-founded Studio Ghibli and directed Spirited Away?","Hayao Miyazaki",["Akira Toriyama","Satoshi Kon","Makoto Shinkai"],"Akira Toriyama created Dragon Ball."],
[3,"In Shaun the Sheep, what’s the farm dog’s name?","Bitzer",["Gromit","Shaun","Pidsley"],"Pidsley is the farmhouse cat."]
]);

add({id:"tn-quotes",kind:"feature",title:"Toon Talk",sub:"Name the cartoon from the quote",lead:"Which movie is this line from?"},[
[1,"“To infinity and beyond!”","Toy Story",["Cars","WALL-E","Up"],"Buzz Lightyear’s catchphrase."],
[1,"“Just keep swimming.”","Finding Nemo",["The Little Mermaid","Moana","Shark Tale"],"Dory sings it."],
[1,"“Hakuna matata!”","The Lion King",["The Jungle Book","Madagascar","Tarzan"],"Timon and Pumbaa teach it to Simba."],
[2,"“Some people are worth melting for.”","Frozen",["Frozen II","Tangled","Moana"],"Olaf says it to Anna."],
[2,"“Ogres are like onions.”","Shrek",["Shrek 2","Trolls","Monsters, Inc."],"“Onions have layers.”"],
[2,"“You’re welcome!”","Moana",["Aladdin","Hercules","Tangled"],"Maui sings it."],
[2,"“Adventure is out there!”","Up",["Brave","Moana","Tangled"],"Carl and Ellie’s motto."],
[2,"“Anyone can cook.”","Ratatouille",["Cloudy with a Chance of Meatballs","Chef","Kung Fu Panda"],"Chef Gusteau’s motto."],
[2,"“There is no secret ingredient.”","Kung Fu Panda",["Ratatouille","Cloudy with a Chance of Meatballs","Shrek"],"Po’s dad finally admits it."],
[2,"“I’m not bad. I’m just drawn that way.”","Who Framed Roger Rabbit",["Space Jam","Cool World","Shrek"],"Jessica Rabbit says it."],
[2,"“Ohana means family.”","Lilo & Stitch",["Moana","Encanto","Coco"],"“And family means nobody gets left behind.”"],
[2,"“Fish are friends, not food.”","Finding Nemo",["Shark Tale","The Little Mermaid","Ponyo"],"Bruce the shark’s pledge."],
[2,"“Speed. I am speed.”","Cars",["Turbo","Planes","Sonic the Hedgehog"],"Lightning McQueen psyches himself up."],
[2,"“Everything is awesome!”","The LEGO Movie",["Trolls","Toy Story","Wreck-It Ralph"],"The song was nominated for an Oscar."],
[2,"“It’s so fluffy!”","Despicable Me",["Trolls","Toy Story 3","Zootopia"],"Agnes says it about a unicorn toy."],
[3,"“I’m bad, and that’s good. I will never be good, and that’s not bad.”","Wreck-It Ralph",["Despicable Me","Megamind","The Bad Guys"],"It’s the Bad-Anon villains’ affirmation."]
]);

add({id:"tn-emoji",kind:"feature",title:"Emoji Cartoons",sub:"Name the cartoon from the pictures",lead:"Which movie or show is this?",big:true},[
[1,"🧊👸⛄","Frozen",["Frosty the Snowman","Tangled","Happy Feet"],"Elsa, Anna and Olaf."],
[1,"🐠🔍👨‍👦","Finding Nemo",["Finding Dory","Shark Tale","The Little Mermaid"],"A dad looking for his son."],
[1,"🧽🍍🌊","SpongeBob SquarePants",["Finding Nemo","Shark Tale","Moana"],"A pineapple under the sea."],
[2,"🎈🏠👴👦","Up",["Home","Toy Story","Monster House"],"A flying house."],
[2,"🐀👨‍🍳🇫🇷","Ratatouille",["Cloudy with a Chance of Meatballs","Flushed Away","Stuart Little"],"A rat cooking in Paris."],
[2,"🐉🦷🧑‍🦱","How to Train Your Dragon",["Mulan","Pete’s Dragon","Raya and the Last Dragon"],"A dragon named Toothless."],
[2,"💀🎸🌼🇲🇽","Coco",["The Book of Life","Corpse Bride","Encanto"],"Day of the Dead and a guitar."],
[2,"🏠🦋🕯️🇨🇴","Encanto",["Coco","Up","The Book of Life"],"A magic house in Colombia."],
[2,"🌊🛶🐔🐷","Moana",["Lilo & Stitch","Luca","Ponyo"],"A chicken named Heihei and a pig named Pua."],
[2,"🐰🦊🚓","Zootopia",["Robin Hood","Fantastic Mr. Fox","The Bad Guys"],"A bunny cop and a fox."],
[2,"🏎️⚡9️⃣5️⃣","Cars",["Turbo","Planes","Speed Racer"],"Ka-chow!"],
[2,"😀😢😡😱🤢","Inside Out",["Trolls","The Emoji Movie","Soul"],"Five emotions in a girl’s head."],
[2,"🐟👧🌊❤️","Ponyo",["Luca","The Little Mermaid","Moana"],"A goldfish who wants to be a girl."],
[2,"🍝🐕❤️🐕","Lady and the Tramp",["101 Dalmatians","Oliver & Company","Bolt"],"One plate of spaghetti, two dogs."],
[3,"🐱🚌🌳🌧️","My Neighbor Totoro",["Spirited Away","Kiki’s Delivery Service","Ponyo"],"Waiting at the bus stop in the rain."],
[2,"🐒🧞‍♂️🪔","Aladdin",["The Jungle Book","Sinbad","Raya and the Last Dragon"],"A monkey, a genie and a lamp."]
]);

add({id:"tn-years",kind:"feature",title:"Name That Year",sub:"Pick the year it came out",lead:"What year did this come out?",years:true},[
[2,"Toy Story","1995","The first fully computer-animated feature."],
[2,"The Lion King (animated)","1994","Its songs are by Elton John and Tim Rice."],
[2,"Frozen","2013","“Let It Go” won the Oscar for Best Original Song."],
[2,"Shrek","2001","Mike Myers re-recorded all his lines with a Scottish accent."],
[2,"The Little Mermaid (animated)","1989","It started the “Disney Renaissance.”"],
[2,"Beauty and the Beast (animated)","1991","It was the first animated movie nominated for Best Picture."],
[2,"Up","2009","Its opening few minutes make everyone cry."],
[2,"Moana","2016","Lin-Manuel Miranda co-wrote the songs."],
[2,"Monsters, Inc.","2001","Sulley has over 2 million individually animated hairs."],
[2,"Aladdin (animated)","1992","Robin Williams improvised a lot of the Genie."],
[2,"Coco","2017","It won two Oscars."],
[2,"Despicable Me","2010","It introduced the Minions."],
[2,"Encanto","2021","“We Don’t Talk About Bruno” hit number one."],
[2,"Inside Out 2","2024","It became the highest-grossing animated movie at the time."],
[3,"Snow White and the Seven Dwarfs","1937","People called it “Disney’s Folly” before it came out."],
[3,"Spirited Away","2001","It won the Oscar for Best Animated Feature."]
]);

add({id:"tn-finale",kind:"feature",title:"The Final Frame",sub:"The hardest questions of the night",mult:2,rule:"Double points on every question."},[
[3,"What was the first animated movie nominated for Best Picture?","Beauty and the Beast",["Snow White","Up","Toy Story 3"],"Up and Toy Story 3 were nominated later."],
[3,"Who was the original voice of Mickey Mouse?","Walt Disney",["Ub Iwerks","Mel Blanc","Clarence Nash"],"Clarence Nash voiced Donald Duck."],
[3,"Who voiced Bugs Bunny, Daffy Duck and Porky Pig?","Mel Blanc",["Walt Disney","Don Messick","Frank Welker"],"He was called “The Man of a Thousand Voices.”"],
[3,"Which 1928 cartoon made Mickey Mouse a star?","Steamboat Willie",["Plane Crazy","The Skeleton Dance","Fantasia"],"Plane Crazy was made first but came out later."],
[3,"What does “A113,” hidden in Pixar movies, refer to?","A classroom at CalArts",["Pixar’s street address","John Lasseter’s birthday","The first Pixar computer"],"Many Pixar animators studied in that room."],
[3,"Which movie won the very first Oscar for Best Animated Feature?","Shrek",["Monsters, Inc.","Toy Story","Spirited Away"],"Monsters, Inc. was nominated the same year."],
[3,"Which Studio Ghibli movie won the Oscar for Best Animated Feature in 2024?","The Boy and the Heron",["Ponyo","Princess Mononoke","The Wind Rises"],"Spirited Away won 21 years earlier."],
[3,"Who was the first cartoon character with a star on the Hollywood Walk of Fame?","Mickey Mouse",["Bugs Bunny","Woody Woodpecker","Snoopy"],"He got it in 1978, for his 50th birthday."],
[3,"What was DreamWorks’ first computer-animated movie?","Antz",["Shrek","Madagascar","Shark Tale"],"It came out in 1998, a month before A Bug’s Life."],
[3,"What’s the longest-running American animated TV series?","The Simpsons",["SpongeBob SquarePants","Family Guy","South Park"],"It has more than 750 episodes."],
[3,"In which country is Bluey made?","Australia",["New Zealand","England","Canada"],"It’s set in Brisbane."],
[3,"Where does the name “Pixar” come from?","A fake Spanish verb meaning “to make pictures”",["The founders’ names","A Greek word for light","A computer model number"],"It mixes “pixer” with “radar.”"]
]);

add({id:"tn-tiebreak",kind:"feature",extra:true,title:"Sudden Death",sub:"Tiebreakers"},[
[3,"In what year did Steamboat Willie come out?","1928",["1923","1932","1937"],"Mickey’s first big hit."],
[3,"How many Toy Story movies came out before 2025?","Four",["Three","Five","Six"],"Toy Story 4 came out in 2019."],
[3,"How many seasons does Avatar: The Last Airbender have?","Three",["Two","Four","Five"],"They’re called Books: Water, Earth and Fire."]
]);

add({id:"tn-speed",kind:"feature",title:"Lightning Round",sub:"Five seconds. No thinking. Just tap.",timer:5,speed:true,rule:"Only 5 seconds per question! Fast answers score big."},[
[1,"Mickey’s girlfriend:","Minnie",["Daisy","Clarabelle","Belle"],""],
[1,"SpongeBob lives in a…","Pineapple",["Rock","Shell","Tiki"],""],
[1,"Shrek is an…","Ogre",["Elf","Troll","Giant"],""],
[1,"Nemo is a…","Clownfish",["Goldfish","Shark","Tuna"],""],
[1,"Elsa’s powers are…","Ice",["Fire","Wind","Earth"],""],
[1,"Bugs Bunny eats…","Carrots",["Lettuce","Apples","Celery"],""],
[1,"Scooby-Doo is a…","Dog",["Cat","Horse","Bear"],""],
[1,"Simba is a…","Lion",["Tiger","Cheetah","Bear"],""],
[1,"Pikachu is…","Yellow",["Blue","Red","Green"],""],
[1,"Olaf is a…","Snowman",["Reindeer","Troll","Polar bear"],""],
[1,"Homer Simpson loves…","Donuts",["Bagels","Tacos","Cookies"],""],
[1,"Minions are…","Yellow",["Blue","Green","Purple"],""],
[1,"Lightning McQueen is a…","Race car",["Truck","Train","Plane"],""],
[1,"Dumbo can…","Fly",["Swim","Sing","Talk"],""],
[1,"Ariel has a…","Tail",["Wand","Cape","Horn"],""]
]);

/* ---------- Surprise rounds ---------- */
add({id:"tn-blackout",kind:"alarm",title:"The TV Went Out",dark:true,alarm:"Somebody pulled the plug…",tagline:"The questions only show up on your phones. Shh.",rule:"The TV goes dark. Read each question on your phone.",emoji:"📺🌑🔦🐭",fx:"flicker",c1:"#7b3dff",c2:"#1b0b3a",sfx:[["siren",0],["wobble",3.1]]},[
[2,"In Monsters, Inc., what does Sulley call the little girl?","Boo",["Mary","Kitty","Bea"],"Her name in the script is Mary."],
[2,"In Coraline, what does the Other Mother have instead of eyes?","Buttons",["Marbles","Coins","Shells"],"She wants to sew buttons on Coraline, too."],
[2,"In Hotel Transylvania, who runs the hotel?","Dracula",["Frankenstein","The Mummy","The Wolfman"],"Adam Sandler voices him."],
[2,"In Scooby-Doo, who is always losing her glasses?","Velma",["Daphne","Fred","Shaggy"],"“My glasses! I can’t see without my glasses!”"],
[3,"In Corpse Bride, who voices Victor?","Johnny Depp",["Tim Burton","Danny Elfman","Christopher Lee"],"Helena Bonham Carter voices the bride."],
[2,"In Frankenweenie, what’s the name of Victor’s dog?","Sparky",["Zero","Spot","Bolt"],"Victor brings him back to life."],
[2,"In Toy Story, which dinosaur is always nervous?","Rex",["Trixie","Littlefoot","Spike"],"Wallace Shawn voices him."],
[1,"What kind of ghost is Casper?","A friendly ghost",["A scary ghost","A pirate ghost","A singing ghost"],"He just wants a friend."],
[2,"In Inside Out, which emotion is purple?","Fear",["Sadness","Anger","Disgust"],"Bill Hader voices him."],
[2,"In Coco, which flower’s petals make the bridge to the Land of the Dead?","Marigolds",["Roses","Sunflowers","Daisies"],"They’re called cempasúchil in Mexico."],
[2,"In ParaNorman, what can Norman do?","Talk to ghosts",["Fly","Read minds","Turn invisible"],"Laika made it."],
[2,"In Spirited Away, what does No-Face offer people?","Gold",["Candy","Toys","Flowers"],"It turns out to be fake."]
]);
add({id:"tn-acme",kind:"alarm",title:"The Acme Heist",steal:50,alarm:"Something heavy is falling from the sky…",tagline:"Look out below!",rule:"Heist round: every right answer swipes 50 points from whoever is in first place.",emoji:"🔨💣🐺💰",fx:"police",c1:"#16a34a",c2:"#052e16",sfx:[["klaxon",0],["slide",3.1]]},[
[2,"In Despicable Me, what does Gru shrink and steal?","The Moon",["The Eiffel Tower","The pyramids","The Sun"],"Vector stole a pyramid first."],
[2,"In The Bad Guys, what kind of animal is the gang’s leader?","A wolf",["A fox","A shark","A snake"],"Sam Rockwell voices Mr. Wolf."],
[2,"In Aladdin, what does Aladdin steal at the start of the movie?","A loaf of bread",["An apple","A jewel","A lamp"],"“One jump ahead of the breadline!”"],
[2,"Which Looney Tunes cat is always trying to catch Tweety?","Sylvester",["Taz","Wile E. Coyote","Pepé Le Pew"],"“I tawt I taw a puddy tat!”"],
[2,"In Robin Hood (1973), which greedy lion does Robin steal from?","Prince John",["King Richard","Scar","Sir Hiss"],"Sir Hiss is his snake advisor."],
[2,"In Tangled, what does Flynn Rider steal from the palace?","The lost princess’s crown",["A golden egg","A magic flower","A horse"],"He hides in Rapunzel’s tower."],
[2,"In Zootopia, which fox is a con artist?","Nick Wilde",["Judy Hopps","Bellwether","Flash"],"Jason Bateman voices him."],
[1,"Which villain keeps trying to steal the Krabby Patty secret formula?","Plankton",["Squidward","Patrick","Gary"],"His wife is a computer named Karen."],
[2,"In Fantastic Mr. Fox, how many farmers does Mr. Fox steal from?","Three",["Two","Four","Five"],"Boggis, Bunce and Bean."],
[2,"In Megamind, which hero is Megamind always trying to beat?","Metro Man",["Titan","Minion","Hal"],"Brad Pitt voices him."],
[2,"What color is Carmen Sandiego’s coat?","Red",["Black","Purple","Green"],"Plus a matching red hat."],
[3,"In Ratatouille, whose kitchen are Remy and Emile raiding at the start?","An old lady’s farmhouse",["Gusteau’s restaurant","A bakery","A market"],"She chases them out with a shotgun."]
]);
add({id:"tn-sequel",kind:"alarm",title:"Sequel Round",mult:2,alarm:"Coming soon to a TV near you…",tagline:"Part two. Double the fun.",rule:"Sequels only. Double points on every question!",emoji:"🎞️2️⃣🍿🎨",fx:"pulse",c1:"#e11d48",c2:"#3f0613",sfx:[["klaxon",0],["boom",3.1]]},[
[2,"In Toy Story 2, where is Woody about to be shipped?","A toy museum in Japan",["A collector in Paris","A store in New York","An auction in London"],"Al from Al’s Toy Barn sells him."],
[2,"In Finding Dory, what kind of animal is Hank?","An octopus",["A squid","A crab","A starfish"],"He lost a tentacle, so Dory calls him a “septopus.”"],
[2,"In Frozen II, what’s the name of the little fire spirit salamander?","Bruni",["Pascal","Sven","Ember"],"Elsa cools him down with snowflakes."],
[2,"In Shrek 2, who is the Fairy Godmother’s son?","Prince Charming",["Lord Farquaad","Puss in Boots","Pinocchio"],"He was supposed to marry Fiona."],
[2,"In Inside Out 2, which new emotion takes over Riley’s mind?","Anxiety",["Envy","Embarrassment","Ennui"],"Maya Hawke voices her."],
[2,"In Incredibles 2, who gets the big hero job?","Elastigirl",["Mr. Incredible","Violet","Frozone"],"Bob stays home with the kids."],
[2,"In Toy Story 4, which toy is made from a spork?","Forky",["Sporky","Duke Caboom","Ducky"],"“Trash!”"],
[2,"In Monsters University, how do Mike and Sulley get along at first?","They’re rivals",["They’re best friends","They’re brothers","They never meet"],"It’s a prequel."],
[2,"In Despicable Me 2, which agency recruits Gru?","The Anti-Villain League",["S.H.I.E.L.D.","The TVA","The Villain Union"],"Lucy is one of its agents."],
[2,"In Kung Fu Panda 2, who is the peacock villain?","Lord Shen",["Tai Lung","Kai","Master Croc"],"Gary Oldman voices him."],
[2,"In Cars 2, which British spy car does Mater team up with?","Finn McMissile",["Francesco Bernoulli","Chick Hicks","Sally"],"Michael Caine voices him."],
[2,"In How to Train Your Dragon 2, who does Hiccup find?","His long-lost mother",["His long-lost brother","His grandfather","A twin dragon"],"Cate Blanchett voices her."]
]);
add({id:"tn-beepbeep",kind:"alarm",title:"Beep Beep!",timer:10,first:200,alarm:"Meep meep! Here comes the Road Runner…",tagline:"Ten seconds a question. Run!",rule:"Only 10 seconds a question! The fastest right answer gets a 200-point bonus.",emoji:"🐦💨🏁🔥",fx:"pulse",c1:"#ffb627",c2:"#e2420c",ink:"#1a0b00",sfx:[["klaxon",0],["slideUp",3.1],["powerup",3.8]]},[
[1,"Who is always chasing the Road Runner?","Wile E. Coyote",["Bugs Bunny","Taz","Sylvester"],"He never catches him."],
[1,"What does Lightning McQueen say?","“Ka-chow!”",["“Vroom!”","“Beep beep!”","“Zoom!”"],"He says it for the cameras."],
[1,"In Zootopia, which animals work at the DMV?","Sloths",["Turtles","Snails","Koalas"],"Flash is the fastest one there."],
[1,"What color is Sonic the Hedgehog?","Blue",["Red","Green","Yellow"],"His sidekick Tails is orange."],
[2,"In Turbo, what animal wants to race in the Indy 500?","A snail",["A turtle","A slug","A sloth"],"Ryan Reynolds voices him."],
[1,"Speedy Gonzales is a…","Mouse",["Rabbit","Cat","Bird"],"“The fastest mouse in all Mexico.”"],
[2,"In Madagascar, what animal is Marty?","A zebra",["A horse","A giraffe","A hippo"],"Chris Rock voices him."],
[2,"In Wreck-It Ralph, what’s the candy racing game called?","Sugar Rush",["Hero’s Duty","Fix-It Felix","Candy Kart"],"Vanellope is a racer there."],
[1,"What does Fred Flintstone yell?","“Yabba dabba doo!”",["“Cowabunga!”","“D’oh!”","“Zoinks!”"],"Especially at quitting time."],
[1,"What does Scooby-Doo shout?","“Scooby-Dooby-Doo!”",["“Yabba dabba doo!”","“Cowabunga!”","“Zoinks!”"],"“Zoinks!” is Shaggy’s line."],
[2,"In Cars, what’s the rusty tow truck’s name?","Mater",["Doc","Luigi","Guido"],"Larry the Cable Guy voices him."],
[1,"In The Incredibles, which kid is super fast?","Dash",["Violet","Jack-Jack","Tony"],"He has to lose on purpose at sports day."]
]);
add({id:"tn-cereal",kind:"alarm",title:"Cereal Break",everyone:25,alarm:"The cartoons are on and the cereal is poured…",tagline:"Grab a spoon.",rule:"Snack break! Everyone who answers gets 25 points, right or wrong.",emoji:"🥣🍩🍕🧀",fx:"twinkle",c1:"#ffd166",c2:"#c2410c",ink:"#fff",sfx:[["siren",0],["powerup",3.1],["boing",3.8]]},[
[1,"What does the Krusty Krab sell?","Krabby Patties",["Kelp Shakes","Chum Burgers","Fish sticks"],"The formula is top secret."],
[2,"What’s Garfield’s favorite food?","Lasagna",["Pizza","Tuna","Spaghetti"],"He also hates Mondays."],
[2,"In Cloudy with a Chance of Meatballs, what’s the town called?","Swallow Falls",["Chewandswallow","Munchkinland","Sweetwater"],"In the book, it’s called Chewandswallow."],
[2,"What does Homer Simpson’s favorite donut look like?","Pink frosting with sprinkles",["Chocolate glazed","Powdered sugar","Jelly-filled"],"Mmm… donuts."],
[3,"In Lady and the Tramp, whose restaurant serves them spaghetti?","Tony’s",["Luigi’s","Gusteau’s","Mario’s"],"Tony and Joe sing “Bella Notte.”"],
[2,"In Kung Fu Panda, what food does Po train for with Shifu?","Dumplings",["Noodles","Rice","Cookies"],"Shifu uses food to motivate him."],
[2,"In A Charlie Brown Thanksgiving, what do Snoopy and Woodstock serve?","Toast, popcorn and jelly beans",["Turkey and pie","Pizza","Hot dogs"],"And pretzels."],
[2,"In The Princess and the Frog, what New Orleans treat is Tiana famous for?","Beignets",["Pancakes","Pralines","Cupcakes"],"Charlotte orders hundreds of them."],
[1,"What is Winnie the Pooh’s favorite food?","Honey",["Bread","Berries","Cake"],"He calls it “hunny.”"],
[2,"What kind of cheese does Wallace love most?","Wensleydale",["Cheddar","Brie","Swiss"],"Sales went up after the movies."],
[2,"In Encanto, whose cooking can heal people?","Julieta",["Pepa","Luisa","Isabela"],"She’s Mirabel’s mom."],
[2,"In Spirited Away, what turns Chihiro’s parents into pigs?","Eating food meant for the spirits",["Poisoned apples","A magic cake","Candy"],"They couldn’t stop eating."]
]);

/* ---------- Kid mode ---------- */
add({id:"tn-kids",kind:"kid",title:"Cartoon Corner",sub:"Favorite cartoon friends",timer:30,rule:"30 seconds per question. No points lost, ever!",emoji:"🐭🧽🦆🐶",c1:"#2a64c4",c2:"#ffd166",sillies:["Waddle like Donald Duck!","Say “What’s up, Doc?” in a bunny voice!","Do the SpongeBob laugh!","Sing “Let It Go” as loud as you can!","Roar like a dinosaur!"]},[
[1,"What kind of animal is Mickey Mouse?","A mouse",["A rat","A bear","A dog"],"He’s almost 100 years old!"],
[1,"What color is SpongeBob?","Yellow",["Pink","Blue","Green"],"He’s a sea sponge."],
[1,"What kind of animal is Peppa Pig?","A pig",["A dog","A sheep","A cat"],"She loves jumping in muddy puddles."],
[1,"What does Donald Duck wear on his head?","A sailor hat",["A crown","A cowboy hat","A baseball cap"],"He wears a sailor shirt, too."],
[1,"Which bear loves honey?","Winnie the Pooh",["Paddington","Baloo","Yogi Bear"],"Paddington loves marmalade."],
[1,"In Paw Patrol, what’s the name of the boy who leads the pups?","Ryder",["Chase","Marshall","Rubble"],"“No job is too big, no pup is too small!”"],
[1,"What color is Patrick Star?","Pink",["Yellow","Blue","Green"],"He’s a starfish."],
[2,"In Bluey, what is Bluey’s dad’s name?","Bandit",["Bob","Chilli","Rusty"],"Chilli is her mom."],
[1,"What does Dora carry on her back?","A backpack",["A turtle shell","A guitar","A cape"],"It talks, too!"],
[1,"In Toy Story, what’s the piggy bank’s name?","Hamm",["Pork","Bacon","Piggy"],"He’s full of coins."],
[1,"Which cartoon cat is always chasing Jerry?","Tom",["Garfield","Sylvester","Felix"],"They’re best enemies."],
[2,"In Frozen, what is Olaf’s nose made of?","A carrot",["A button","A rock","A stick"],"Sven keeps trying to eat it."]
]);
add({id:"tn-kidjokes",kind:"kid",title:"Cartoon Chuckles",sub:"Cartoon jokes. Pick the punchline!",lead:"Pick the punchline!",timer:30,rule:"Pick the funniest punchline. 30 seconds a joke. No points lost, ever!",emoji:"😂🐭🎨🤡",c1:"#e8283c",c2:"#ffd166",sillies:["Tell your neighbor your best joke!","Laugh like a cartoon villain!","Do a cartoon run in place!"]},[
[1,"Why did SpongeBob cross the ocean?","To get to the other tide!",["To see Patrick","To find jellyfish","He was lost"]],
[1,"What’s Minnie Mouse’s favorite game?","Minnie golf!",["Cheese ball","Hide and squeak","Soccer"]],
[1,"What did Elsa say to the pizza?","Let it dough!",["Let it snow!","Cold pizza!","Pizza time!"]],
[1,"What do you call a dinosaur that’s sleeping?","A dino-snore!",["A dino-sleep","A tired lizard","A snoozer"]],
[1,"Why did Goofy put a clock under his desk?","He wanted to work overtime!",["He was late","He liked ticking","He lost it"]],
[1,"Why did Mickey Mouse go to outer space?","To find Pluto!",["To see the moon","To meet aliens","He was lost"]],
[1,"What kind of key do Minions love?","A mon-key!",["A car key","A piano key","A turkey"]],
[1,"Why did Dory get a bad grade?","She forgot she had a test!",["She was swimming","Nemo cheated","She lost her pencil"]],
[1,"Why did Woody go to the doctor?","He had termites!",["He lost his hat","He had a cold","Buzz pushed him"]],
[1,"How does SpongeBob call his friends?","On his shell phone!",["With a sea-mail","He yells really loud","By bubble"]],
[1,"What does Olaf eat for breakfast?","Frosted Flakes!",["Snow cones","Carrots","Pancakes"]],
[1,"What do you call a rabbit with fleas?","Bugs Bunny!",["Itchy rabbit","Flea-bunny","Hoppy"]]
]);

/* ---------- Party games ---------- */
add({id:"tn-draw",kind:"draw",title:"The Sketchbook",sub:"Draw a cartoon. Everyone else guesses it.",drawSec:90,artist:100,emoji:"🖍️🎨🐭🖼️",rule:"Pick one of three cartoons on your phone and draw it. No letters! Guessers score like normal. Artists get 100 for every person who guesses theirs."},[]);
add({id:"tn-gif",kind:"gif",title:"GIF Toons",sub:"Answer with the perfect cartoon GIF. Everyone votes for the funniest.",prompts:4,pickSec:75,voteSec:25,perVote:100,best:200,emoji:"🐭😂🎨📱",rule:"Search for a GIF on your phone and add a caption if you like. Then vote for the funniest one. 100 points per vote, +200 for Best in Show."},[]);
add({id:"tn-fibs",kind:"fib",title:"Cartoon Fibs",sub:"Write a fake answer that fools your friends. Then find the truth.",prompts:4,writeSec:60,voteSec:25,truth:300,fooled:150,emoji:"🤥🐰🤫🎨",rule:"Type a believable FAKE answer on your phone. Then pick the real one. Find the truth: +300. Fool someone with your fib: +150 each."},[]);

window.DRAW_PROMPTS = (window.DRAW_PROMPTS || []).concat(tag([
{t:"Mickey Mouse",kid:1},{t:"SpongeBob",kid:1},{t:"Shrek",kid:1},{t:"Olaf",kid:1},{t:"Nemo",kid:1},{t:"Simba",kid:1},
{t:"Pikachu",kid:1},{t:"Scooby-Doo",kid:1},{t:"Bugs Bunny",kid:1},{t:"Minions",kid:1},{t:"Toothless",kid:1},{t:"Totoro",kid:1},
{t:"Winnie the Pooh",kid:1},{t:"Lightning McQueen",kid:1},{t:"Baymax",kid:1},{t:"Stitch",kid:1},{t:"Peppa Pig",kid:1},{t:"Bluey",kid:1},
{t:"Tom and Jerry",kid:1},{t:"Dumbo",kid:1},{t:"The Simpsons"},{t:"Rapunzel"},{t:"The Little Mermaid"},{t:"The house from Up"},
{t:"Pinocchio"},{t:"Snoopy"},{t:"Garfield"},{t:"Wallace & Gromit"},{t:"The Road Runner"},{t:"The Flintstones"}
]));
window.GIF_PROMPTS = (window.GIF_PROMPTS || []).concat(tag([
{t:"When your favorite cartoon theme song starts.",kid:1},
{t:"Saturday morning with a giant bowl of cereal.",kid:1},
{t:"Falling down like a cartoon character.",kid:1},
{t:"Running in mid-air right before you fall.",kid:1},
{t:"When the anvil hits."},
{t:"When you hear the ice cream truck.",kid:1},
{t:"When the Disney villain gets a song."},
{t:"Trying not to cry during the start of Up."},
{t:"Your face when it’s “Let It Go” again.",kid:1},
{t:"When you finally get the joke meant for grown-ups."},
{t:"When the sidekick saves the day.",kid:1},
{t:"When your parents say “one more episode.”",kid:1},
{t:"Dancing like a Minion.",kid:1},
{t:"When the princess starts talking to animals.",kid:1},
{t:"That’s all, folks!",kid:1},
{t:"When the talking animal says something rude."},
{t:"Running away from chores.",kid:1},
{t:"When someone says cartoons are just for kids."},
{t:"When the villain falls off the cliff."},
{t:"When the remote is just out of reach.",kid:1}
]));
window.FIB_PROMPTS = (window.FIB_PROMPTS || []).concat(tag([
{q:"Mickey Mouse was almost named ____ Mouse.",a:"Mortimer",h:["Marvin","Milton","Morty"]},
{q:"In Finding Nemo, Nemo’s dad is named ____.",a:"Marlin",h:["Martin","Marty","Merlin"],kid:1},
{q:"Scooby-Doo’s full name is Scoobert ____.",a:"Doo",h:["Dooley","Scoober","McDog"]},
{q:"In The Little Mermaid, Ariel calls a fork a ____.",a:"dinglehopper",h:["snarfblatt","thingamabob","pokey-stick"],kid:1},
{q:"In Shrek, Shrek marries Princess ____.",a:"Fiona",h:["Farquaad","Felicity","Florence"],kid:1},
{q:"SpongeBob’s pet snail is named ____.",a:"Gary",h:["Larry","Barry","Snailbert"],kid:1},
{q:"In The Lion King, the wise old baboon is named ____.",a:"Rafiki",h:["Zazu","Kiara","Mbugi"]},
{q:"Bugs Bunny always asks “What’s up, ____?”",a:"Doc",h:["Pal","Buddy","Duck"],kid:1},
{q:"In Up, the giant bird Kevin loves ____.",a:"chocolate",h:["crackers","balloons","worms"]},
{q:"Homer Simpson works at a ____ plant.",a:"nuclear power",h:["water","chocolate","recycling"]},
{q:"Pikachu evolves into ____.",a:"Raichu",h:["Pichu","Pikablu","Electabuzz"]},
{q:"Winnie the Pooh lives in the Hundred Acre ____.",a:"Wood",h:["Forest","Meadow","Farm"],kid:1},
{q:"The Monsters, Inc. slogan is “We Scare Because We ____.”",a:"Care",h:["Can","Dare","Must"]},
{q:"Toothless is a kind of dragon called a Night ____.",a:"Fury",h:["Shadow","Wing","Storm"]}
]));
})();
