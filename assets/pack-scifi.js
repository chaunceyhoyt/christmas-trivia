/* Theme pack: Sci-Fi. Same round lineup as Movie Night (minus the picture/sound/video rounds).
   Rows: [tough, question, answer, [three wrong answers], fun fact]. Name That Year rows: [tough, title, year, fun fact]. */
(() => {
  const R = window.ROUNDS, theme = "scifi";
  const add = (meta, rows) => {
    const r = Object.assign({ theme }, meta);
    r.tough = rows.map(x => x[0]).join("");
    r.qs = rows.map(x => r.years ? [x[1], x[2], [], x[3] || ""] : x.slice(1));
    R.push(r);
  };
  const tag = arr => arr.map(x => Object.assign({ theme }, x));

add({id:"sf-galaxy",kind:"feature",title:"A Galaxy Far, Far Away",sub:"Jedi, droids and the Dark Side"},[
[1,"What’s the name of Han Solo’s ship?","The Millennium Falcon",["The Ghost","Slave I","The Razor Crest"],"Han won it from Lando in a card game."],
[1,"Who turns out to be Luke Skywalker’s father?","Darth Vader",["Obi-Wan Kenobi","Emperor Palpatine","Count Dooku"],"The real line is “No, I am your father,” not “Luke, I am your father.”"],
[1,"What small furry creatures live on the forest moon of Endor?","Ewoks",["Jawas","Porgs","Wookiees"],"Wicket is the most famous Ewok."],
[1,"Who trains Luke on the swamp planet Dagobah?","Yoda",["Obi-Wan Kenobi","Mace Windu","Qui-Gon Jinn"],"Frank Oz performed Yoda as a puppet."],
[2,"What’s the name of the ice planet in The Empire Strikes Back?","Hoth",["Ilum","Crait","Endor"],"The Hoth scenes were filmed on a glacier in Norway."],
[2,"Which bounty hunter takes Han Solo, frozen in carbonite, to Jabba?","Boba Fett",["Jango Fett","Bossk","IG-88"],"Jango Fett was his father, and Boba was his clone."],
[2,"Which droid speaks over six million forms of communication?","C-3PO",["R2-D2","BB-8","K-2SO"],"Anthony Daniels played him in all nine Skywalker movies."],
[2,"What is Darth Vader’s real name?","Anakin Skywalker",["Ben Skywalker","Ben Solo","Owen Lars"],"Ben Solo is Kylo Ren."],
[2,"Who composed the Star Wars music?","John Williams",["Hans Zimmer","Danny Elfman","James Horner"],"He also scored Jaws, E.T. and Harry Potter."],
[2,"What does Luke hit to blow up the first Death Star?","A thermal exhaust port",["A reactor vent","A shield generator","A hyperdrive core"],"It was only two meters wide."],
[2,"What color is Mace Windu’s lightsaber?","Purple",["Blue","Green","Yellow"],"Samuel L. Jackson asked for purple so he could find himself in the big battle."],
[2,"In The Force Awakens, what’s the name of the ball-shaped droid?","BB-8",["R2-D2","D-O","Chopper"],"It was a real working puppet on set."],
[2,"What do fans call Grogu from The Mandalorian?","Baby Yoda",["Tiny Jedi","Mini Mando","Little Green"],"His real name isn’t revealed until season 2."],
[3,"In Rogue One, what’s the name of the reprogrammed Imperial droid?","K-2SO",["IG-11","L3-37","AP-5"],"Alan Tudyk voices him."],
[3,"What was the original name of Boba Fett’s ship?","Slave I",["The Razor Crest","The Outrider","The Ghost"],"Jango Fett flew it first, in Attack of the Clones."]
]);

add({id:"sf-trek",kind:"feature",title:"The Final Frontier",sub:"Star Trek, from Kirk to Picard"},[
[1,"What’s the name of Captain Kirk’s starship?","USS Enterprise",["USS Voyager","USS Defiant","USS Discovery"],"Its registry number is NCC-1701."],
[1,"Which pointy-eared science officer is half Vulcan?","Spock",["Data","Worf","Sulu"],"Leonard Nimoy played him for almost 50 years."],
[1,"What hand sign goes with “Live long and prosper”?","The Vulcan salute",["The peace sign","Jazz hands","A thumbs up"],"Leonard Nimoy based it on a gesture from a Jewish blessing."],
[1,"What machine on Star Trek beams people from place to place?","The transporter",["The replicator","The holodeck","The tractor beam"],"It was cheaper than filming the ship landing every week."],
[2,"Who plays Captain Jean-Luc Picard?","Patrick Stewart",["William Shatner","Ian McKellen","Jonathan Frakes"],"He later starred in his own show, Picard."],
[2,"What’s Dr. McCoy’s nickname in the original series?","Bones",["Doc","Sawbones","Scotty"],"DeForest Kelley played him."],
[2,"Which android on The Next Generation wants to be more human?","Data",["Lore","Spock","The Doctor"],"Brent Spiner also played his evil twin, Lore."],
[2,"Which warrior race does Worf belong to?","Klingon",["Romulan","Vulcan","Ferengi"],"Michael Dorn played him on two different shows."],
[2,"What are the fluffy creatures that multiply out of control in a famous 1967 episode?","Tribbles",["Mogwai","Porgs","Furbies"],"The episode is “The Trouble with Tribbles.”"],
[2,"Which cyborg villains say “Resistance is futile”?","The Borg",["The Dominion","The Cardassians","The Romulans"],"They travel in giant cube-shaped ships."],
[2,"Who played Kirk in the 2009 Star Trek movie?","Chris Pine",["Chris Pratt","Zachary Quinto","Chris Evans"],"Zachary Quinto played Spock."],
[2,"Finish Captain Picard’s famous order: “Make it…”","So",["Happen","Snappy","Go"],"He also loved to say “Engage.”"],
[2,"What year did the original Star Trek TV show premiere?","1966",["1959","1972","1979"],"It only ran for three seasons."],
[3,"Who played Khan in The Wrath of Khan (1982)?","Ricardo Montalbán",["Christopher Lloyd","Benedict Cumberbatch","Malcolm McDowell"],"Benedict Cumberbatch played Khan in 2013."],
[3,"What is Scotty’s first name?","Montgomery",["Malcolm","Mitchell","Morgan"],"James Doohan played him."]
]);

add({id:"sf-aliens",kind:"feature",title:"Close Encounters",sub:"Aliens: friendly, scary and in between"},[
[1,"In E.T., what does E.T. want to do?","Phone home",["Find Elliott","Eat candy","Build a ship"],"“E.T. phone home.”"],
[1,"Who plays Agent J in Men in Black?","Will Smith",["Tommy Lee Jones","Chris Hemsworth","Martin Lawrence"],"Tommy Lee Jones plays Agent K."],
[1,"In Men in Black, what device erases people’s memories?","The neuralyzer",["The forget-o-matic","The memory zapper","The blanker"],"Agent J calls it the “flashy thing.”"],
[1,"Who plays Ripley in Alien?","Sigourney Weaver",["Jamie Lee Curtis","Linda Hamilton","Carrie Fisher"],"She got an Oscar nomination for the sequel, Aliens."],
[2,"In Alien (1979), what’s the name of the spaceship?","The Nostromo",["The Sulaco","The Prometheus","The Covenant"],"The Sulaco is the ship in Aliens."],
[2,"In Independence Day, what takes down the alien ships’ shields?","A computer virus",["A nuclear bomb","Water","Earth music"],"Jeff Goldblum uploads it from a laptop."],
[2,"In Signs, what is the aliens’ weakness?","Water",["Salt","Sunlight","Music"],"“Swing away, Merrill.”"],
[2,"In Arrival, what is Amy Adams’s character’s job?","Linguist",["Astronaut","Soldier","Doctor"],"She learns the aliens’ circle-shaped writing."],
[2,"In Predator, who leads the commando team?","Arnold Schwarzenegger",["Sylvester Stallone","Jesse Ventura","Carl Weathers"],"“Get to the choppa!”"],
[2,"In Close Encounters of the Third Kind, which landmark keeps showing up in people’s minds?","Devils Tower",["Mount Rushmore","The Grand Canyon","Area 51"],"Richard Dreyfuss sculpts it out of mashed potatoes."],
[2,"In War of the Worlds (2005), what finally kills the aliens?","Earth’s germs",["Nuclear weapons","Water","Loud music"],"Same as H.G. Wells’ 1898 novel."],
[2,"In Lilo & Stitch, what experiment number is Stitch?","626",["625","221","007"],"Stitch was built to cause chaos."],
[2,"In Nope (2022), what are the brother and sister trying to film?","A UFO",["Bigfoot","A ghost","A tornado"],"Jordan Peele wrote and directed it."],
[2,"In Mars Attacks!, what makes the Martians’ heads explode?","A Slim Whitman song",["Bagpipe music","Opera","Disco"],"The song is “Indian Love Call.”"],
[3,"In District 9, what nickname do people give the aliens?","Prawns",["Crabs","Bugs","Lobsters"],"It was filmed in Johannesburg, South Africa."]
]);

add({id:"sf-robots",kind:"feature",title:"Rise of the Machines",sub:"Robots, androids and AI gone rogue"},[
[1,"Who plays the Terminator?","Arnold Schwarzenegger",["Sylvester Stallone","Dolph Lundgren","Jean-Claude Van Damme"],"He says only about 17 lines in the first movie."],
[1,"In WALL-E, what’s the name of the sleek robot WALL-E falls for?","EVE",["AVA","ROXY","MO"],"MO is the little cleaning robot."],
[1,"In The Terminator, what AI starts the war against humans?","Skynet",["HAL","Ultron","The Matrix"],"It was built by Cyberdyne Systems."],
[1,"In Star Wars, which beeping droid is short, blue and white?","R2-D2",["BB-8","C-3PO","R5-D4"],"Kenny Baker sat inside him in the original trilogy."],
[2,"In 2001: A Space Odyssey, what’s the ship’s computer called?","HAL 9000",["MU-TH-UR","Skynet","JARVIS"],"“I’m sorry, Dave. I’m afraid I can’t do that.”"],
[2,"In The Iron Giant, what does the giant robot eat?","Metal",["Electricity","Rocks","Trees"],"Vin Diesel voices the Giant."],
[2,"In Big Hero 6, what is Baymax built to be?","A health care robot",["A security robot","A cooking robot","A fighting robot"],"“On a scale of 1 to 10, how would you rate your pain?”"],
[2,"Which city does RoboCop protect?","Detroit",["Chicago","New York","Los Angeles"],"Peter Weller plays Officer Murphy."],
[2,"In Blade Runner, what are the human-like androids called?","Replicants",["Synths","Hosts","Cylons"],"Hosts are from Westworld, Cylons from Battlestar Galactica."],
[2,"In Short Circuit, what is the robot’s name?","Johnny 5",["Number 6","Robbie","Max"],"“Johnny 5 is alive!”"],
[2,"In I, Robot, which actor plays the detective who distrusts robots?","Will Smith",["Keanu Reeves","Tom Cruise","Denzel Washington"],"It’s loosely based on Isaac Asimov’s stories."],
[2,"In Her (2013), who voices the AI Samantha?","Scarlett Johansson",["Emma Stone","Amy Adams","Jennifer Lawrence"],"She never appears on screen."],
[2,"In Transformers (2007), what does Bumblebee turn into?","A yellow Camaro",["A red fire truck","A yellow school bus","A police car"],"In the 1980s cartoon he was a VW Beetle."],
[2,"Which author wrote I, Robot and the Three Laws of Robotics?","Isaac Asimov",["Ray Bradbury","Arthur C. Clarke","Philip K. Dick"],"He wrote or edited more than 500 books."],
[3,"In Ex Machina, what’s the name of the AI robot?","Ava",["Samantha","EVE","Sonny"],"Alicia Vikander plays her. Sonny is the robot in I, Robot."],
[3,"What does M3GAN’s name stand for?","Model 3 Generative Android",["Mechanical 3rd Generation Android","Mega Electronic Guardian Android Network","Model 3 Guardian Assistant"],"She was built to be a kid’s best friend."]
]);

add({id:"sf-time",kind:"feature",title:"Time Travelers",sub:"Paradoxes, loops and DeLoreans"},[
[1,"In Back to the Future, what year does Marty travel back to?","1955",["1965","1945","1975"],"He nearly erases himself from existence."],
[1,"Who plays Marty McFly?","Michael J. Fox",["Matthew Broderick","Christopher Lloyd","Tom Hanks"],"He filmed Family Ties during the day and the movie at night."],
[2,"In Back to the Future, what fuel does the DeLorean need at first?","Plutonium",["Gasoline","Garbage","Lightning"],"After the future upgrade, it runs on garbage."],
[2,"What does Doctor Who’s time machine look like?","A blue police box",["A red phone booth","A grandfather clock","A double-decker bus"],"It’s called the TARDIS, and it’s bigger on the inside."],
[2,"In Bill & Ted’s Excellent Adventure, what do they travel through time in?","A phone booth",["A hot tub","A car","A refrigerator"],"Keanu Reeves plays Ted."],
[2,"In Groundhog Day, which town does Phil keep waking up in?","Punxsutawney",["Bedford Falls","Hill Valley","Hawkins"],"Bill Murray plays the grumpy weatherman."],
[2,"In Back to the Future Part II, what year does Marty visit in the future?","2015",["2000","2020","2025"],"He rides a hoverboard there."],
[2,"In Looper, who plays the older version of Joseph Gordon-Levitt’s character?","Bruce Willis",["Harrison Ford","Tom Cruise","Mel Gibson"],"Joseph wore makeup to look like a young Bruce."],
[2,"In Interstellar, what’s the name of the robot with a 75% humor setting?","TARS",["MAX","HAL","ROB"],"Bill Irwin voiced and operated him."],
[2,"In Avengers: Endgame, what do the heroes call their time-travel plan?","A time heist",["A time jump","Operation Rewind","Project Snap"],"They split up across 2012, 2013 and 2014."],
[2,"In The Terminator, why does Kyle Reese travel back to 1984?","To protect Sarah Connor",["To destroy Skynet","To find John Connor","To stop Cyberdyne"],"He’s sent by her son, John."],
[2,"In Edge of Tomorrow, what happens every time Tom Cruise’s character dies?","He restarts the same day",["He jumps to the future","He switches bodies","He becomes a ghost"],"The tagline was “Live. Die. Repeat.”"],
[2,"What alien race is Doctor Who?","A Time Lord",["A Dalek","A Cyberman","A Weeping Angel"],"Time Lords come from the planet Gallifrey."],
[3,"In 12 Monkeys, who travels back in time to stop a deadly virus?","Bruce Willis",["Brad Pitt","Kevin Costner","Mel Gibson"],"Brad Pitt got an Oscar nomination for playing a patient."],
[3,"In Tenet, which way do “inverted” objects move through time?","Backward",["Forward, but faster","Sideways","They freeze in time"],"Christopher Nolan wrote and directed it."]
]);

add({id:"sf-space",kind:"feature",title:"Lost in Space",sub:"Rockets, planets and the deep dark"},[
[1,"In The Martian, what does Matt Damon grow on Mars?","Potatoes",["Tomatoes","Corn","Carrots"],"He fertilizes them with the crew’s waste. Gross, but true."],
[2,"In Gravity, who plays the astronaut stranded in orbit?","Sandra Bullock",["Julia Roberts","Jessica Chastain","Natalie Portman"],"George Clooney co-stars."],
[2,"In Armageddon, what are the oil drillers sent to destroy?","An asteroid",["A comet","An alien ship","The moon"],"Bruce Willis leads the crew."],
[2,"In Avatar, what’s the name of the moon where the Na’vi live?","Pandora",["Endor","Arrakis","LV-426"],"It’s a moon, not a planet."],
[2,"In Dune, what valuable substance comes from the desert planet?","Spice",["Water","Gold","Vibranium"],"Its proper name is melange."],
[2,"Who plays Paul Atreides in Dune (2021)?","Timothée Chalamet",["Tom Holland","Ansel Elgort","Austin Butler"],"Austin Butler plays Feyd-Rautha in Part Two."],
[2,"In Dune, what are the giant creatures under the sand?","Sandworms",["Sand sharks","Graboids","Dragons"],"The Fremen call them Shai-Hulud."],
[2,"In Guardians of the Galaxy, what’s on Star-Lord’s cassette tape?","Awesome Mix Vol. 1",["Greatest Hits of 1985","Mom’s Mixtape","Space Jams"],"It was a gift from his mom."],
[2,"In Apollo 13, what famous line does Tom Hanks say?","“Houston, we have a problem.”",["“One small step for man.”","“The Eagle has landed.”","“To infinity and beyond!”"],"The real astronaut said “Houston, we’ve had a problem.”"],
[2,"In Passengers, who wakes up 90 years too early on a sleeping spaceship?","Chris Pratt",["Chris Pine","Chris Evans","Ryan Gosling"],"Jennifer Lawrence co-stars."],
[2,"In Interstellar, which crop is the last one still growing on Earth?","Corn",["Wheat","Rice","Potatoes"],"Christopher Nolan grew 500 acres of real corn for the movie."],
[2,"In WALL-E, what’s the name of the giant spaceship the humans live on?","The Axiom",["The Nostromo","The Avalon","The Endurance"],"Avalon is the ship in Passengers, Endurance the one in Interstellar."],
[2,"In Lost in Space, what does the robot shout to warn Will Robinson?","“Danger, Will Robinson!”",["“Run, Will Robinson!”","“Look out, Will!”","“Alert! Alert!”"],"The original show aired in the 1960s."],
[2,"In Alien, what’s the name of the ship’s cat?","Jones",["Mittens","Ripley","Felix"],"Ripley calls him Jonesy."],
[3,"In 2001: A Space Odyssey, what mysterious object appears to the apes?","A black monolith",["A crystal skull","A golden orb","A red cube"],"Another one turns up on the moon."]
]);

add({id:"sf-dystopia",kind:"feature",title:"Brave New Worlds",sub:"Dark futures and the heroes who fight them"},[
[1,"In The Hunger Games, which district is Katniss from?","District 12",["District 1","District 7","District 13"],"It’s the coal-mining district."],
[2,"In The Matrix, who offers Neo the red pill and the blue pill?","Morpheus",["Trinity","Agent Smith","The Oracle"],"Laurence Fishburne plays him."],
[2,"In The Hunger Games, who does Katniss volunteer to replace?","Her sister, Prim",["Her friend Rue","Her mother","Peeta"],"Prim’s full name is Primrose."],
[2,"In Mad Max: Fury Road, who plays Imperator Furiosa?","Charlize Theron",["Anya Taylor-Joy","Gal Gadot","Emily Blunt"],"Anya Taylor-Joy plays young Furiosa in the 2024 prequel."],
[2,"In Planet of the Apes (1968), what does Taylor find on the beach at the end?","The Statue of Liberty",["The Eiffel Tower","The Golden Gate Bridge","Big Ben"],"The planet was Earth all along."],
[2,"Who plays Tris in Divergent?","Shailene Woodley",["Jennifer Lawrence","Kristen Stewart","Emma Watson"],"The factions include Dauntless and Abnegation."],
[2,"In The Maze Runner, what are the creatures in the maze called?","Grievers",["Cranks","Crawlers","Hunters"],"Cranks show up in the sequels."],
[2,"Who stars in Minority Report, where police arrest people before they commit crimes?","Tom Cruise",["Will Smith","Matt Damon","Keanu Reeves"],"The psychics are called Precogs."],
[2,"In Ready Player One, what’s the name of the virtual world?","The OASIS",["The Matrix","The Grid","The Metaverse"],"Steven Spielberg directed it."],
[2,"In Fahrenheit 451, what do the firemen do?","Burn books",["Burn houses","Put out fires","Hunt robots"],"The title is said to be the temperature at which paper burns."],
[2,"In The Hunger Games, which bird becomes Katniss’s symbol?","The mockingjay",["The phoenix","The eagle","The raven"],"It’s a mix of a jabberjay and a mockingbird."],
[2,"In Snowpiercer, where do the last humans live?","On a train",["Underground","On a ship","On the moon"],"It circles a frozen Earth nonstop."],
[2,"In Blade Runner 2049, who plays Officer K?","Ryan Gosling",["Harrison Ford","Jared Leto","Oscar Isaac"],"Harrison Ford comes back as Deckard."],
[3,"Which George Orwell novel gave us “Big Brother is watching you”?","1984",["Brave New World","Fahrenheit 451","Animal Farm"],"It came out in 1949."],
[3,"In Gattaca, what does Ethan Hawke borrow from another man to fake his way into space?","His DNA",["His face","His passport","His voice"],"Jude Law plays the man he borrows it from."]
]);

add({id:"sf-tv",kind:"feature",title:"Small-Screen Sci-Fi",sub:"TV shows from the Twilight Zone to the Upside Down"},[
[1,"In Stranger Things, which girl has psychic powers?","Eleven",["Max","Nancy","Robin"],"She loves Eggo waffles."],
[1,"In Stranger Things, what’s the name of the dark parallel world?","The Upside Down",["The Shadow Realm","The Other Side","The Dark Zone"],"The show is set in Hawkins, Indiana."],
[2,"In The X-Files, what are the two FBI agents’ last names?","Mulder and Scully",["Mulder and Skinner","Crockett and Tubbs","Cagney and Lacey"],"“The truth is out there.”"],
[2,"In Futurama, what is Fry’s job?","Delivery boy",["Pilot","Robot repairman","Captain"],"He works for Planet Express."],
[2,"In Futurama, what’s the name of the rude robot?","Bender",["Hermes","Zoidberg","Calculon"],"He was built in Mexico."],
[2,"What’s the name of Doctor Who’s robot dog?","K-9",["Rover","Bolt","Sparky"],"He first appeared in 1977."],
[2,"Which classic show opens with “There is a fifth dimension beyond that which is known to man”?","The Twilight Zone",["The Outer Limits","The X-Files","Black Mirror"],"Rod Serling created and hosted it."],
[2,"In The Mandalorian, what does Grogu snack on that horrifies the Frog Lady?","Her eggs",["Blue milk","Cookies","Space crackers"],"He keeps sneaking them out of the jar."],
[2,"In Battlestar Galactica, what are the robot enemies called?","Cylons",["Borg","Daleks","Replicants"],"Some of them look exactly like humans."],
[2,"Which show is a collection of stories about the dark side of technology?","Black Mirror",["Westworld","Severance","Love, Death & Robots"],"The title means a phone or TV screen when it’s off."],
[2,"In Westworld, what are the theme park’s robots called?","Hosts",["Guests","Replicants","Synths"],"Guests are the paying humans."],
[2,"In Doctor Who, what do the Daleks shout?","“Exterminate!”",["“Delete!”","“Resistance is futile!”","“Destroy!”"],"The Cybermen are the ones who say “Delete!”"],
[2,"In Stranger Things, what game do the boys play in the basement?","Dungeons & Dragons",["Monopoly","Magic: The Gathering","Clue"],"The monsters are named after D&D creatures."],
[2,"In Severance, what’s the name of the company?","Lumon",["Initech","Cyberdyne","Weyland-Yutani"],"Workers’ memories are split between work and home."],
[3,"In Firefly, what’s the name of the ship?","Serenity",["Galactica","Rocinante","Destiny"],"The show lasted one season, then got a movie."],
[3,"In Quantum Leap, who is Sam’s holographic sidekick?","Al",["Ziggy","Gooshie","Bill"],"Ziggy is the computer."]
]);

add({id:"sf-quotes",kind:"feature",title:"Transmission Received",sub:"Name the movie from the quote",lead:"Which movie or show is this line from?"},[
[1,"“May the Force be with you.”","Star Wars",["Star Trek","Dune","The Matrix"],"It’s been said in every Star Wars movie."],
[1,"“I’ll be back.”","The Terminator",["Predator","Total Recall","RoboCop"],"Arnold wanted to say “I will be back.”"],
[1,"“Live long and prosper.”","Star Trek",["Star Wars","Dune","Doctor Who"],"Spock says it with the Vulcan salute."],
[1,"“I am Groot.”","Guardians of the Galaxy",["Avatar","The Iron Giant","Star Wars"],"Vin Diesel recorded it in several languages."],
[2,"“There is no spoon.”","The Matrix",["Inception","Minority Report","Tron"],"A kid bending spoons tells Neo."],
[2,"“In space, no one can hear you scream.”","Alien",["Gravity","Event Horizon","Sunshine"],"It was the movie’s poster tagline."],
[2,"“Open the pod bay doors, HAL.”","2001: A Space Odyssey",["Alien","Interstellar","Moon"],"HAL refuses."],
[2,"“Roads? Where we’re going, we don’t need roads.”","Back to the Future",["Back to the Future Part II","Mad Max","Bill & Ted’s Excellent Adventure"],"It’s the very last line of the first movie."],
[2,"“Do. Or do not. There is no try.”","The Empire Strikes Back",["A New Hope","Return of the Jedi","The Phantom Menace"],"Yoda says it on Dagobah."],
[2,"“Welcome to Earth!”","Independence Day",["Men in Black","Armageddon","Signs"],"Will Smith says it after punching an alien."],
[2,"“Hasta la vista, baby.”","Terminator 2: Judgment Day",["The Terminator","Predator","Total Recall"],"John Connor teaches the T-800 to say it."],
[2,"“Game over, man! Game over!”","Aliens",["Predator","Starship Troopers","The Thing"],"Bill Paxton says it as Private Hudson."],
[2,"“Do not go gentle into that good night.”","Interstellar",["Gravity","Ad Astra","The Martian"],"Michael Caine recites a Dylan Thomas poem."],
[2,"“The spice must flow.”","Dune",["Avatar","Star Wars","Arrival"],"The line was made up for the 1984 movie. It isn’t in the book."],
[3,"“I’ve seen things you people wouldn’t believe.”","Blade Runner",["Alien","Total Recall","Gattaca"],"Rutger Hauer rewrote the speech himself."]
]);

add({id:"sf-emoji",kind:"feature",title:"Emoji Transmission",sub:"Name the movie from the pictures",lead:"Which movie is this?",big:true},[
[1,"⭐⚔️🌌","Star Wars",["Star Trek","Guardians of the Galaxy","Dune"],"George Lucas wrote it."],
[1,"👽📞🏠","E.T. the Extra-Terrestrial",["Men in Black","Signs","Lilo & Stitch"],"E.T. phone home."],
[1,"🤖🌱❤️","WALL-E",["Big Hero 6","The Iron Giant","Robots"],"WALL-E finds a tiny plant."],
[2,"🚗⚡⏰🕰️","Back to the Future",["Cars","Tenet","Looper"],"Lightning hits the clock tower."],
[2,"💊🕶️💻","The Matrix",["Men in Black","Tron","Inception"],"Red pill or blue pill?"],
[2,"🦖🏝️🧬","Jurassic Park",["King Kong","Godzilla","The Land Before Time"],"Dino DNA from a mosquito."],
[2,"🕴️🕶️👽","Men in Black",["The Matrix","Independence Day","Agent Cody Banks"],"Suits, shades and aliens."],
[2,"🔵🌳🏹","Avatar",["The Smurfs","Lilo & Stitch","Brave"],"The Na’vi are blue."],
[2,"🏜️🪱👑","Dune",["Tremors","Mad Max","The Mummy"],"A desert, a giant worm and a duke’s heir."],
[2,"🪐📚⏳👨‍👧","Interstellar",["Signs","Gravity","Contact"],"A father, a bookshelf and a lot of lost time."],
[2,"🤖😎🏍️💥","Terminator 2: Judgment Day",["RoboCop","I, Robot","Transformers"],"Sunglasses, a motorcycle and a shotgun."],
[2,"🦍🌍🗽","Planet of the Apes",["King Kong","Rampage","Mighty Joe Young"],"The ending reveals the Statue of Liberty."],
[2,"🧑‍🚀🔴🥔","The Martian",["Gravity","Ad Astra","Total Recall"],"Potatoes on Mars."],
[2,"🏃🧩🌿🧱","The Maze Runner",["The Hunger Games","Divergent","Labyrinth"],"A giant maze with walls that move."],
[3,"🦈🌪️","Sharknado",["Jaws","The Meg","Deep Blue Sea"],"A TV movie that got five sequels."]
]);

add({id:"sf-years",kind:"feature",title:"Name That Year",sub:"Pick the year it came out",lead:"What year did this come out?",years:true},[
[2,"The Empire Strikes Back","1980","Many fans call it the best Star Wars movie."],
[2,"Alien","1979","Its tagline: “In space, no one can hear you scream.”"],
[2,"E.T. the Extra-Terrestrial","1982","It passed Star Wars as the highest-grossing movie ever."],
[2,"The Terminator","1984","It cost about $6.4 million to make."],
[2,"The Matrix","1999","It won four Oscars."],
[2,"Independence Day","1996","It opened over the Fourth of July weekend."],
[2,"Men in Black","1997","Will Smith sang its theme song, too."],
[2,"Jurassic Park","1993","Its dinosaurs mixed puppets with computer effects."],
[2,"Avatar","2009","It’s the highest-grossing movie of all time."],
[2,"Interstellar","2014","Kip Thorne, a real physicist, helped design its black hole."],
[2,"Dune (with Timothée Chalamet)","2021","Part Two came out in 2024."],
[2,"WALL-E","2008","It won the Oscar for Best Animated Feature."],
[2,"Terminator 2: Judgment Day","1991","Its liquid-metal effects were groundbreaking."],
[3,"Blade Runner","1982","It flopped at first and became a cult classic."],
[3,"2001: A Space Odyssey","1968","It came out a year before the real moon landing."]
]);

add({id:"sf-finale",kind:"feature",title:"Event Horizon",sub:"The hardest questions in the galaxy",mult:2,rule:"Double points on every question."},[
[3,"Who wrote Frankenstein (1818), often called the first science-fiction novel?","Mary Shelley",["Bram Stoker","Jules Verne","H.G. Wells"],"She started writing it when she was 18."],
[3,"Who directed both Alien and Blade Runner?","Ridley Scott",["James Cameron","Steven Spielberg","John Carpenter"],"He also directed The Martian."],
[3,"Who wrote Twenty Thousand Leagues Under the Seas?","Jules Verne",["H.G. Wells","Isaac Asimov","Arthur C. Clarke"],"Captain Nemo commands the submarine Nautilus."],
[3,"In the Alien movies, what’s the name of the evil corporation?","Weyland-Yutani",["Cyberdyne Systems","Tyrell Corporation","Umbrella Corporation"],"Cyberdyne built Skynet; Tyrell made the replicants."],
[3,"In The Hitchhiker’s Guide to the Galaxy, what is the answer to life, the universe and everything?","42",["7","101","Pi"],"Nobody knows what the question was."],
[3,"What was the first Star Trek movie called?","Star Trek: The Motion Picture",["The Wrath of Khan","First Contact","Generations"],"It came out in 1979."],
[3,"Which of these sci-fi movies won the Oscar for Best Picture?","The Shape of Water",["Avatar","Inception","E.T. the Extra-Terrestrial"],"It won for 2017."],
[3,"In The Matrix, what’s the name of Morpheus’s ship?","The Nebuchadnezzar",["The Nostromo","The Logos","The Hammer"],"The Logos and the Hammer show up in the sequels."],
[3,"Which author wrote the story that became Blade Runner?","Philip K. Dick",["Isaac Asimov","William Gibson","Ray Bradbury"],"The story is Do Androids Dream of Electric Sheep?"],
[3,"How fast does Han Solo say the Falcon made the Kessel Run?","Less than 12 parsecs",["Less than 5 parsecs","Exactly 20 parsecs","Less than 100 parsecs"],"A parsec is a distance, not a time!"],
[3,"In what year is the original Blade Runner set?","2019",["2049","2001","2020"],"The sequel jumps ahead 30 years."],
[3,"Which famous scientist wrote the novel that became Contact?","Carl Sagan",["Stephen Hawking","Neil deGrasse Tyson","Isaac Asimov"],"He died before the movie came out."]
]);

add({id:"sf-tiebreak",kind:"feature",extra:true,title:"Sudden Death",sub:"Tiebreakers"},[
[3,"In what year did the first Star Wars movie come out?","1977",["1975","1979","1980"],"It opened in only 32 theaters."],
[3,"About how far is the Moon from Earth?","About 239,000 miles",["About 23,900 miles","About 2.4 million miles","About 93 million miles"],"93 million miles is the distance to the Sun."],
[3,"How many people have walked on the Moon?","12",["6","24","2"],"All of them between 1969 and 1972."]
]);

add({id:"sf-speed",kind:"feature",title:"Lightning Round",sub:"Five seconds. No thinking. Just tap.",timer:5,speed:true,rule:"Only 5 seconds per question! Fast answers score big."},[
[1,"Yoda is…","Green",["Blue","Red","Purple"],""],
[1,"E.T. wants to phone…","Home",["Mom","Pizza","Mars"],""],
[1,"Chewbacca is a…","Wookiee",["Ewok","Jawa","Hutt"],""],
[1,"Spock’s ears are…","Pointy",["Round","Floppy","Tiny"],""],
[1,"The Terminator says “I’ll be…”","Back",["Gone","Fine","Late"],""],
[1,"Neo takes the ____ pill.","Red",["Blue","Green","Yellow"],""],
[1,"Darth Vader’s helmet is…","Black",["White","Red","Silver"],""],
[1,"WALL-E is a…","Robot",["Alien","Dog","Car"],""],
[1,"Groot is a…","Tree",["Rock","Raccoon","Robot"],""],
[1,"The TARDIS is…","Blue",["Red","Green","Gold"],""],
[1,"Stormtroopers wear…","White",["Black","Red","Green"],""],
[1,"Marty McFly drives a…","DeLorean",["Mustang","Beetle","Jeep"],""],
[1,"Mars is the ____ Planet.","Red",["Blue","Green","Ringed"],""],
[1,"Stitch is an…","Alien",["Dog","Koala","Robot"],""],
[1,"Men in Black wear…","Black suits",["Lab coats","Spacesuits","Jeans"],""]
]);

/* ---------- Surprise rounds ---------- */
add({id:"sf-blackout",kind:"alarm",title:"Power Failure",dark:true,alarm:"The ship just lost power…",tagline:"Emergency lights only. Shh.",rule:"The TV goes dark. Read each question on your phone.",emoji:"🚀🌑🔦👽",fx:"flicker",c1:"#7b3dff",c2:"#0b0a2a",sfx:[["siren",0],["wobble",3.1]]},[
[2,"In Alien, where does the baby alien burst out of?","A crew member’s chest",["The ship’s engine","An egg on the floor","The air vents"],"The other actors didn’t know exactly what was coming."],
[1,"In Star Wars, which desert planet is Luke from?","Tatooine",["Naboo","Coruscant","Alderaan"],"It has two suns."],
[2,"In Stranger Things, what does Joyce use to talk to Will?","Christmas lights",["A walkie-talkie","A Ouija board","A radio"],"She paints the alphabet on the wall under them."],
[2,"In The Matrix, what does Neo learn instantly by download?","Kung fu",["Karate","Boxing","Fencing"],"“I know kung fu.”"],
[2,"In Star Trek, where can the crew play inside holograms?","The holodeck",["The bridge","The transporter room","Ten Forward"],"Ten Forward is the ship’s lounge."],
[2,"In Independence Day, who plays the President?","Bill Pullman",["Harrison Ford","Michael Douglas","Jeff Bridges"],"He gives the big “Today we celebrate our Independence Day!” speech."],
[2,"On Halloween in E.T., what does Elliott dress E.T. up as?","A ghost",["A pirate","A cowboy","A clown"],"Nobody looks twice."],
[2,"In Back to the Future, what instrument does Marty play at the dance?","Guitar",["Drums","Saxophone","Piano"],"He plays “Johnny B. Goode.”"],
[2,"Who is the captain on Star Trek: The Next Generation?","Jean-Luc Picard",["James T. Kirk","Kathryn Janeway","Benjamin Sisko"],"Janeway captains Voyager."],
[3,"In Jurassic Park, which sick dinosaur does Ellie examine?","A triceratops",["A brachiosaurus","A stegosaurus","A velociraptor"],"It was a full-size animatronic."],
[2,"In Guardians of the Galaxy, what does Groot always say?","“I am Groot.”",["“Groot smash.”","“Groot.”","“I am tree.”"],"His friends somehow understand him."],
[3,"Where does The Thing (1982) take place?","Antarctica",["Alaska","The Moon","Siberia"],"Kurt Russell leads the research team."]
]);
add({id:"sf-abduction",kind:"alarm",title:"Alien Abduction",steal:50,alarm:"Something is hovering over the house…",tagline:"Hold on to your points.",rule:"Abduction round: every right answer beams up 50 points from whoever is in first place.",emoji:"🛸👽🐄💡",fx:"police",c1:"#22c55e",c2:"#052e16",sfx:[["klaxon",0],["slide",3.1]]},[
[1,"In Lilo & Stitch, who is Lilo’s big sister?","Nani",["Moana","Pleakley","Kida"],"She works hard to keep the family together."],
[2,"In Men in Black, what’s hidden on the cat’s collar?","A tiny galaxy",["A bomb","A map","A key"],"“The galaxy is on Orion’s belt.”"],
[2,"In Toy Story, what do the three-eyed aliens worship?","The Claw",["Buzz","The Pizza","The Rocket"],"“The Claw is our master.”"],
[2,"In Paul (2011), who voices the alien?","Seth Rogen",["Jonah Hill","Jack Black","Will Ferrell"],"Simon Pegg and Nick Frost co-star."],
[2,"In Monsters vs. Aliens, what’s the giant woman’s monster name?","Ginormica",["Gigantica","Megamind","Bigsy"],"Reese Witherspoon voices her."],
[2,"In Super 8, what are the kids filming when the train crashes?","A zombie movie",["A music video","A documentary","A science project"],"J.J. Abrams directed it, with Steven Spielberg producing."],
[2,"In The X-Files, what does the UFO poster in Mulder’s office say?","I Want to Believe",["The Truth Is Out There","Trust No One","They Are Here"],"“The truth is out there” is the show’s tagline."],
[2,"What do fans call the creature in Alien?","A xenomorph",["A predator","A replicant","A graboid"],"Graboids are the worms from Tremors."],
[2,"In Independence Day, where is the captured alien ship kept?","Area 51",["Roswell","Fort Knox","Cheyenne Mountain"],"The government said it didn’t exist."],
[2,"In Mars Attacks!, what do the Martians say over and over?","“Ack! Ack!”",["“Nanu nanu!”","“Take me to your leader!”","“Klaatu barada nikto!”"],"“Nanu nanu” is from Mork & Mindy."],
[2,"Which TV alien came from the planet Ork?","Mork",["ALF","Marvin","Zim"],"Robin Williams played him."],
[2,"What did ALF love to eat?","Cats",["Dogs","Socks","Only pizza"],"He came from the planet Melmac."]
]);
add({id:"sf-wormhole",kind:"alarm",title:"Wormhole",mult:2,alarm:"Spacetime is folding…",tagline:"Everything counts double on the other side.",rule:"Double points on every question!",emoji:"🌀🕳️⏳✨",fx:"pulse",c1:"#e11d48",c2:"#3f0613",sfx:[["klaxon",0],["boom",3.1]]},[
[2,"In Star Wars, what’s Princess Leia’s home planet?","Alderaan",["Naboo","Corellia","Yavin"],"The Death Star destroys it."],
[2,"In The Matrix, what’s the name of the last human city?","Zion",["Eden","Haven","Avalon"],"It’s deep underground."],
[2,"Who directed Avatar and Titanic?","James Cameron",["Steven Spielberg","Ridley Scott","Peter Jackson"],"He also made The Terminator."],
[2,"In Jurassic Park, what does Dr. Ian Malcolm study?","Chaos theory",["Paleontology","Genetics","Robotics"],"“Life, uh, finds a way.”"],
[2,"In Back to the Future, what’s the name of Marty’s town?","Hill Valley",["Hawkins","Twin Peaks","Haddonfield"],"Hawkins is from Stranger Things."],
[2,"In E.T., which actress plays little Gertie?","Drew Barrymore",["Dakota Fanning","Christina Ricci","Kirsten Dunst"],"She was 6 years old."],
[2,"What does TARDIS stand for?","Time And Relative Dimension In Space",["Time And Reality Distortion In Space","Travel Across Realms and Dimensions In Space","Time And Relative Distance In Space"],"It’s bigger on the inside."],
[3,"In The Terminator, what year is Kyle Reese from?","2029",["1997","2019","2049"],"Judgment Day was first set for 1997."],
[2,"In Interstellar, why does one hour on Miller’s planet cost seven years?","It’s close to a black hole",["It spins too fast","It’s made of ice","Time stops underwater"],"The black hole is called Gargantua."],
[2,"In Avatar, what’s the precious mineral humans mine on Pandora?","Unobtanium",["Vibranium","Adamantium","Kryptonite"],"The name is an old engineering joke."],
[3,"Who plays Dr. Ellie Sattler in Jurassic Park?","Laura Dern",["Julianne Moore","Sigourney Weaver","Jodie Foster"],"She came back for Jurassic World Dominion."],
[2,"In Star Wars, what is Kylo Ren’s real name?","Ben Solo",["Anakin Solo","Jacen Solo","Luke Solo"],"He’s Han and Leia’s son."]
]);
add({id:"sf-hyperspeed",kind:"alarm",title:"Jump to Hyperspace",timer:10,first:200,alarm:"Punch it…",tagline:"Ten seconds a question. Make the jump.",rule:"Only 10 seconds a question! The fastest right answer gets a 200-point bonus.",emoji:"🚀💫⚡🌠",fx:"pulse",c1:"#38bdf8",c2:"#0c1445",sfx:[["klaxon",0],["slideUp",3.1],["powerup",3.8]]},[
[1,"In Star Wars, what weapon do Jedi use?","Lightsabers",["Blasters","Bowcasters","Phasers"],"Sith lightsabers are red."],
[1,"In Star Trek, what do they carry instead of blasters?","Phasers",["Lightsabers","Bowcasters","Ray guns"],"“Set phasers to stun.”"],
[1,"In Toy Story, Buzz Lightyear is a…","Space Ranger",["Pilot","Moon Cadet","Star Commander"],"He works for Star Command."],
[1,"What is WALL-E’s job?","Cleaning up trash",["Building ships","Delivering mail","Cooking"],"He squashes trash into little cubes."],
[1,"In Jurassic Park, what brings the dinosaurs back?","DNA",["Magic","Time travel","Lightning"],"They found it in mosquitoes trapped in amber."],
[1,"In E.T., Elliott flies across the moon on a…","Bike",["Skateboard","Broom","Car"],"It became Steven Spielberg’s company logo."],
[2,"In The Matrix, Neo leans back to dodge…","Bullets",["Arrows","Cars","Lasers"],"The effect was called “bullet time.”"],
[1,"In Star Wars, R2-D2 is a…","Droid",["Wookiee","Clone","Jedi"],"He beeps instead of talking."],
[2,"In Stranger Things, what’s Eleven’s favorite food?","Eggo waffles",["Pizza","Pancakes","Cereal"],"Eggo sales went up after the show."],
[2,"In Back to the Future, what’s Doc Brown’s dog named in 1985?","Einstein",["Newton","Edison","Tesla"],"His dog in 1955 is named Copernicus."],
[1,"In Avatar, what color are the Na’vi?","Blue",["Green","Gray","Purple"],"They’re about 10 feet tall."],
[2,"In Men in Black, Frank the alien is disguised as a…","Pug",["Cat","Parrot","Hamster"],"He sings “I Will Survive” in the sequel."]
]);
add({id:"sf-cantina",kind:"alarm",title:"Cantina Round",everyone:25,alarm:"The space cantina is open…",tagline:"Pull up a stool. The band is playing.",rule:"Snack break! Everyone who answers gets 25 points, right or wrong.",emoji:"🥛🍹👽🍕",fx:"twinkle",c1:"#ffd166",c2:"#c2410c",ink:"#fff",sfx:[["siren",0],["powerup",3.1],["boing",3.8]]},[
[2,"In Star Wars, what color is the milk Luke drinks on Tatooine?","Blue",["Green","Pink","Purple"],"Green milk shows up in The Last Jedi."],
[2,"In Star Trek, which machine makes food out of thin air?","The replicator",["The transporter","The holodeck","The tricorder"],"It can make almost any dish."],
[2,"In Back to the Future, what drink does Marty order at the 1955 diner?","A Tab",["A Coke","A milkshake","A root beer"],"The owner says he can’t give him a tab unless he orders something."],
[2,"In Men in Black, what does Edgar the bug drink?","Sugar water",["Coffee","Soda","Milk"],"He pours a whole lot of sugar in."],
[3,"In The Hitchhiker’s Guide to the Galaxy, what’s the best drink in the universe?","The Pan Galactic Gargle Blaster",["Romulan ale","Blue milk","Slurm"],"Drinking one is like having your brains smashed out by a slice of lemon wrapped round a gold brick."],
[2,"In Futurama, what’s the name of the addictive soda?","Slurm",["Buzz Cola","Duff","Nuka-Cola"],"Buzz Cola is from The Simpsons."],
[2,"In The Matrix, what does Cypher eat while making his traitor deal?","A steak",["A burger","Lobster","Pizza"],"“Ignorance is bliss.”"],
[2,"In Spaceballs, which villain is made of pizza?","Pizza the Hutt",["Jabba the Pizza","Pepperoni Fett","Darth Pizza"],"He eats himself to death."],
[2,"What drink does Captain Picard always order?","Earl Grey tea, hot",["Coffee, black","Romulan ale","Hot chocolate"],"“Tea. Earl Grey. Hot.”"],
[2,"In Back to the Future Part II, what does Doc feed his Mr. Fusion?","Garbage",["Pizza","Plutonium","Rain"],"A banana peel and the last of a can of beer."],
[2,"In Stranger Things, which ice cream shop do Steve and Robin work at?","Scoops Ahoy",["Dairy Queen","Ice Cream Island","Frosty’s"],"It’s inside the Starcourt Mall."],
[3,"In The Last Jedi, which creature does Luke milk on Ahch-To?","A thala-siren",["A bantha","A tauntaun","A porg"],"Porgs are the little birds."]
]);

/* ---------- Kid mode ---------- */
add({id:"sf-kids",kind:"kid",title:"Space Cadets",sub:"Rockets, robots and friendly aliens",timer:30,rule:"30 seconds per question. No points lost, ever!",emoji:"🚀🤖👽⭐",c1:"#2a64c4",c2:"#ffd166",sillies:["Do a robot dance!","Count down from 10 and blast off!","Walk like an astronaut on the Moon!","Make your best alien noise!","Beep and boop like R2-D2!"]},[
[1,"What do astronauts wear in space?","A spacesuit",["A swimsuit","Pajamas","A tuxedo"],"Spacesuits keep them warm and give them air."],
[1,"What planet do we live on?","Earth",["Mars","Jupiter","The Moon"],"It’s the third planet from the Sun."],
[1,"In Toy Story, who says “To infinity and beyond!”?","Buzz Lightyear",["Woody","Rex","Jessie"],"He thinks he can really fly."],
[1,"What color is the planet Mars?","Red",["Blue","Green","Purple"],"Rusty dirt makes it red."],
[1,"In Lilo & Stitch, what color is Stitch?","Blue",["Green","Red","Yellow"],"He has big ears and four arms."],
[1,"What do we call it when a rocket takes off?","A launch",["A splash","A slide","A nap"],"3, 2, 1, liftoff!"],
[1,"In WALL-E, what does WALL-E find that’s green and alive?","A plant",["A frog","Slime","A balloon"],"He keeps it in an old shoe."],
[1,"What shines in the sky at night and changes shape?","The Moon",["The Sun","A rainbow","A cloud"],"It doesn’t really change; we just see different parts lit up."],
[1,"In Star Wars, which little green Jedi talks in a funny order?","Yoda",["Grogu","Chewbacca","Jabba"],"“Judge me by my size, do you?”"],
[2,"Which planet has big rings around it?","Saturn",["Mars","Earth","Mercury"],"The rings are made of ice and rock."],
[1,"In Big Hero 6, Baymax is big, white and…","Puffy",["Spiky","Tiny","Scary"],"He’s full of air, like a balloon."],
[2,"Who was the first person to walk on the Moon?","Neil Armstrong",["Buzz Lightyear","Buzz Aldrin","John Glenn"],"Buzz Lightyear is named after Buzz Aldrin, the second person on the Moon!"]
]);
add({id:"sf-kidjokes",kind:"kid",title:"Cosmic Comedy",sub:"Space jokes. Pick the punchline!",lead:"Pick the punchline!",timer:30,rule:"Pick the funniest punchline. 30 seconds a joke. No points lost, ever!",emoji:"😂🚀👽🌙",c1:"#e8283c",c2:"#ffd166",sillies:["Tell your neighbor your best joke!","Laugh like an alien!","Moonwalk across the room!"]},[
[1,"How do you throw a party in space?","You planet!",["You rocket!","You call NASA!","You float!"]],
[1,"Why did the cow go to space?","To see the moooon!",["To find milk","To jump over it","To moo at stars"]],
[1,"What do aliens put on their toast?","Space jam!",["Moon butter","Star sprinkles","Comet cheese"]],
[1,"Why did the sun go to school?","To get brighter!",["To make friends","To learn math","To stay warm"]],
[1,"What is an astronaut’s favorite key on the keyboard?","The space bar!",["The enter key","The shift key","The moon key"]],
[1,"How does the moon cut his hair?","Eclipse it!",["With scissors","He doesn’t","With a laser"]],
[1,"What kind of music do planets like?","Nep-tunes!",["Rock and roll","Pop music","Moon songs"]],
[1,"Where do astronauts park their spaceships?","At a parking meteor!",["In a garage","On the moon","Under the stars"]],
[1,"What do you call a robot that always takes the long way?","R2-Detour!",["C-3PO","Robo-Slow","WALL-E"]],
[1,"Why are aliens so tidy?","They have lots of space!",["They love to clean","Their moms make them","They hate dust"]],
[1,"What did Mars say to Saturn?","Give me a ring sometime!",["Nice moons!","You’re so far away!","Let’s orbit!"]],
[1,"Why did the robot go on vacation?","To recharge its batteries!",["To see the beach","It was rusty","To meet aliens"]]
]);

/* ---------- Party games ---------- */
add({id:"sf-draw",kind:"draw",title:"Space Sketches",sub:"Draw a sci-fi movie. Everyone else guesses it.",drawSec:90,artist:100,emoji:"🖍️🎨🚀🛸",rule:"Pick one of three movies on your phone and draw it. No letters! Guessers score like normal. Artists get 100 for every person who guesses theirs."},[]);
add({id:"sf-gif",kind:"gif",title:"GIF Transmission",sub:"Answer with the perfect sci-fi GIF. Everyone votes for the funniest.",prompts:4,pickSec:75,voteSec:25,perVote:100,best:200,emoji:"🛸😂🚀📱",rule:"Search for a GIF on your phone and add a caption if you like. Then vote for the funniest one. 100 points per vote, +200 for Best in Show."},[]);
add({id:"sf-fibs",kind:"fib",title:"Space Fibs",sub:"Write a fake answer that fools your friends. Then find the truth.",prompts:4,writeSec:60,voteSec:25,truth:300,fooled:150,emoji:"🤥🚀🤫👽",rule:"Type a believable FAKE answer on your phone. Then pick the real one. Find the truth: +300. Fool someone with your fib: +150 each."},[]);

window.DRAW_PROMPTS = (window.DRAW_PROMPTS || []).concat(tag([
{t:"Star Wars",kid:1},{t:"E.T. the Extra-Terrestrial",kid:1},{t:"WALL-E",kid:1},{t:"Jurassic Park",kid:1},{t:"Lilo & Stitch",kid:1},
{t:"The Iron Giant",kid:1},{t:"Big Hero 6",kid:1},{t:"Ghostbusters",kid:1},{t:"Transformers",kid:1},{t:"Godzilla",kid:1},
{t:"Toy Story aliens",kid:1},{t:"Men in Black",kid:1},{t:"Avatar",kid:1},{t:"Lost in Space",kid:1},{t:"Mars Attacks!",kid:1},
{t:"The Matrix"},{t:"Back to the Future"},{t:"Alien"},{t:"Doctor Who"},{t:"Star Trek"},{t:"Stranger Things"},{t:"The Terminator"},
{t:"Dune"},{t:"Interstellar"},{t:"Gravity"},{t:"The Martian"},{t:"Independence Day"},{t:"Planet of the Apes"},{t:"Armageddon"},{t:"Tron"}
]));
window.GIF_PROMPTS = (window.GIF_PROMPTS || []).concat(tag([
{t:"When the aliens finally land.",kid:1},
{t:"Your face when the robot says “I’m sorry, I can’t do that.”"},
{t:"When you jump to hyperspace.",kid:1},
{t:"When the Wi-Fi goes down on the spaceship."},
{t:"Your first step on Mars.",kid:1},
{t:"When someone says Star Trek is better than Star Wars."},
{t:"When the time machine actually works.",kid:1},
{t:"Meeting your future self."},
{t:"When the spaceship runs out of snacks.",kid:1},
{t:"Zero-gravity dance party.",kid:1},
{t:"When the robot learns to love."},
{t:"When an alien eats your lunch.",kid:1},
{t:"Explaining the internet to someone from 1955."},
{t:"When your droid won’t stop beeping.",kid:1},
{t:"“Beam me up!” Right now!"},
{t:"When you finally get a hoverboard.",kid:1},
{t:"Getting frozen in carbonite."},
{t:"When the self-driving car takes a wrong turn."},
{t:"When the robot vacuum gets stuck again.",kid:1},
{t:"When the twist is that it was Earth all along."}
]));
window.FIB_PROMPTS = (window.FIB_PROMPTS || []).concat(tag([
{q:"In Star Wars, Chewbacca’s home planet is ____.",a:"Kashyyyk",h:["Wookieeland","Endor","Furrion"]},
{q:"In E.T., Elliott’s little sister is named ____.",a:"Gertie",h:["Gracie","Molly","Annie"],kid:1},
{q:"Spock’s home planet is ____.",a:"Vulcan",h:["Romulus","Spocktopia","Mercury"]},
{q:"In Back to the Future, Doc Brown’s first name is ____.",a:"Emmett",h:["Edward","Elmer","Ernest"]},
{q:"In Men in Black, Agent K is played by Tommy Lee ____.",a:"Jones",h:["Lewis","James","Lee"]},
{q:"In WALL-E, WALL-E’s only pet is a ____.",a:"cockroach",h:["mouse","goldfish","snail"],kid:1},
{q:"In Alien, the crew calls the ship’s computer ____.",a:"Mother",h:["Father","Nanny","Captain"]},
{q:"In The Matrix, Agent Smith always calls Neo “Mr. ____.”",a:"Anderson",h:["Neo","Smith","Jones"]},
{q:"In Star Wars, the fuzzy little birds on Luke’s island are called ____.",a:"porgs",h:["puffins","borgs","fluffs"],kid:1},
{q:"In Dune, the desert people are called the ____.",a:"Fremen",h:["Sandmen","Duners","Spicers"]},
{q:"Doctor Who’s favorite gadget is the ____ screwdriver.",a:"sonic",h:["laser","quantum","magic"]},
{q:"In Jurassic Park, the T. rex’s vision is supposedly based on ____.",a:"movement",h:["heat","smell","color"]},
{q:"In Independence Day, the President used to be a fighter ____.",a:"pilot",h:["jet mechanic","astronaut","general"]},
{q:"In Star Trek, Mr. Sulu’s first name is ____.",a:"Hikaru",h:["Hiro","Kenji","Takashi"]}
]));
})();
