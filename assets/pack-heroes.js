/* Theme pack: Superheroes. Same round lineup as Movie Night (minus the picture/sound/video rounds).
   Rows: [tough, question, answer, [three wrong answers], fun fact]. Name That Year rows: [tough, title, year, fun fact]. */
(() => {
  const R = window.ROUNDS, theme = "heroes";
  const add = (meta, rows) => {
    const r = Object.assign({ theme }, meta);
    r.tough = rows.map(x => x[0]).join("");
    r.qs = rows.map(x => r.years ? [x[1], x[2], [], x[3] || ""] : x.slice(1));
    R.push(r);
  };
  const tag = arr => arr.map(x => Object.assign({ theme }, x));

add({id:"hx-avengers",kind:"feature",title:"Avengers, Assemble!",sub:"Earth’s mightiest heroes"},[
[1,"What’s Iron Man’s real name?","Tony Stark",["Bruce Banner","Steve Rogers","Peter Quill"],"Robert Downey Jr. played him for 11 years."],
[1,"What’s the name of Thor’s hammer?","Mjolnir",["Stormbreaker","Gungnir","Jarnbjorn"],"Stormbreaker is the axe he gets in Infinity War."],
[1,"What color does Bruce Banner turn when he gets angry?","Green",["Red","Purple","Gray"],"In his very first comic, the Hulk was gray."],
[1,"Who is Thor’s mischievous adopted brother?","Loki",["Odin","Heimdall","Hela"],"Tom Hiddleston plays him."],
[2,"What is Captain America’s shield made of?","Vibranium",["Adamantium","Uru","Titanium"],"Vibranium comes from Wakanda."],
[2,"Who plays Black Widow?","Scarlett Johansson",["Elizabeth Olsen","Brie Larson","Zoe Saldaña"],"She played her in nine movies."],
[2,"What’s the name of Tony Stark’s AI assistant in the early movies?","J.A.R.V.I.S.",["F.R.I.D.A.Y.","Ultron","Vision"],"F.R.I.D.A.Y. takes over later."],
[2,"How many Infinity Stones are there?","Six",["Five","Seven","Nine"],"Space, Mind, Reality, Power, Time and Soul."],
[2,"Which Avenger is an expert archer?","Hawkeye",["Falcon","Black Widow","War Machine"],"Jeremy Renner plays him."],
[2,"What’s the name of Black Panther’s home country?","Wakanda",["Genosha","Latveria","Sokovia"],"It hides its technology from the world."],
[2,"What’s Ant-Man’s real name in the MCU movies?","Scott Lang",["Hank Pym","Peter Parker","Sam Wilson"],"Hank Pym was the original Ant-Man."],
[2,"What is S.H.I.E.L.D.’s giant flying base called?","The Helicarrier",["The Quinjet","The Milano","The Bifrost"],"The Quinjet is the team’s smaller plane."],
[2,"Who becomes the new Captain America at the end of Endgame?","Sam Wilson",["Bucky Barnes","War Machine","Hawkeye"],"Old Steve hands him the shield."],
[3,"What’s the last name of Wanda and Pietro?","Maximoff",["Romanoff","Rogers","Barnes"],"They come from Sokovia."],
[3,"What was the very first MCU movie?","Iron Man",["The Incredible Hulk","Thor","Captain America: The First Avenger"],"The Incredible Hulk came out a month later, in 2008."]
]);

add({id:"hx-spidey",kind:"feature",title:"Your Friendly Neighborhood",sub:"Spider-Man, his friends and his foes"},[
[1,"What bites Peter Parker and gives him his powers?","A spider",["A bat","An ant","A snake"],"It was radioactive in the comics, genetically modified in the 2002 movie."],
[1,"What’s the name of Peter Parker’s aunt?","Aunt May",["Aunt Mary","Aunt Martha","Aunt Polly"],"Marisa Tomei plays her in the Tom Holland movies."],
[1,"Finish Uncle Ben’s line: “With great power comes great…”","Responsibility",["Danger","Strength","Trouble"],"It first showed up in 1962."],
[2,"Who played Spider-Man in the 2002 movie?","Tobey Maguire",["Andrew Garfield","Tom Holland","Jake Gyllenhaal"],"Jake Gyllenhaal almost replaced him for Spider-Man 2."],
[2,"Which villain has four metal arms?","Doctor Octopus",["Vulture","Green Goblin","Mysterio"],"His real name is Otto Octavius."],
[2,"Which newspaper does Peter Parker take photos for?","The Daily Bugle",["The Daily Planet","The Gotham Gazette","The New York Times"],"The Daily Planet is Superman’s paper."],
[2,"Who plays J. Jonah Jameson in the Spider-Man movies?","J.K. Simmons",["Bryan Cranston","Michael Keaton","Danny DeVito"],"He played him in both the 2002 and 2019 eras."],
[2,"In Into the Spider-Verse, who is the main Spider-Man?","Miles Morales",["Peter Parker","Spider-Gwen","Spider-Ham"],"It won the Oscar for Best Animated Feature."],
[2,"What’s the name of the alien symbiote that bonds with Eddie Brock?","Venom",["Carnage","Toxin","Morbius"],"Tom Hardy plays Eddie."],
[2,"Which villain played by Willem Dafoe rides a glider?","Green Goblin",["Hobgoblin","Vulture","Electro"],"He came back for No Way Home 19 years later."],
[2,"In Spider-Man: No Way Home, how many Spider-Men team up?","Three",["Two","Four","Five"],"Tom Holland, Tobey Maguire and Andrew Garfield."],
[2,"Who is Peter’s girlfriend in the Andrew Garfield movies?","Gwen Stacy",["Mary Jane Watson","Liz Allan","Felicia Hardy"],"Emma Stone plays her."],
[2,"What is the original Green Goblin’s real name?","Norman Osborn",["Harry Osborn","Otto Octavius","Eddie Brock"],"His son Harry takes over the mask later."],
[3,"In Spider-Man: Homecoming, which villain has mechanical wings?","Vulture",["Falcon","Hawkman","Mysterio"],"Michael Keaton plays him. He also played Batman and Birdman!"],
[3,"Who played Mysterio in Far From Home?","Jake Gyllenhaal",["Ryan Reynolds","Chris Pine","Ethan Hawke"],"Mysterio uses drones and illusions."]
]);

add({id:"hx-bat",kind:"feature",title:"Gotham After Dark",sub:"Batman, his gadgets and his rogues"},[
[1,"What’s Batman’s real name?","Bruce Wayne",["Clark Kent","Dick Grayson","Tony Stark"],"His parents were killed outside a theater."],
[1,"What city does Batman protect?","Gotham City",["Metropolis","Star City","Central City"],"It’s based loosely on New York."],
[1,"What’s the name of Batman’s butler?","Alfred",["Jarvis","Lucius","Gordon"],"His full name is Alfred Pennyworth."],
[1,"What’s the name of Batman’s secret hideout?","The Batcave",["The Fortress of Solitude","The Hall of Justice","The Watchtower"],"It’s under Wayne Manor."],
[2,"Who played the Joker in The Dark Knight?","Heath Ledger",["Jack Nicholson","Joaquin Phoenix","Jared Leto"],"He won an Oscar for the role."],
[2,"How does Gotham’s police call for Batman?","The Bat-Signal",["A bat whistle","Smoke signals","The Bat-Pager"],"A spotlight with a bat on it."],
[2,"Which villain flips a coin to make decisions?","Two-Face",["The Penguin","The Riddler","Bane"],"He used to be District Attorney Harvey Dent."],
[2,"Which villain uses fear gas?","Scarecrow",["The Joker","Mr. Freeze","Poison Ivy"],"Cillian Murphy played him in Batman Begins."],
[2,"Who played Batman in The Batman (2022)?","Robert Pattinson",["Ben Affleck","Christian Bale","Michael Keaton"],"He was Edward in Twilight."],
[2,"Who played Batman in the 1989 movie?","Michael Keaton",["Adam West","George Clooney","Val Kilmer"],"Jack Nicholson played the Joker."],
[2,"Who played Batman in Batman & Robin (1997)?","George Clooney",["Val Kilmer","Christian Bale","Ben Affleck"],"Arnold Schwarzenegger played Mr. Freeze."],
[2,"Which villain is a former psychiatrist who fell for the Joker?","Harley Quinn",["Poison Ivy","Catwoman","Talia al Ghul"],"She first appeared in the 1992 cartoon, not the comics."],
[2,"Which Batman villain is a jewel thief in a cat suit?","Catwoman",["Harley Quinn","Poison Ivy","Black Cat"],"Black Cat is a Spider-Man character."],
[3,"Which villain breaks Batman’s back?","Bane",["Killer Croc","Ra’s al Ghul","Deathstroke"],"Tom Hardy played him in The Dark Knight Rises."],
[3,"In what year did Batman first appear in comics?","1939",["1949","1959","1929"],"In Detective Comics #27."]
]);

add({id:"hx-dc",kind:"feature",title:"Justice League",sub:"Superman, Wonder Woman and friends"},[
[1,"What planet is Superman from?","Krypton",["Mars","Thanagar","Apokolips"],"It exploded when he was a baby."],
[1,"What’s Superman’s big weakness?","Kryptonite",["Silver","Water","Fire"],"It’s usually green."],
[1,"What’s Superman’s everyday name?","Clark Kent",["Bruce Wayne","Barry Allen","Hal Jordan"],"Glasses are a great disguise, apparently."],
[2,"Where does Clark Kent work?","The Daily Planet",["The Daily Bugle","The Gotham Gazette","The Metropolis Times"],"He’s a reporter with Lois Lane."],
[2,"What does Wonder Woman’s lasso make people do?","Tell the truth",["Fall asleep","Dance","Forget everything"],"It’s the Lasso of Truth."],
[2,"Who plays Wonder Woman in the 2017 movie?","Gal Gadot",["Margot Robbie","Brie Larson","Amber Heard"],"She served in the Israeli army before acting."],
[2,"What’s The Flash’s real name?","Barry Allen",["Hal Jordan","Arthur Curry","Oliver Queen"],"He’s a crime scene scientist."],
[2,"Which hero can talk to sea creatures?","Aquaman",["Green Arrow","Cyborg","Shazam"],"He’s the king of Atlantis."],
[2,"What powers Green Lantern’s ring?","Willpower",["Fear","Sunlight","Magic"],"“In brightest day, in blackest night…”"],
[2,"What word turns Billy Batson into a superhero?","Shazam!",["Abracadabra!","Kapow!","Excelsior!"],"Each letter stands for a hero of legend, like Solomon and Hercules."],
[2,"Who plays Aquaman in the movies?","Jason Momoa",["Chris Hemsworth","Henry Cavill","Dwayne Johnson"],"He was Khal Drogo in Game of Thrones."],
[2,"What’s Superman’s Arctic hideout called?","The Fortress of Solitude",["The Batcave","The Watchtower","The Hall of Justice"],"It’s made of giant crystals."],
[2,"Who played Superman in the 1978 movie?","Christopher Reeve",["Henry Cavill","Brandon Routh","George Reeves"],"George Reeves played him on 1950s TV."],
[2,"Which Kryptonian teen is Superman’s cousin?","Supergirl",["Batgirl","Wonder Girl","Stargirl"],"Her name is Kara Zor-El."],
[3,"Who plays Superman in Superman (2025)?","David Corenswet",["Henry Cavill","Nicholas Hoult","Jacob Elordi"],"Nicholas Hoult plays Lex Luthor."]
]);

add({id:"hx-xmen",kind:"feature",title:"Mutants & Misfits",sub:"X-Men, Deadpool and friends"},[
[1,"Which X-Man has metal claws?","Wolverine",["Cyclops","Beast","Colossus"],"Three claws on each hand."],
[2,"Who has played Wolverine in the most movies?","Hugh Jackman",["Russell Crowe","Ryan Reynolds","Chris Hemsworth"],"He started in 2000 and came back in 2024."],
[2,"What metal covers Wolverine’s skeleton?","Adamantium",["Vibranium","Titanium","Uru"],"It’s supposed to be unbreakable."],
[2,"Which X-Man shoots beams from his eyes?","Cyclops",["Storm","Havok","Gambit"],"His ruby glasses keep the beams in check."],
[2,"Which X-Man controls the weather?","Storm",["Rogue","Jean Grey","Mystique"],"Halle Berry played her."],
[2,"Who leads the X-Men and can read minds?","Professor X",["Magneto","Beast","Cyclops"],"Patrick Stewart and James McAvoy have both played him."],
[2,"Which villain controls metal?","Magneto",["Mister Sinister","Apocalypse","Juggernaut"],"He and Professor X used to be best friends."],
[2,"Which blue-skinned mutant can shape-shift into anyone?","Mystique",["Nightcrawler","Beast","Rogue"],"Jennifer Lawrence played the younger version."],
[2,"Who plays Deadpool?","Ryan Reynolds",["Ryan Gosling","Chris Pratt","Paul Rudd"],"He fought for years to get the movie made."],
[2,"What’s the name of the X-Men’s school?","Xavier’s School for Gifted Youngsters",["Westchester Academy","Hogwarts","Mutant High"],"It’s in Westchester, New York."],
[2,"Which X-Man absorbs powers when she touches people?","Rogue",["Jubilee","Kitty Pryde","Storm"],"Anna Paquin played her."],
[2,"Which blue, furry X-Man is also a genius scientist?","Beast",["Nightcrawler","Mystique","Iceman"],"His name is Hank McCoy."],
[2,"Which X-Man can walk through walls?","Kitty Pryde",["Nightcrawler","Mystique","Iceman"],"Nightcrawler teleports instead."],
[3,"What’s Deadpool’s real name?","Wade Wilson",["Wade Winston","Logan Howlett","Scott Summers"],"Deathstroke’s real name is Slade Wilson. Deadpool’s name is a joke about that."],
[3,"Which X-Man throws charged-up playing cards?","Gambit",["Bishop","Cable","Domino"],"He’s from New Orleans."]
]);

add({id:"hx-villains",kind:"feature",title:"The Villains’ Lair",sub:"Every hero needs a bad guy"},[
[1,"Which villain wears the Infinity Gauntlet?","Thanos",["Ultron","Loki","Red Skull"],"Josh Brolin plays him."],
[1,"Which Batman villain is called the Clown Prince of Crime?","The Joker",["The Penguin","The Riddler","Two-Face"],"He first appeared in 1940."],
[2,"Who is Superman’s bald arch-enemy?","Lex Luthor",["Brainiac","General Zod","Darkseid"],"He’s a billionaire businessman."],
[2,"Which villain wears a metal mask and rules Latveria?","Doctor Doom",["Red Skull","Ultron","Magneto"],"He’s the Fantastic Four’s greatest enemy."],
[2,"In Black Panther, who is T’Challa’s cousin who challenges him for the throne?","Killmonger",["M’Baku","W’Kabi","Klaue"],"Michael B. Jordan plays him."],
[2,"Which Avengers villain is a robot built by Tony Stark?","Ultron",["Vision","Arnim Zola","The Mandarin"],"James Spader voices him."],
[2,"Which Spider-Man villain is made of sand?","Sandman",["Mysterio","Rhino","Shocker"],"Thomas Haden Church played him."],
[2,"Who leads Hydra in Captain America: The First Avenger?","Red Skull",["Baron Zemo","Arnim Zola","Crossbones"],"Hugo Weaving plays him."],
[2,"Which villain is Thor’s sister?","Hela",["Gamora","Nebula","Sif"],"Cate Blanchett plays her."],
[2,"Which Fantastic Four villain eats planets?","Galactus",["Thanos","Dormammu","Ego"],"Silver Surfer works for him."],
[2,"In The Incredibles, which villain used to be Mr. Incredible’s biggest fan?","Syndrome",["Bomb Voyage","The Underminer","Screenslaver"],"His real name is Buddy Pine."],
[2,"Which plant-loving villain is one of Batman’s enemies?","Poison Ivy",["Harley Quinn","Catwoman","Killer Frost"],"Uma Thurman played her in 1997."],
[3,"Which god of war is Wonder Woman’s enemy in the 2017 movie?","Ares",["Hades","Darkseid","Steppenwolf"],"David Thewlis plays him."],
[3,"Which Spider-Man villain is played by Jamie Foxx?","Electro",["Rhino","Shocker","Vulture"],"He came back for No Way Home."],
[2,"Which Batman villain uses a freeze gun?","Mr. Freeze",["Iceman","The Penguin","Clayface"],"He’s trying to save his sick wife."]
]);

add({id:"hx-powers",kind:"feature",title:"Secret Identities",sub:"Who’s behind the mask?"},[
[1,"What’s Wonder Woman’s everyday name?","Diana Prince",["Lois Lane","Selina Kyle","Barbara Gordon"],"She’s a princess of the Amazons."],
[2,"Who is secretly Catwoman?","Selina Kyle",["Barbara Gordon","Harleen Quinzel","Pamela Isley"],"Michelle Pfeiffer and Anne Hathaway both played her."],
[2,"What’s the Hulk’s real name?","Bruce Banner",["Bruce Wayne","Bruce Lee","Brian Banner"],"Mark Ruffalo plays him now."],
[2,"What’s Black Panther’s real name?","T’Challa",["M’Baku","N’Jadaka","T’Chaka"],"T’Chaka was his father."],
[2,"What’s Doctor Strange’s first name?","Stephen",["Victor","Stanley","Simon"],"He used to be a neurosurgeon."],
[2,"What’s Black Widow’s real name?","Natasha Romanoff",["Yelena Belova","Wanda Maximoff","Maria Hill"],"Yelena is her “little sister.”"],
[2,"What’s Star-Lord’s real name?","Peter Quill",["Peter Parker","Scott Lang","Quentin Beck"],"Chris Pratt plays him."],
[2,"What’s Captain Marvel’s real name in the MCU?","Carol Danvers",["Monica Rambeau","Kamala Khan","Billy Batson"],"Brie Larson plays her."],
[2,"Which hero is blind?","Daredevil",["Hawkeye","Moon Knight","Iron Fist"],"His other senses are super-powered."],
[2,"Which hero can shrink and talk to ants?","Ant-Man",["Spider-Man","Beast Boy","The Flash"],"Paul Rudd plays him."],
[2,"Which hero is called the “Merc with a Mouth”?","Deadpool",["Deathstroke","Domino","The Punisher"],"He talks to the audience a lot."],
[2,"What’s Green Arrow’s real name?","Oliver Queen",["Barry Allen","Hal Jordan","Roy Harper"],"He starred in the show Arrow."],
[2,"Which hero gets powers from our yellow sun?","Superman",["Captain Marvel","Thor","The Flash"],"Under a red sun he’s powerless."],
[2,"What’s Shazam’s real name?","Billy Batson",["Freddy Freeman","Bucky Barnes","Barry Allen"],"He’s just a kid who becomes a grown-up hero."],
[3,"What’s Ms. Marvel’s real name in the 2022 show?","Kamala Khan",["Riri Williams","Monica Rambeau","Jessica Jones"],"She’s from Jersey City."]
]);

add({id:"hx-animated",kind:"feature",title:"Saturday Morning Heroes",sub:"Cartoon heroes, turtles and Rangers"},[
[1,"In The Incredibles, which family member is super stretchy?","Elastigirl",["Violet","Dash","Jack-Jack"],"Holly Hunter voices her."],
[1,"In The Incredibles, what is Dash’s power?","Super speed",["Invisibility","Super strength","Fire powers"],"He gets in trouble at school for it."],
[2,"In The Incredibles, who designs the super suits?","Edna Mode",["Frozone","Mirage","Evelyn"],"“No capes!”"],
[2,"What color is Leonardo’s mask in Teenage Mutant Ninja Turtles?","Blue",["Red","Orange","Purple"],"Raph wears red, Mikey orange, Donnie purple."],
[2,"Who is the rat sensei of the Ninja Turtles?","Splinter",["Shredder","Krang","Casey Jones"],"He named them after his favorite artists."],
[2,"What are the Powerpuff Girls made of?","Sugar, spice and everything nice",["Snips, snails and puppy-dog tails","Candy, cake and ice cream","Rainbows and sunshine"],"Plus an accidental dose of Chemical X."],
[2,"Who voices Megamind?","Will Ferrell",["Jack Black","Steve Carell","Brad Pitt"],"Brad Pitt voices Metro Man."],
[2,"In Big Hero 6, what’s the city called?","San Fransokyo",["Tokyo City","New Tokyo","Neo San Francisco"],"It mixes San Francisco and Tokyo."],
[2,"Who leads the team in the original Mighty Morphin Power Rangers?","The Red Ranger",["The Blue Ranger","The Green Ranger","The Black Ranger"],"His name is Jason."],
[2,"In Bolt, what does Bolt the dog think he has?","Superpowers",["A family","Wings","A secret twin"],"He’s actually the star of a TV show."],
[2,"In Sky High, who goes to the floating school?","Teen superheroes",["Pilots","Wizards","Astronauts"],"Kurt Russell plays The Commander."],
[2,"In Teen Titans Go!, who leads the team?","Robin",["Cyborg","Beast Boy","Raven"],"Beast Boy turns into animals."],
[2,"In Despicable Me, what does Gru steal?","The Moon",["The Eiffel Tower","The Statue of Liberty","Gold"],"He shrinks it with a shrink ray."],
[2,"What’s Mr. Incredible’s real name?","Bob Parr",["Rick Dicker","Lucius Best","Buddy Pine"],"Lucius Best is Frozone, Buddy Pine is Syndrome."],
[3,"In Across the Spider-Verse, who leads the Spider-Society?","Miguel O’Hara",["Peter B. Parker","Spider-Gwen","Spider-Punk"],"He’s Spider-Man 2099."]
]);

add({id:"hx-quotes",kind:"feature",title:"Words of Power",sub:"Name the movie from the quote",lead:"Which movie is this line from?"},[
[1,"“With great power comes great responsibility.”","Spider-Man",["Superman","Batman","X-Men"],"Uncle Ben says it."],
[1,"“I am Iron Man.”","Iron Man",["The Avengers","Thor","Captain America: The First Avenger"],"He says it again at the end of Endgame."],
[2,"“Why so serious?”","The Dark Knight",["Batman Begins","Joker","Suicide Squad"],"Heath Ledger’s Joker says it."],
[2,"“I can do this all day.”","Captain America: The First Avenger",["Thor","Iron Man","Ant-Man"],"He says it again in Civil War and Endgame."],
[2,"“Wakanda forever!”","Black Panther",["Thor: Ragnarok","Iron Man 2","Ant-Man"],"It’s also the name of the sequel."],
[2,"“Avengers… assemble.”","Avengers: Endgame",["The Avengers","Avengers: Age of Ultron","Captain America: Civil War"],"Age of Ultron cut him off right before “assemble.”"],
[2,"“Puny god.”","The Avengers",["Thor: Ragnarok","Thor","Avengers: Endgame"],"Hulk says it after smashing Loki into the floor."],
[2,"“It’s not who I am underneath, but what I do that defines me.”","Batman Begins",["The Dark Knight","The Batman","Batman v Superman"],"Christian Bale’s first Batman movie."],
[2,"“That’s my secret, Cap. I’m always angry.”","The Avengers",["The Incredible Hulk","Thor: Ragnarok","Hulk"],"Then he turns into the Hulk."],
[2,"“Maximum effort!”","Deadpool",["Kick-Ass","Logan","The Suicide Squad"],"Ryan Reynolds named his company after it."],
[2,"“Honey, where is my super suit?”","The Incredibles",["Incredibles 2","Megamind","Sky High"],"Frozone shouts it at his wife."],
[2,"“Dormammu, I’ve come to bargain.”","Doctor Strange",["Thor: The Dark World","Avengers: Infinity War","Ant-Man"],"He says it again… and again… and again."],
[2,"“I’m vengeance.”","The Batman",["Batman Begins","The Dark Knight Rises","Justice League"],"Robert Pattinson says it."],
[2,"“Language!”","Avengers: Age of Ultron",["The Avengers","Captain America: Civil War","Avengers: Endgame"],"Cap scolds Tony, and never lives it down."],
[1,"“Up, up and away!”","Superman",["Captain Marvel","Iron Man","Shazam!"],"It started on the 1940s radio show."]
]);

add({id:"hx-emoji",kind:"feature",title:"Emoji Comics",sub:"Name the hero movie from the pictures",lead:"Which movie is this?",big:true},[
[1,"🕷️👦🏙️","Spider-Man",["Ant-Man","Venom","Daredevil"],"A spider-bitten kid in New York."],
[1,"🔨⚡👑","Thor",["Shazam!","The Flash","Black Adam"],"A god with a hammer."],
[1,"🟢💪😡","The Incredible Hulk",["Shrek","She-Hulk","The Mask"],"You wouldn’t like him when he’s angry."],
[2,"🦇🌃🃏","The Dark Knight",["Batman Begins","Joker","Catwoman"],"Batman versus the Joker."],
[2,"🐜👨🔬","Ant-Man",["Spider-Man","Honey, I Shrunk the Kids","A Bug’s Life"],"A tiny hero."],
[2,"🐈‍⬛👑🌍","Black Panther",["The Lion King","Catwoman","Puss in Boots"],"A king in a cat suit."],
[2,"👨‍👩‍👧‍👦🦸🔴","The Incredibles",["Fantastic Four","Sky High","Big Hero 6"],"A whole family of supers."],
[2,"🤖❤️👦🏙️","Big Hero 6",["The Iron Giant","WALL-E","Robots"],"Hiro and Baymax."],
[2,"💀🔫💬🌮","Deadpool",["Kick-Ass","The Punisher","Venom"],"Chimichangas count as tacos, right?"],
[2,"🌊🔱👑","Aquaman",["The Little Mermaid","Moana","Pirates of the Caribbean"],"The king of Atlantis."],
[2,"🧪⚡🏃💨","The Flash",["Shazam!","Speed Racer","Sonic the Hedgehog"],"Lightning plus chemicals equals speed."],
[2,"🦸‍♀️⚔️🪢","Wonder Woman",["Captain Marvel","Black Widow","Supergirl"],"Sword, shield and lasso."],
[2,"🧙‍♂️🌀🧤","Doctor Strange",["Harry Potter","Fantasia","Thor"],"Magic portals and fancy gloves."],
[2,"🐢🐢🐢🐢🍕","Teenage Mutant Ninja Turtles",["Finding Nemo","Ratatouille","Turtle Tale"],"Cowabunga!"],
[3,"🕷️🕸️🕷️🕸️🕷️","Spider-Man: No Way Home",["Spider-Man 2","Into the Spider-Verse","Venom"],"Three Spider-Men at once."]
]);

add({id:"hx-years",kind:"feature",title:"Name That Year",sub:"Pick the year it came out",lead:"What year did this come out?",years:true},[
[2,"Iron Man","2008","It launched the Marvel Cinematic Universe."],
[2,"The Avengers","2012","It was the first time the team came together on screen."],
[2,"Avengers: Endgame","2019","It was the biggest movie ever for a while."],
[2,"Batman Begins","2005","Christian Bale’s first time in the cape."],
[2,"Spider-Man (with Tobey Maguire)","2002","It was the first movie to make $100 million in one weekend."],
[2,"Superman (with Christopher Reeve)","1978","“You’ll believe a man can fly.”"],
[2,"Batman (with Michael Keaton)","1989","Prince made the soundtrack."],
[2,"X-Men","2000","Hugh Jackman’s first time as Wolverine."],
[2,"Guardians of the Galaxy","2014","Its soundtrack hit number one with only old songs."],
[2,"Wonder Woman (with Gal Gadot)","2017","Patty Jenkins directed it."],
[2,"The Incredibles","2004","Brad Bird wrote and directed it."],
[2,"Deadpool","2016","It was rated R and still broke records."],
[2,"Spider-Man: Into the Spider-Verse","2018","It won the Oscar for Best Animated Feature."],
[2,"Joker (with Joaquin Phoenix)","2019","He won the Oscar for Best Actor."],
[3,"Teenage Mutant Ninja Turtles (the first live-action movie)","1990","The turtle suits came from Jim Henson’s Creature Shop."]
]);

add({id:"hx-finale",kind:"feature",title:"The Final Battle",sub:"The hardest questions of the night",mult:2,rule:"Double points on every question."},[
[3,"Which comic book introduced Superman in 1938?","Action Comics #1",["Detective Comics #27","Superman #1","Amazing Fantasy #15"],"A copy sold for $6 million in 2024."],
[3,"In which comic did Spider-Man first appear?","Amazing Fantasy #15",["The Amazing Spider-Man #1","Tales of Suspense #39","Strange Tales #110"],"Tales of Suspense #39 introduced Iron Man."],
[3,"Who co-created Spider-Man with Stan Lee?","Steve Ditko",["Jack Kirby","Bob Kane","John Romita"],"Jack Kirby co-created the Fantastic Four and the X-Men."],
[3,"Who created Batman with Bill Finger?","Bob Kane",["Jerry Siegel","Joe Shuster","Stan Lee"],"Siegel and Shuster created Superman."],
[3,"Which Infinity Stone was hidden on Vormir?","The Soul Stone",["The Mind Stone","The Time Stone","The Power Stone"],"It costs the one you love."],
[3,"Who guards the Bifrost bridge in Asgard?","Heimdall",["Odin","Volstagg","Fandral"],"Idris Elba plays him."],
[3,"Besides Heath Ledger, which actor won an Oscar for playing the Joker?","Joaquin Phoenix",["Jared Leto","Jack Nicholson","Mark Hamill"],"Mark Hamill voices the Joker in the cartoons."],
[3,"In the comics, which country is Wolverine from?","Canada",["The USA","Japan","Australia"],"He first appeared fighting the Hulk."],
[3,"What does S.H.I.E.L.D. stand for in the MCU?","Strategic Homeland Intervention, Enforcement and Logistics Division",["Supreme Headquarters International Espionage Law-Enforcement Division","Special Hero Intelligence and Espionage League Division","Strategic Hazard Intelligence Espionage Logistics Directorate"],"The comics used “Supreme Headquarters, International Espionage, Law-Enforcement Division.”"],
[3,"Which hero’s shield was triangle-shaped in their first comic?","Captain America",["Wonder Woman","Black Panther","Hawkeye"],"It changed to round in his second issue."],
[3,"At the start of Infinity War, how many Infinity Stones are on Earth?","Two",["One","Three","Four"],"The Time Stone and the Mind Stone."],
[3,"What’s the name of Thor’s axe?","Stormbreaker",["Mjolnir","Jarnbjorn","Gungnir"],"It was forged in the dying star of Nidavellir."]
]);

add({id:"hx-tiebreak",kind:"feature",extra:true,title:"Sudden Death",sub:"Tiebreakers"},[
[3,"In what year did the movie Iron Man come out?","2008",["2006","2010","2012"],"It started the MCU."],
[3,"Avengers: Endgame was which MCU movie in order?","The 22nd",["The 18th","The 20th","The 25th"],"It ended the “Infinity Saga.”"],
[3,"In what year was Fantastic Four #1 published?","1961",["1955","1966","1971"],"It kicked off the Marvel Age of comics."]
]);

add({id:"hx-speed",kind:"feature",title:"Lightning Round",sub:"Five seconds. No thinking. Just tap.",timer:5,speed:true,rule:"Only 5 seconds per question! Fast answers score big."},[
[1,"Batman’s city:","Gotham",["Metropolis","Wakanda","Asgard"],""],
[1,"The Hulk is…","Green",["Blue","Red","Purple"],""],
[1,"Thor swings a…","Hammer",["Sword","Bow","Shield"],""],
[1,"Spider-Man shoots…","Webs",["Lasers","Ice","Fire"],""],
[1,"Superman’s cape is…","Red",["Blue","Black","Yellow"],""],
[1,"Wolverine has…","Claws",["Wings","Webs","A hammer"],""],
[1,"Captain America carries a…","Shield",["Hammer","Bow","Sword"],""],
[1,"Aquaman lives…","Underwater",["In space","In a cave","In the sky"],""],
[1,"Wonder Woman’s rope is a…","Lasso",["Whip","Chain","Net"],""],
[1,"Iron Man’s suit is red and…","Gold",["Blue","Green","Black"],""],
[1,"The Flash is super…","Fast",["Strong","Tall","Stretchy"],""],
[1,"Ant-Man can get…","Tiny",["Invisible","Wet","Furry"],""],
[1,"Batman drives the…","Batmobile",["Batbus","Batvan","Bat-taxi"],""],
[1,"Black Panther’s country:","Wakanda",["Asgard","Gotham","Krypton"],""],
[1,"Hawkeye shoots…","Arrows",["Webs","Lasers","Darts"],""]
]);

/* ---------- Surprise rounds ---------- */
add({id:"hx-blackout",kind:"alarm",title:"Lights Out in Gotham",dark:true,alarm:"Someone smashed the Bat-Signal…",tagline:"The questions only show up on your phones. Shh.",rule:"The TV goes dark. Read each question on your phone.",emoji:"🦇🌑🔦🌃",fx:"flicker",c1:"#7b3dff",c2:"#0b0a1a",sfx:[["siren",0],["wobble",3.1]]},[
[2,"In The Dark Knight, what does the Joker make “disappear” in his famous magic trick?","A pencil",["A coin","A card","A knife"],"“Ta-da! It’s… it’s gone.”"],
[2,"In Batman Begins, what animal is young Bruce afraid of?","Bats",["Spiders","Snakes","Rats"],"He falls into a well full of them."],
[2,"Who plays Alfred in The Dark Knight trilogy?","Michael Caine",["Anthony Hopkins","Jeremy Irons","Gary Oldman"],"Gary Oldman plays Commissioner Gordon."],
[2,"Which Avenger has a metal arm?","Bucky Barnes",["Hawkeye","Falcon","Black Widow"],"He was the Winter Soldier."],
[2,"In Iron Man, where is Tony held captive when he builds his first suit?","In a cave",["In a submarine","On an island","In a prison"],"“Built this in a cave… with a box of scraps!”"],
[2,"In Ant-Man, what toy does Ant-Man fight on during the big battle?","A toy train set",["A LEGO castle","A race car track","A dollhouse"],"It’s a Thomas the Tank Engine set."],
[2,"In Thor: Ragnarok, who does Thor fight in the gladiator arena?","The Hulk",["Loki","Valkyrie","Korg"],"“He’s a friend from work!”"],
[2,"What name does Wolverine usually go by?","Logan",["Victor","Scott","Remy"],"His birth name is James Howlett."],
[2,"In Guardians of the Galaxy, what doesn’t Drax understand?","Metaphors",["Music","Money","Gravity"],"“Nothing goes over my head!”"],
[2,"In Spider-Man 2 (2004), what does Spider-Man stop with his bare hands and webs?","A runaway train",["A bus","A ferry","A plane"],"The passengers carry him to safety after."],
[1,"In The Batman (2022), which villain leaves riddles?","The Riddler",["The Penguin","Catwoman","The Joker"],"Paul Dano plays him."],
[3,"Which hero lives at 177A Bleecker Street?","Doctor Strange",["Spider-Man","Daredevil","Luke Cage"],"It’s the New York Sanctum."]
]);
add({id:"hx-takeover",kind:"alarm",title:"Villain Takeover",steal:50,alarm:"The villains have broken out…",tagline:"Guard your points, heroes.",rule:"Villain round: every right answer steals 50 points from whoever is in first place.",emoji:"🦹💰💥🃏",fx:"police",c1:"#16a34a",c2:"#052e16",sfx:[["klaxon",0],["slide",3.1]]},[
[2,"In Ant-Man, what was Scott Lang before he became a hero?","A burglar",["A bank robber","A pilot","A scientist"],"He went to prison for it."],
[2,"In The Dark Knight, what does the Joker rob at the start of the movie?","A bank",["A casino","A museum","An armored truck"],"His crew turns on each other one by one."],
[2,"Which Spider-Man villain is a cat burglar named Felicia Hardy?","Black Cat",["Catwoman","Silver Sable","Tigra"],"Catwoman is a Batman character."],
[2,"In Guardians of the Galaxy, what does Star-Lord steal on Morag?","The Orb",["The Tesseract","A spaceship","The Aether"],"It holds the Power Stone."],
[2,"In Avengers: Endgame, to which year do they go back to “borrow” stones in New York?","2012",["2008","2014","2016"],"The Battle of New York."],
[2,"Who plays Lex Luthor in Batman v Superman?","Jesse Eisenberg",["Kevin Spacey","Michael Rosenbaum","Nicholas Hoult"],"He played Mark Zuckerberg in The Social Network."],
[2,"In Black Panther, what does Klaue steal from a museum?","A vibranium axe",["An Infinity Stone","A diamond","A painting"],"Killmonger helps him do it."],
[2,"In Spider-Man: Homecoming, what does the Vulture try to steal at the end?","A plane full of Avengers gear",["Iron Man’s armor","Vibranium","Cap’s shield"],"The plane crashes on Coney Island."],
[2,"Which crime boss is called the Kingpin?","Wilson Fisk",["Norman Osborn","Otto Octavius","Max Dillon"],"Vincent D’Onofrio plays him."],
[2,"Who plays Oz in The Penguin TV show?","Colin Farrell",["Danny DeVito","Paul Dano","Barry Keoghan"],"Danny DeVito played the Penguin in 1992."],
[2,"Which Batman villain asks riddles before every crime?","The Riddler",["The Mad Hatter","The Joker","Hush"],"Jim Carrey played him in Batman Forever."],
[3,"In Suicide Squad, what’s the nickname for the team of villains?","Task Force X",["The Legion of Doom","The Injustice League","The Sinister Six"],"The Sinister Six are Spider-Man villains."]
]);
add({id:"hx-multiverse",kind:"alarm",title:"Multiverse Madness",mult:2,alarm:"A portal to another universe just opened…",tagline:"Every answer counts double.",rule:"Double points on every question!",emoji:"🌀🕸️🦸🦹",fx:"pulse",c1:"#e11d48",c2:"#3f0613",sfx:[["klaxon",0],["boom",3.1]]},[
[2,"In Into the Spider-Verse, what is Spider-Ham’s real name?","Peter Porker",["Peter Pig","Porky Parker","Hamilton Parker"],"John Mulaney voices him."],
[2,"In Into the Spider-Verse, what is Spider-Woman’s (Spider-Gwen’s) real name?","Gwen Stacy",["Mary Jane Watson","Peni Parker","Jessica Drew"],"Hailee Steinfeld voices her."],
[3,"Who plays Sylvie, the Loki variant, in the Loki show?","Sophia Di Martino",["Elizabeth Olsen","Tessa Thompson","Florence Pugh"],"She’s English, from Nottingham."],
[2,"In Doctor Strange in the Multiverse of Madness, which teen can travel between universes?","America Chavez",["Kamala Khan","Kate Bishop","Riri Williams"],"Xochitl Gomez plays her."],
[2,"In Loki, what does TVA stand for?","Time Variance Authority",["Time Vault Agency","Temporal Violation Agency","Timeline Verification Authority"],"They keep the “Sacred Timeline” in order."],
[2,"Which Batman returns in The Flash (2023)?","Michael Keaton",["Adam West","Val Kilmer","Christian Bale"],"Ben Affleck is in it too."],
[2,"Who voices Miles Morales in Into the Spider-Verse?","Shameik Moore",["Jake Johnson","Donald Glover","Tom Holland"],"Donald Glover helped inspire the creation of Miles."],
[2,"Which Spider-Man comes from a black-and-white 1930s world?","Spider-Man Noir",["Spider-Punk","Spider-Ham","Scarlet Spider"],"Nicolas Cage voices him."],
[3,"In Infinity War, how many possible futures does Doctor Strange look at?","14,000,605",["1,400,605","14,000,000","1,000,000"],"They win in only one."],
[2,"In WandaVision, which decade does the first episode copy?","The 1950s",["The 1970s","The 1980s","The 1990s"],"It was filmed in front of a live audience."],
[2,"In Logan, what’s the name of the young mutant girl who travels with him?","Laura",["Jubilee","Rogue","Kitty"],"Her code name is X-23."],
[3,"In Shazam! (2019), how old is Billy Batson?","14",["10","17","21"],"Zachary Levi plays his grown-up hero form."]
]);
add({id:"hx-speedforce",kind:"alarm",title:"Speed Force",timer:10,first:200,alarm:"Something just ran past at the speed of light…",tagline:"Ten seconds a question. Run!",rule:"Only 10 seconds a question! The fastest right answer gets a 200-point bonus.",emoji:"⚡🏃💨🔥",fx:"pulse",c1:"#ffb627",c2:"#e2420c",ink:"#1a0b00",sfx:[["klaxon",0],["slideUp",3.1],["powerup",3.8]]},[
[1,"What color is The Flash’s suit?","Red",["Blue","Green","Yellow"],"His logo is a lightning bolt."],
[1,"Which hero is called the Man of Steel?","Superman",["Iron Man","Batman","Cyborg"],"Iron Man is the one actually made of metal."],
[1,"Which hero says “Hulk smash!”?","The Hulk",["Thor","The Thing","Groot"],"He’s the strongest one there is."],
[1,"Captain America’s shield is red, white and…","Blue",["Gold","Green","Black"],"With a white star in the middle."],
[1,"Spider-Man’s suit is red and…","Blue",["Black","Gold","Green"],"His black suit came from Venom."],
[2,"Which Avenger is a god from Asgard?","Thor",["Vision","Hawkeye","Falcon"],"His dad is Odin."],
[1,"What’s on Batman’s chest?","A bat symbol",["A spider","An S","A star"],"Sometimes in a yellow oval."],
[2,"Which speedster is Wanda’s twin brother?","Quicksilver",["The Flash","Speedy","Kid Flash"],"His name is Pietro."],
[1,"Wonder Woman’s home island is full of…","Amazons",["Mermaids","Giants","Robots"],"It’s called Themyscira."],
[1,"Green Lantern’s ring glows…","Green",["Blue","Red","Yellow"],"Yellow was his old weakness."],
[2,"What can Ant-Man’s helmet let him talk to?","Ants",["Bees","Spiders","Dogs"],"He rides a flying ant named Ant-thony."],
[2,"Which hero gets super speed from the Speed Force?","The Flash",["Quicksilver","Superman","Black Panther"],"So does Kid Flash."]
]);
add({id:"hx-shawarma",kind:"alarm",title:"Shawarma Break",everyone:25,alarm:"The Avengers are hungry…",tagline:"Lunch is on Tony.",rule:"Snack break! Everyone who answers gets 25 points, right or wrong.",emoji:"🌯🍕🥤🍔",fx:"twinkle",c1:"#ffd166",c2:"#c2410c",ink:"#fff",sfx:[["siren",0],["powerup",3.1],["boing",3.8]]},[
[2,"After the Battle of New York, what food do the Avengers eat?","Shawarma",["Pizza","Tacos","Burgers"],"The scene was filmed the day after the premiere."],
[1,"What food do the Teenage Mutant Ninja Turtles love?","Pizza",["Tacos","Sushi","Hot dogs"],"Cowabunga!"],
[2,"In Spider-Man 2 (2004), what does Peter Parker deliver for his job?","Pizza",["Newspapers","Mail","Flowers"],"He gets fired for being late."],
[2,"In Thor (2011), what does Thor smash on a diner floor, shouting “Another!”?","A coffee mug",["A plate","A pie","A bottle"],"He loved the coffee."],
[2,"What’s Deadpool’s favorite food?","Chimichangas",["Burritos","Tacos","Nachos"],"He mentions them a lot."],
[2,"In Iron Man 2, Tony sits inside a giant sign shaped like what food?","A donut",["A pizza","A burger","A hot dog"],"It’s the Randy’s Donuts sign in Los Angeles."],
[2,"In Big Hero 6, what does Aunt Cass run?","A café",["A bakery","A pizza place","An ice cream shop"],"It’s called the Lucky Cat Café."],
[2,"In Spider-Man: Homecoming, how does Peter order his bodega sandwich?","Number 5, smushed down",["A BLT, extra crispy","Grilled cheese, no crust","A meatball sub, cut in half"],"The bodega cat is named Murph."],
[2,"Which Batman villain eats raw fish?","The Penguin",["Catwoman","Two-Face","The Joker"],"Danny DeVito ate it in Batman Returns."],
[2,"In Wonder Woman (2017), what does Diana try for the first time in London?","Ice cream",["Chocolate","Pizza","Fish and chips"],"“You should be very proud.”"],
[2,"In Captain Marvel, what store does Carol crash into when she lands on Earth?","A Blockbuster Video",["A Pizza Hut","A RadioShack","A Kmart"],"It’s set in 1995."],
[2,"In Spider-Man: Homecoming, what’s the name of Peter’s best friend who loves LEGO?","Ned",["Flash","Harry","Miles"],"He wants to be the “guy in the chair.”"]
]);

/* ---------- Kid mode ---------- */
add({id:"hx-kids",kind:"kid",title:"Little Heroes",sub:"Capes, masks and superpowers",timer:30,rule:"30 seconds per question. No points lost, ever!",emoji:"🦸🛡️⚡🕷️",c1:"#2a64c4",c2:"#ffd166",sillies:["Strike your best superhero pose!","Fly around the room like Superman!","Shoot pretend webs like Spider-Man!","Do your best Hulk roar!","Run in place as fast as The Flash!"]},[
[1,"What letter does Superman wear on his chest?","S",["B","H","W"],"It’s actually his family’s symbol."],
[1,"What color is the Hulk?","Green",["Blue","Pink","Orange"],"He gets bigger when he’s mad."],
[1,"What can Spider-Man climb?","Walls",["Clouds","Rainbows","Water"],"He sticks like a spider!"],
[1,"Who carries a round shield with a star on it?","Captain America",["Thor","Batman","Iron Man"],"He throws it like a frisbee."],
[1,"Which hero dresses like a bat?","Batman",["Superman","Robin","Hawkeye"],"He lives in a cave!"],
[1,"In The Incredibles, which baby has lots of powers?","Jack-Jack",["Dash","Violet","Syndrome"],"He can even turn into fire."],
[1,"What do the Ninja Turtles wear over their eyes?","Masks",["Glasses","Goggles","Hats"],"Each one is a different color."],
[1,"Which hero can fly and wears a red cape?","Superman",["Spider-Man","Hulk","Ant-Man"],"Up, up and away!"],
[1,"In PJ Masks, what animal is Catboy like?","A cat",["A dog","An owl","A lizard"],"Owlette is the owl and Gekko is the lizard."],
[1,"Which hero has a magic hammer?","Thor",["Hulk","Iron Man","Black Panther"],"Only someone worthy can lift it."],
[1,"What is Iron Man’s suit made of?","Metal",["Paper","Wood","Jelly"],"It’s red and gold."],
[2,"In Big Hero 6, what does Baymax ask before he can turn off?","“Are you satisfied with your care?”",["“Mission complete?”","“Beep boop?”","“Goodbye, friend?”"],"Then he deflates back into his box."]
]);
add({id:"hx-kidjokes",kind:"kid",title:"Super Silly",sub:"Hero jokes. Pick the punchline!",lead:"Pick the punchline!",timer:30,rule:"Pick the funniest punchline. 30 seconds a joke. No points lost, ever!",emoji:"😂🦸💥🤡",c1:"#e8283c",c2:"#ffd166",sillies:["Tell your neighbor your best joke!","Laugh like a super-villain: mwa-ha-ha!","Do a superhero landing!"]},[
[1,"Why is Spider-Man so good at computers?","He loves the web!",["He has eight legs","He types fast","Iron Man helps him"]],
[1,"What snack does Thor love?","Thor-tilla chips!",["Hammer-mints","Lightning bolts","Asgard bread"]],
[1,"Why is Batman so good at baseball?","He has lots of bats!",["He’s very fast","Robin helps him","He can see at night"]],
[1,"Why did the Hulk start a garden?","He has a green thumb!",["He liked carrots","He was bored","He needed flowers"]],
[1,"What’s Batman’s favorite part of a joke?","The punchline!",["The setup","The bat-tle","The laughing"]],
[1,"Why did the superhero flush the toilet?","It was his doody!",["He was clean","He lost his cape","He was fast"]],
[1,"How does The Flash say goodbye?","Catch you later!",["See you soon!","Bye-bye!","Run along!"]],
[1,"Why did the Ninja Turtle go to the doctor?","He felt shell-shocked!",["He ate too much pizza","He lost his mask","He was too slow"]],
[1,"Why did Thor go to the doctor?","He had a hammering headache!",["He lost his cape","He was too strong","Loki tricked him"]],
[1,"What’s Superman’s favorite part of the playground?","The super slide!",["The swings","The sandbox","The monkey bars"]],
[1,"How did the Hulk get so big?","He ate all his greens!",["He was angry","He drank milk","He slept a lot"]],
[1,"What’s Iron Man’s favorite kind of music?","Heavy metal!",["Pop","Jazz","Country"]]
]);

/* ---------- Party games ---------- */
add({id:"hx-draw",kind:"draw",title:"Comic Sketches",sub:"Draw a hero (or villain). Everyone else guesses it.",drawSec:90,artist:100,emoji:"🖍️🎨🦸💥",rule:"Pick one of three heroes on your phone and draw it. No letters! Guessers score like normal. Artists get 100 for every person who guesses theirs."},[]);
add({id:"hx-gif",kind:"gif",title:"GIF Signal",sub:"Answer with the perfect superhero GIF. Everyone votes for the funniest.",prompts:4,pickSec:75,voteSec:25,perVote:100,best:200,emoji:"🦸😂💥📱",rule:"Search for a GIF on your phone and add a caption if you like. Then vote for the funniest one. 100 points per vote, +200 for Best in Show."},[]);
add({id:"hx-fibs",kind:"fib",title:"Villain’s Bluff",sub:"Write a fake answer that fools your friends. Then find the truth.",prompts:4,writeSec:60,voteSec:25,truth:300,fooled:150,emoji:"🤥🦹🤫💥",rule:"Type a believable FAKE answer on your phone. Then pick the real one. Find the truth: +300. Fool someone with your fib: +150 each."},[]);

window.DRAW_PROMPTS = (window.DRAW_PROMPTS || []).concat(tag([
{t:"Spider-Man",kid:1},{t:"Batman",kid:1},{t:"Superman",kid:1},{t:"The Hulk",kid:1},{t:"Thor",kid:1},{t:"Iron Man",kid:1},
{t:"Captain America",kid:1},{t:"Wonder Woman",kid:1},{t:"The Incredibles",kid:1},{t:"Black Panther",kid:1},{t:"Ant-Man",kid:1},
{t:"Aquaman",kid:1},{t:"The Flash",kid:1},{t:"Groot",kid:1},{t:"Teenage Mutant Ninja Turtles",kid:1},{t:"Big Hero 6",kid:1},
{t:"Wolverine"},{t:"Deadpool"},{t:"The Joker"},{t:"Catwoman"},{t:"Doctor Octopus"},{t:"Storm"},{t:"Hawkeye"},{t:"The Penguin"},
{t:"Thanos"},{t:"Venom"},{t:"Captain Marvel"},{t:"Doctor Strange"},{t:"Robin"},{t:"Green Lantern"}
]));
window.GIF_PROMPTS = (window.GIF_PROMPTS || []).concat(tag([
{t:"When you discover your superpower.",kid:1},
{t:"Landing like a superhero.",kid:1},
{t:"When your sidekick messes up."},
{t:"When the villain talks way too long.",kid:1},
{t:"Putting on a cape for the first time.",kid:1},
{t:"When the Avengers theme starts.",kid:1},
{t:"When your secret identity almost gets out."},
{t:"When someone spoils the post-credits scene."},
{t:"Trying to lift Thor’s hammer.",kid:1},
{t:"When the hero shows up just in time.",kid:1},
{t:"Saving the day before lunch.",kid:1},
{t:"When your superpower is napping."},
{t:"When the Hulk gets hungry.",kid:1},
{t:"Waiting for Batman to see the Bat-Signal."},
{t:"When the villain actually has a good point."},
{t:"Trying to fly for the first time.",kid:1},
{t:"When you realize you’re the villain."},
{t:"Assembling the team for a group project."},
{t:"When your cape gets caught in the door.",kid:1},
{t:"Your victory pose.",kid:1}
]));
window.FIB_PROMPTS = (window.FIB_PROMPTS || []).concat(tag([
{q:"Superman’s Kryptonian name is Kal-____.",a:"El",h:["Zor","Ar","Ix"]},
{q:"Bruce Banner became the Hulk after a blast of ____ rays.",a:"gamma",h:["cosmic","X","laser"]},
{q:"The Fantastic Four got their powers from ____ rays.",a:"cosmic",h:["gamma","solar","moon"]},
{q:"Captain America was frozen in ____ for about 70 years.",a:"ice",h:["a cave","a time loop","carbonite"]},
{q:"In the MCU, Spider-Man’s best friend is named ____.",a:"Ned",h:["Ted","Ed","Fred"],kid:1},
{q:"Wolverine’s mutant power is a ____ factor.",a:"healing",h:["speed","fear","growth"]},
{q:"Batman’s first Robin was named Dick ____.",a:"Grayson",h:["Gordon","Graham","Grant"]},
{q:"Wonder Woman’s home island is called ____.",a:"Themyscira",h:["Amazonia","Paradise Rock","Olympia"]},
{q:"Tony Stark’s company is called Stark ____.",a:"Industries",h:["Enterprises","Corp","Labs"]},
{q:"Thor’s hammer can only be lifted by someone who is ____.",a:"worthy",h:["strong","royal","brave"],kid:1},
{q:"The Ninja Turtles are named after famous ____.",a:"artists",h:["scientists","pizza chefs","kings"],kid:1},
{q:"Black Panther’s powers come from a ____-shaped herb.",a:"heart",h:["star","moon","claw"]},
{q:"Batman’s butler is Alfred ____.",a:"Pennyworth",h:["Wayne","Butler","Jameson"]},
{q:"In Guardians of the Galaxy, Rocket is a genetically modified ____.",a:"raccoon",h:["badger","red panda","ferret"],kid:1}
]));
})();
