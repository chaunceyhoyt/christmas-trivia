/* Extra questions for replay variety. Each round still plays 10 questions a game; a bigger pool means
   fewer repeats. Rows are [toughness, question, answer, [three wrong answers], fun fact].
   Name That Year rows are [toughness, movie, year, fun fact]. Loaded after questions.js and
   questions-movies.js. office.html doesn't load this file, so the office edition keeps its own set. */
(() => {
  const byId = id => window.ROUNDS.find(r => r.id === id);
  const more = (id, rows) => {
    const r = byId(id); if (!r) return;
    rows.forEach(x => {
      r.qs.push(r.years ? [x[1], x[2], [], x[3] || ""] : x.slice(1));
      r.tough = (r.tough || "") + x[0];
    });
  };
  window.moreQuestions = more;

/* ================= Christmas ================= */
more("classics", [
[1,"In It’s a Wonderful Life, what does George offer to lasso for Mary?","The moon",["A star","A cloud","The North Star"],"“You want the moon? Just say the word, and I’ll throw a lasso around it.”"],
[2,"In It’s a Wonderful Life, how much money does Uncle Billy misplace?","$8,000",["$800","$80,000","$5,000"],"He folds it into Potter’s newspaper by mistake."],
[2,"In White Christmas, what are the names of the singing Haynes sisters?","Betty and Judy",["Betty and Joan","Rosemary and Vera","Judy and Mary"],"Rosemary Clooney plays Betty, and Vera-Ellen plays Judy."],
[2,"In A Christmas Story, which relative sends Ralphie the pink bunny suit?","Aunt Clara",["Aunt Martha","Grandma Parker","Aunt Edna"],"“He looks like a deranged Easter Bunny.”"],
[2,"Who plays Buddy’s dad, Walter Hobbs, in Elf?","James Caan",["Ed Asner","Bob Newhart","Robert De Niro"],"Ed Asner plays Santa, and Bob Newhart plays Papa Elf."],
[2,"Which future star played little Susan Walker in Miracle on 34th Street (1947)?","Natalie Wood",["Shirley Temple","Elizabeth Taylor","Judy Garland"],"She was 8 years old."]
]);
more("quotes", [
[1,"“I’m a cotton-headed ninny muggins!”","Elf",["The Santa Clause","Fred Claus","Jingle All the Way"],"Buddy says it after he slows down the toy line."],
[1,"“You’ll shoot your eye out!”","A Christmas Story",["Home Alone","Christmas Vacation","The Santa Clause"],"Ralphie hears it from his mom, his teacher and even Santa."],
[1,"“Every time a bell rings, an angel gets his wings.”","It’s a Wonderful Life",["Miracle on 34th Street","The Bishop’s Wife","White Christmas"],"Zuzu says it at the very end."],
[1,"“Welcome to the party, pal!”","Die Hard",["Lethal Weapon","Die Hard 2","Violent Night"],"McClane yells it at a police car."],
[1,"“Keep the change, ya filthy animal.”","Home Alone",["Home Alone 2: Lost in New York","Christmas Vacation","Jingle All the Way"],"It’s a line from Angels with Filthy Souls, the fake gangster movie Kevin watches."]
]);
more("emoji", [
[1,"🏨 🗽 👦 🕊️ 🧱","Home Alone 2: Lost in New York",["Home Alone","Elf","Miracle on 34th Street"],"Kevin ends up alone in New York City."],
[2,"🏠 🔄 🇬🇧 🇺🇸 💕","The Holiday",["Love Actually","Last Christmas","Four Christmases"],"Two women swap houses for Christmas."],
[2,"🎅 📦 🧝 🇬🇧 🚀","Arthur Christmas",["The Christmas Chronicles","Klaus","Fred Claus"],"Santa’s son has to deliver one missed present."],
[2,"📮 ✉️ 🧸 ❄️ 🏝️","Klaus",["The Polar Express","Arthur Christmas","Rise of the Guardians"],"A postman and a toymaker start the Santa legend."],
[1,"🇬🇧 💕 🪧 🎤 ✈️","Love Actually",["The Holiday","Last Christmas","Bridget Jones’s Diary"],"Remember the cue cards?"]
]);
more("cartoons", [
[2,"In Disney’s Prep & Landing (2009), what are Wayne and Lanny?","Elves who get homes ready for Santa",["Reindeer trainers","North Pole mail carriers","Snowmen who guard the workshop"],"It first aired on ABC."],
[2,"What animation style did It’s a SpongeBob Christmas! (2012) use?","Stop-motion",["Hand-drawn","CGI","Live action with puppets"],"Bikini Bottom was built out of real models."],
[2,"Who made Emmet Otter’s Jug-Band Christmas (1977)?","Jim Henson",["Rankin/Bass","Chuck Jones","Hanna-Barbera"],"It used Muppets and real models of the river."],
[1,"In Mickey’s Christmas Carol, who plays Bob Cratchit?","Mickey Mouse",["Donald Duck","Goofy","Jiminy Cricket"],"Scrooge McDuck plays Ebenezer Scrooge."],
[2,"In A Charlie Brown Christmas, what does Linus recite to explain what Christmas is all about?","The Christmas story from the Gospel of Luke",["’Twas the Night Before Christmas","A poem about snow","The Twelve Days of Christmas"],"He drops his blanket in the middle of it."]
]);
more("eighties", [
[2,"In A Christmas Story, what’s the name of Ralphie’s little brother?","Randy",["Ronnie","Schwartz","Flick"],"He eats “like a little piggy.”"],
[1,"Who plays the cynical TV boss Frank Cross in Scrooged?","Bill Murray",["Chevy Chase","Dan Aykroyd","Steve Martin"],"It came out in 1988."],
[3,"In Trading Places, what do the Duke brothers try to corner the market on?","Frozen orange juice",["Pork bellies","Gold","Coffee"],"The crop report scheme at the end is the twist."],
[3,"A Christmas Story is based on the stories of which humorist, who also narrates it?","Jean Shepherd",["Garrison Keillor","Andy Rooney","Erma Bombeck"],"He also has a cameo in the Santa line."],
[2,"In Prancer (1989), what does young Jessica find in the woods?","An injured reindeer",["A lost elf","A talking snowman","Santa’s sleigh"],"She’s sure it’s one of Santa’s."]
]);
more("nineties", [
[3,"The Preacher’s Wife (1996) is a remake of which 1947 film?","The Bishop’s Wife",["It’s a Wonderful Life","Holiday Affair","Christmas in Connecticut"],"Cary Grant played the angel in the original."],
[1,"In The Santa Clause, what’s the name of Scott Calvin’s son?","Charlie",["Bernard","Neal","Tommy"],"Eric Lloyd played him in all three movies."],
[3,"In Home Alone 3 (1997), what’s the name of the boy who fights off the spies?","Alex Pruitt",["Kevin McCallister","Max Hobbs","Buzz Pruitt"],"Alex D. Linz plays him."],
[3,"In the 1994 Miracle on 34th Street, Kris works at which fictional store instead of Macy’s?","Cole’s",["Gimbels","Shopper’s Express","Bloomingdale’s"],"Macy’s wouldn’t take part this time."],
[2,"In All I Want for Christmas (1991), what do the two kids want for Christmas?","Their parents back together",["A puppy","Snow in New York","A new house"],"Lauren Bacall plays their grandmother."]
]);
more("modern", [
[1,"In Elf, who plays Jovie?","Zooey Deschanel",["Amy Adams","Kristen Bell","Anne Hathaway"],"She sings “Baby, It’s Cold Outside” with Will Ferrell over the credits."],
[2,"In Klaus, what’s the name of the spoiled postman sent to Smeerensburg?","Jesper",["Mogens","Alva","Lars"],"Jason Schwartzman voices him."],
[2,"In Arthur Christmas, what’s the name of Arthur’s high-tech big brother?","Steve",["Malcolm","Bryony","Grandsanta"],"Hugh Laurie voices him."],
[2,"In The Holiday, what’s Jack Black’s job?","Film composer",["Screenwriter","Actor","Chef"],"He makes up a little theme for each person he meets."],
[2,"In Last Christmas (2019), what does Kate work as in a year-round Christmas shop?","An elf",["Santa’s helper on a sleigh","A cashier","A toymaker"],"Emilia Clarke plays Kate."]
]);
more("scrooge", [
[1,"Counting Jacob Marley, how many ghosts visit Scrooge?","Four",["Three","Two","Five"],"Marley first, then Past, Present and Yet to Come."],
[2,"In A Christmas Carol, what’s the name of Scrooge’s cheerful nephew?","Fred",["Bob","Jacob","Tim"],"He invites Scrooge to Christmas dinner every year."],
[2,"In A Christmas Carol, who was young Scrooge’s jolly first boss?","Mr. Fezziwig",["Jacob Marley","Bob Cratchit","Mr. Topper"],"His Christmas party is one of the happiest scenes."],
[3,"In A Christmas Carol, what’s the name of the woman young Scrooge loved and lost?","Belle",["Fan","Martha","Clara"],"Fan is Scrooge’s sister."],
[3,"In what year did Alastair Sim’s classic Scrooge come out?","1951",["1938","1970","1984"],"In Britain it was simply called Scrooge."]
]);
more("soundtrack", [
[3,"Which singer’s “Christmas (Baby Please Come Home)” plays over the opening of Gremlins?","Darlene Love",["Ronnie Spector","Brenda Lee","Ella Fitzgerald"],"It first came out in 1963."],
[3,"How old was Brenda Lee when she recorded “Rockin’ Around the Christmas Tree”?","13",["16","18","10"],"It became a hit again thanks to Home Alone."],
[2,"Who wrote the song “White Christmas”?","Irving Berlin",["Cole Porter","Johnny Mercer","Sammy Cahn"],"Bing Crosby’s version is one of the best-selling singles ever."],
[2,"Which Burl Ives song comes from the 1964 Rudolph special?","A Holly Jolly Christmas",["Here Comes Santa Claus","Frosty the Snowman","Jingle Bell Rock"],"Sam the Snowman sings it."],
[1,"Which song do the waiters dance to on The Polar Express?","Hot Chocolate",["Believe","When Christmas Comes to Town","Spirit of the Season"],"“Here, we only have one rule…”"]
]);
more("years", [
[2,"Scrooged","1988","It was Bill Murray’s first starring role in four years."],
[2,"White Christmas","1954","It was the top-grossing movie of 1954."],
[2,"A Charlie Brown Christmas","1965","CBS executives thought it would flop."],
[1,"Love Actually","2003","It came out the same year as Elf."],
[2,"Klaus","2019","It was Netflix’s first animated movie."],
[1,"The Grinch (animated, with Benedict Cumberbatch)","2018","It’s the third version of the story."]
]);
more("finale", [
[3,"In It’s a Wonderful Life, what’s the name of the bar in Pottersville?","Nick’s",["Martini’s","Potter’s Place","Joe’s"],"In the real Bedford Falls, it’s Martini’s."],
[3,"Rudolph the Red-Nosed Reindeer started in 1939 as a booklet for which department store?","Montgomery Ward",["Macy’s","Sears","Gimbels"],"The store gave away millions of copies."],
[3,"Which Christmas song did Gene Autry first record in 1949?","Rudolph the Red-Nosed Reindeer",["Jingle Bell Rock","Blue Christmas","Silver Bells"],"It sold millions and made Rudolph a star."],
[3,"The Nightmare Before Christmas began as a poem Tim Burton wrote while working where?","Disney",["Pixar","Warner Bros.","Rankin/Bass"],"He wrote it in the early 1980s."],
[3,"In Love Actually, which song does the Prime Minister dance to around Number 10?","Jump (For My Love)",["Love Is All Around","All I Want for Christmas Is You","Girls Just Want to Have Fun"],"It’s by the Pointer Sisters."]
]);
more("rudolph", [
[2,"Who voices Sam the Snowman in Rudolph the Red-Nosed Reindeer?","Burl Ives",["Bing Crosby","Fred Astaire","Jimmy Durante"],"He also sings “A Holly Jolly Christmas.”"],
[2,"Who narrates Frosty the Snowman (1969)?","Jimmy Durante",["Burl Ives","Fred Astaire","Mickey Rooney"],"He also sings the title song."],
[3,"Who voices Kris Kringle in Santa Claus Is Comin’ to Town?","Mickey Rooney",["Fred Astaire","Burl Ives","Jim Backus"],"He voiced Santa again in The Year Without a Santa Claus."],
[2,"In Frosty the Snowman, what’s the name of Professor Hinkle’s rabbit?","Hocus Pocus",["Abracadabra","Presto","Snowball"],"He keeps stealing the hat back."],
[2,"In The Year Without a Santa Claus, who is Snow Miser and Heat Miser’s mother?","Mother Nature",["Mrs. Claus","Old Man Winter","Father Time"],"She makes them work out a deal."]
]);
more("grinch", [
[2,"Who narrates the 2018 animated movie The Grinch?","Pharrell Williams",["Kenan Thompson","Danny DeVito","Bill Murray"],"Benedict Cumberbatch voices the Grinch."],
[1,"On Christmas morning, with no presents at all, what do the Whos do?","Sing",["Cry","Go back to bed","Call the police"],"That’s when the Grinch’s heart grows."],
[1,"At the end, what does the Grinch carve at the Whos’ feast?","The roast beast",["The Who-ham","The turkey","The figgy pudding"],"He carves it himself."],
[2,"In The Grinch (2018), what’s the name of the chubby reindeer who helps him?","Fred",["Rudolph","Prancer","Ralph"],"Fred’s whole family shows up later."],
[3,"Who plays Martha May Whovier in How the Grinch Stole Christmas (2000)?","Christine Baranski",["Molly Shannon","Jane Krakowski","Megan Mullally"],"The Grinch and the Mayor both had a crush on her."]
]);
more("homealone", [
[1,"In Home Alone, what kind of pizza does Kevin order “just for me”?","A plain cheese pizza",["Pepperoni","Hawaiian","Sausage and peppers"],"“A lovely cheese pizza, just for me.”"],
[2,"In Home Alone, what’s the name of the cheap uncle who calls Kevin a jerk?","Uncle Frank",["Uncle Rob","Uncle Jeff","Uncle Fuller"],"Jeff is Kevin’s brother, and Fuller is his cousin."],
[2,"In Home Alone 2, where does Kevin first meet the Pigeon Lady?","Central Park",["Times Square","The Brooklyn Bridge","Rockefeller Center"],"Brenda Fricker plays her."],
[2,"In Home Alone, which burglar steps on the nail?","Harry",["Marv","Both of them","Neither"],"Marv steps on the glass ornaments."],
[1,"Who plays Kevin McCallister?","Macaulay Culkin",["Elijah Wood","Jonathan Taylor Thomas","Haley Joel Osment"],"He was 10 when Home Alone came out."]
]);
more("griswold", [
[1,"Who plays Ellen Griswold in Christmas Vacation?","Beverly D’Angelo",["Juliette Lewis","Diane Ladd","Mary Steenburgen"],"She played Ellen in every Vacation movie."],
[1,"Who plays Cousin Eddie?","Randy Quaid",["Dennis Quaid","John Candy","Brian Doyle-Murray"],"He also played Eddie in the first Vacation."],
[2,"In Christmas Vacation, what does Clark forget to bring to cut down the tree?","A saw",["Gloves","Rope","A map"],"So they pull it out, roots and all."],
[3,"What does Clark say he works on at his job?","A non-nutritive cereal varnish",["Rocket fuel","Dog food flavors","Christmas light timers"],"He designs food additives."],
[2,"What does Cousin Eddie wear under his white sweater?","A dickey",["A bow tie","A turtleneck","A Christmas tie"],"“It’s a dickey, Clark.”"]
]);
more("snowday", [
[2,"On The Office, Dwight dresses as which Christmas figure from his family’s tradition?","Belsnickel",["Krampus","Father Christmas","Jack Frost"],"He judges people “impish” or “admirable.”"],
[2,"Festivus ends with the “Feats of” what?","Strength",["Courage","Endurance","Wits"],"Festivus isn’t over until you pin the head of the household."],
[3,"Doctor Who’s Christmas specials began in which year, with The Christmas Invasion?","2005",["1999","2010","1963"],"David Tennant’s first full story as the Doctor."],
[2,"Who stars in the 2015 Netflix special A Very Murray Christmas?","Bill Murray",["Will Ferrell","Steve Martin","Jimmy Fallon"],"Sofia Coppola directed it."],
[2,"In 1977, David Bowie sang “Little Drummer Boy / Peace on Earth” with whom?","Bing Crosby",["Frank Sinatra","Dean Martin","Perry Como"],"It was for Bing’s Christmas TV special."]
]);
more("turbo", [
[2,"Which robot hamsters were the hot toy of 2009?","Zhu Zhu Pets",["Furby","Hatchimals","Fingerlings"],"They ran around in plastic tubes."],
[2,"Which 2016 hot toy hatched out of an egg?","Hatchimals",["Furby","Fingerlings","Zhu Zhu Pets"],"Kids had to rub the egg until it hatched."],
[1,"Which beanbag animals made TY famous in the ’90s?","Beanie Babies",["Pound Puppies","Pogs","Polly Pocket"],"People collected them as an “investment.”"],
[1,"Which console’s motion-controlled bowling was the holiday hit of 2006?","Nintendo Wii",["Xbox 360","PlayStation 3","GameCube"],"It came with Wii Sports."],
[3,"What was the name of Sony’s robot dog, first sold in 1999?","AIBO",["Poo-Chi","Rover","Teksta"],"Sony brought it back in 2018."]
]);
more("nightmare", [
[2,"In The Nightmare Before Christmas, who made Sally?","Dr. Finkelstein",["Oogie Boogie","The Mayor","Jack"],"She keeps poisoning him to sneak out."],
[1,"In The Nightmare Before Christmas, what does everyone call Santa?","Sandy Claws",["Father Frost","The Red Man","Kris"],"“Kidnap the Sandy Claws…”"],
[2,"What’s the subtitle of Gremlins 2?","The New Batch",["The Return","Back for More","After Midnight"],"It’s set in a New York skyscraper."],
[2,"Where is the original Black Christmas (1974) set?","A sorority house",["A hospital","A shopping mall","A ski lodge"],"Bob Clark directed it, and later A Christmas Story."],
[2,"Who plays the dad in Krampus (2015)?","Adam Scott",["Paul Rudd","Ben Stiller","Jason Bateman"],"Toni Collette plays the mom."]
]);
more("diehard", [
[2,"In Die Hard, what’s the name of the Nakatomi boss Hans questions?","Mr. Takagi",["Mr. Ellis","Mr. Nakatomi","Mr. Gruber"],"Ellis is the coke-snorting co-worker."],
[1,"Who plays John McClane?","Bruce Willis",["Mel Gibson","Kurt Russell","Sylvester Stallone"],"He was best known for TV’s Moonlighting at the time."],
[2,"In Die Hard, what’s the name of Hans’s long-haired henchman out for revenge?","Karl",["Theo","Fritz","Tony"],"His brother Tony was McClane’s first victim."],
[1,"What’s the subtitle of Die Hard 2?","Die Harder",["Harder to Kill","With a Vengeance","Live Free"],"With a Vengeance is Die Hard 3."],
[2,"In Violent Night, what’s Santa’s favorite weapon?","A sledgehammer",["An axe","A candy cane","A sword"],"He calls it Skullcrusher."]
]);
more("blitzen", [
[1,"Rudolph’s nose is…","Red",["Blue","Green","Gold"],"It glows, too."],
[1,"Santa’s helpers are…","Elves",["Gnomes","Trolls","Fairies"],"They work at the North Pole."],
[1,"Jack Frost nips at your…","Nose",["Toes","Ears","Cheeks"],"Chestnuts roasting on an open fire…"],
[1,"Frosty’s eyes are made of…","Coal",["Buttons","Rocks","Raisins"],"Two eyes made out of coal."],
[1,"The Grinch’s heart was two sizes too…","Small",["Big","Cold","Green"],"It grows three sizes that day."]
]);
/* ================= Movie Night ================= */
more("mv-classics", [
[1,"In The Wizard of Oz, what’s the name of Dorothy’s dog?","Toto",["Spot","Rex","Benji"],"Toto was played by a female Cairn terrier named Terry."],
[2,"In Jaws, what’s the name of the salty shark hunter?","Quint",["Hooper","Brody","Ahab"],"Robert Shaw plays him."],
[2,"In Casablanca, what’s the name of Rick’s nightclub?","Rick’s Café Américain",["The Blue Parrot","Sam’s Place","Café Morocco"],"The Blue Parrot is Ferrari’s rival club."],
[1,"In Jurassic Park, who founded the park?","John Hammond",["Ian Malcolm","Alan Grant","Dennis Nedry"],"“Spared no expense.”"],
[1,"In E.T., what does Elliott’s flying bike pass in front of?","The moon",["The sun","A rainbow","The Hollywood sign"],"It became Steven Spielberg’s company logo."]
]);
more("mv-disney", [
[1,"In The Lion King, what’s the name of the wise old baboon?","Rafiki",["Zazu","Timon","Scar"],"He holds baby Simba up on Pride Rock."],
[1,"In Beauty and the Beast, what’s the name of the motherly teapot?","Mrs. Potts",["Mrs. Kettle","Babette","Madame Wardrobe"],"Her son Chip is a teacup."],
[1,"In Toy Story, what’s the name of the space-themed restaurant?","Pizza Planet",["Pizza Palace","Planet Pizza","Space Slice"],"Its delivery truck shows up in almost every Pixar movie."],
[2,"In Monsters, Inc., what’s Sulley’s full name?","James P. Sullivan",["Mike Wazowski","Randall Boggs","Henry J. Waternoose"],"John Goodman voices him."],
[1,"In Moana, what’s the name of the giant glittery crab?","Tamatoa",["Kakamora","Te Kā","Heihei"],"He sings “Shiny.”"],
[1,"In Aladdin, what’s the name of Jafar’s parrot?","Iago",["Abu","Rajah","Zazu"],"Gilbert Gottfried voices him."]
]);
more("mv-marvel", [
[1,"What is Captain America’s real name?","Steve Rogers",["Bucky Barnes","Sam Wilson","Peter Parker"],"Chris Evans plays him."],
[1,"Who plays Thor?","Chris Hemsworth",["Chris Evans","Chris Pratt","Liam Hemsworth"],"Three Chrises are in the Avengers."],
[2,"Who plays Shuri, T’Challa’s tech-genius sister, in Black Panther?","Letitia Wright",["Lupita Nyong’o","Danai Gurira","Angela Bassett"],"She takes the mantle in Wakanda Forever."],
[1,"Which purple Titan collects the Infinity Stones?","Thanos",["Ultron","Ronan","Dormammu"],"Josh Brolin plays him."],
[1,"In Guardians of the Galaxy, what kind of animal is Rocket?","A raccoon",["A badger","A fox","A red panda"],"He hates being called that."],
[2,"Before his accident, what was Doctor Strange’s job?","Neurosurgeon",["Heart surgeon","ER doctor","Lawyer"],"Benedict Cumberbatch plays him."]
]);
more("mv-starwars", [
[1,"Who plays Han Solo in the original Star Wars movies?","Harrison Ford",["Mark Hamill","Kurt Russell","Billy Dee Williams"],"He also played Indiana Jones."],
[1,"Who plays Princess Leia in the original Star Wars movies?","Carrie Fisher",["Natalie Portman","Sigourney Weaver","Kathleen Turner"],"She also wrote books and fixed up other people’s scripts."],
[1,"What’s the name of the giant slug-like gangster on Tatooine?","Jabba the Hutt",["Watto","Greedo","Salacious Crumb"],"Leia takes him down in Return of the Jedi."],
[2,"Who played young Anakin Skywalker in The Phantom Menace?","Jake Lloyd",["Hayden Christensen","Haley Joel Osment","Jonathan Lipnicki"],"Hayden Christensen took over in Episode II."],
[2,"In The Force Awakens, which desert planet is Rey from?","Jakku",["Tatooine","Hoth","Naboo"],"She scavenges old Star Destroyers for parts."]
]);
more("mv-comedy", [
[2,"In Superbad, how old does McLovin’s fake ID say he is?","25",["21","30","18"],"He’s from Hawaii, apparently."],
[2,"In Tommy Boy, Chris Farley tries to save his family’s what?","Auto parts company",["Bowling alley","Hardware store","Newspaper"],"David Spade plays Richard."],
[2,"In Happy Gilmore, which sport does Happy really want to play?","Hockey",["Baseball","Football","Basketball"],"He hits golf balls like slap shots."],
[1,"In Airplane!, finish the line: “I am serious… and don’t call me ____.”","Shirley",["Sherlock","Stanley","Shelly"],"Leslie Nielsen says it."],
[1,"Which two actors play the Wedding Crashers?","Owen Wilson and Vince Vaughn",["Ben Stiller and Owen Wilson","Will Ferrell and John C. Reilly","Seth Rogen and Jonah Hill"],"It came out in 2005."]
]);
more("mv-awards", [
[2,"Which movie won Best Picture for 1994?","Forrest Gump",["Pulp Fiction","The Shawshank Redemption","Four Weddings and a Funeral"],"All three were nominated."],
[3,"Who has won more Oscars than anyone else, with 22?","Walt Disney",["John Williams","Steven Spielberg","Meryl Streep"],"He was nominated 59 times."],
[2,"Which actress holds the record for most acting nominations?","Meryl Streep",["Katharine Hepburn","Bette Davis","Cate Blanchett"],"She has 21."],
[3,"Which musical won Best Picture for 2002?","Chicago",["Moulin Rouge!","Les Misérables","Dreamgirls"],"It was the first musical to win in 34 years."],
[2,"Who won Best Actor for Gladiator (2000)?","Russell Crowe",["Tom Hanks","Denzel Washington","Joaquin Phoenix"],"Joaquin Phoenix played the villain Commodus."]
]);
more("mv-drama", [
[2,"In Forrest Gump, what’s the name of Forrest’s shrimp company?","Bubba Gump Shrimp Co.",["Gump & Dan Shrimp","Jenny’s Catch","Lt. Dan’s Seafood"],"It later became a real restaurant chain."],
[2,"In The Pursuit of Happyness, what does Chris Gardner sell door to door?","Bone density scanners",["Copy machines","Insurance","Vacuum cleaners"],"It’s based on a true story."],
[1,"Who plays Raymond in Rain Man?","Dustin Hoffman",["Tom Cruise","Robin Williams","Al Pacino"],"He won Best Actor for it."],
[1,"Who plays astronaut Jim Lovell in Apollo 13?","Tom Hanks",["Kevin Bacon","Bill Paxton","Ed Harris"],"The real Jim Lovell has a cameo."],
[2,"In Philadelphia (1993), who plays the lawyer who takes Tom Hanks’s case?","Denzel Washington",["Morgan Freeman","Samuel L. Jackson","Wesley Snipes"],"Tom Hanks won his first Oscar for it."]
]);
more("mv-quotes", [
[1,"“I’m the king of the world!”","Titanic",["The Lion King","Pearl Harbor","Gladiator"],"James Cameron said it again at the Oscars."],
[3,"“Bond. James Bond.” (the very first time)","Dr. No",["Goldfinger","From Russia with Love","Casino Royale"],"Sean Connery said it first in 1962."],
[2,"“Say hello to my little friend!”","Scarface",["The Godfather","Goodfellas","Heat"],"Al Pacino plays Tony Montana."],
[2,"“You talkin’ to me?”","Taxi Driver",["Raging Bull","Goodfellas","Mean Streets"],"Robert De Niro made the line up on the spot."],
[2,"“There’s no crying in baseball!”","A League of Their Own",["The Sandlot","Field of Dreams","Major League"],"Tom Hanks yells it at one of his players."]
]);
more("mv-emoji", [
[1,"🏴‍☠️💀🚢⚔️","Pirates of the Caribbean",["Hook","Treasure Planet","The Goonies"],"It was based on a theme park ride."],
[1,"🧙‍♂️⚡👓🦉","Harry Potter",["The Lord of the Rings","Percy Jackson","Fantastic Beasts"],"Hedwig delivers the mail."],
[1,"🐼🥋🥟","Kung Fu Panda",["The Karate Kid","Mulan","Turning Red"],"Jack Black voices Po."],
[2,"🦍🏙️✈️👱‍♀️","King Kong",["Godzilla","Rampage","Mighty Joe Young"],"Kong climbs the Empire State Building."],
[2,"🚀🌌👨‍👧⏳🌽","Interstellar",["Gravity","The Martian","Contact"],"A father leaves his daughter to save humanity."]
]);
more("mv-years", [
[2,"Raiders of the Lost Ark","1981","Harrison Ford had already played Han Solo."],
[2,"The Dark Knight","2008","It was the first superhero movie to pass $1 billion."],
[2,"Finding Nemo","2003","It won the Oscar for Best Animated Feature."],
[2,"Gladiator","2000","It won Best Picture."],
[2,"Black Panther","2018","It was nominated for Best Picture."],
[2,"Rocky","1976","It won Best Picture."]
]);
more("mv-franchise", [
[1,"In Harry Potter, what position does Harry play in Quidditch?","Seeker",["Keeper","Beater","Chaser"],"The youngest Seeker in a century."],
[1,"Who plays Katniss Everdeen in The Hunger Games?","Jennifer Lawrence",["Emma Stone","Shailene Woodley","Kristen Stewart"],"She won an Oscar during the series, for Silver Linings Playbook."],
[2,"In The Lord of the Rings, what was Gollum’s name before the Ring changed him?","Sméagol",["Déagol","Gríma","Bilbo"],"Andy Serkis plays him."],
[1,"In the Transformers movies, who leads the Autobots?","Optimus Prime",["Megatron","Bumblebee","Starscream"],"Peter Cullen has voiced him since 1984."],
[1,"Who plays Will Turner in Pirates of the Caribbean?","Orlando Bloom",["Johnny Depp","Geoffrey Rush","Hugh Jackman"],"He was Legolas in The Lord of the Rings, too."]
]);
more("mv-horror", [
[2,"In The Conjuring, which real-life couple investigates the haunting?","Ed and Lorraine Warren",["The Perrons","Mulder and Scully","Sam and Dean Winchester"],"Patrick Wilson and Vera Farmiga play them."],
[1,"In Psycho, where does the famous murder happen?","In the shower",["In the bathtub","In the parking lot","On the staircase"],"The scene took a week to film."],
[1,"In Child’s Play, what’s the killer doll’s name?","Chucky",["Annabelle","Billy","Slappy"],"His full name is Charles Lee Ray."],
[2,"In The Blair Witch Project, the students are making what?","A documentary",["A horror movie","A podcast","A school play"],"It was made for about $60,000."],
[1,"In Beetlejuice, how many times do you say his name to call him?","Three",["Two","Five","Seven"],"Michael Keaton plays him."]
]);
more("mv-finale", [
[3,"What was the first full-length cel-animated feature film?","Snow White and the Seven Dwarfs",["Pinocchio","Fantasia","Steamboat Willie"],"It came out in 1937."],
[3,"Which movie introduced the THX sound system in theaters?","Return of the Jedi",["Star Wars","Tron","E.T. the Extra-Terrestrial"],"THX is named after George Lucas’s first film, THX 1138."],
[3,"Which was the first Pixar movie to win Best Animated Feature?","Finding Nemo",["Monsters, Inc.","The Incredibles","Toy Story 2"],"Monsters, Inc. lost to Shrek."],
[2,"Which 1975 movie is called the first summer blockbuster?","Jaws",["Star Wars","Rocky","The Godfather Part II"],"Star Wars came two summers later."],
[3,"What does MGM stand for?","Metro-Goldwyn-Mayer",["Motion Graphics Media","Movie Guild of Manhattan","Majestic Golden Movies"],"Its lion is named Leo."]
]);
more("mv-speed", [
[1,"Batman lives in…","Gotham City",["Metropolis","Central City","Star City"],"Superman lives in Metropolis."],
[1,"Buzz Lightyear: “To infinity and…”","Beyond!",["Back!","Above!","Forever!"],"He can’t actually fly."],
[1,"Ariel is a…","Mermaid",["Fairy","Princess of Oz","Witch"],"She wants to be part of your world."],
[1,"Spider-Man shoots…","Webs",["Lasers","Ice","Arrows"],"With web-shooters, in most versions."],
[1,"Gandalf is a…","Wizard",["Elf","Dwarf","King"],"Gandalf the Grey, then the White."]
]);
more("mv-lightsout", [
[1,"In Shrek, where does Shrek live?","A swamp",["A cave","A castle","A tree house"],"“What are you doing in my swamp?!”"],
[1,"In The Lion King, what’s the name of Timon’s best pal?","Pumbaa",["Zazu","Rafiki","Ed"],"Together they teach Simba “Hakuna Matata.”"],
[2,"In Jurassic Park, what does Dennis Nedry steal?","Dinosaur embryos",["Raptor eggs","The park’s money","A computer"],"He hides them in a shaving cream can."],
[1,"In Up, what’s the name of the giant colorful bird?","Kevin",["Polly","Russell","Rio"],"Kevin turns out to be a girl with babies."],
[2,"In Toy Story 3, where do the toys get donated?","Sunnyside Daycare",["Pizza Planet","Al’s Toy Barn","Bonnie’s school"],"Lotso runs the place."]
]);
more("mv-heist", [
[1,"Who plays Rusty Ryan in Ocean’s Eleven (2001)?","Brad Pitt",["Matt Damon","George Clooney","Andy Garcia"],"He’s always eating in the movie."],
[3,"In Logan Lucky (2017), which racetrack does the crew rob?","Charlotte Motor Speedway",["Daytona","Talladega","Indianapolis"],"They hit it during the Coca-Cola 600."],
[2,"In Inception, whose mind is the team trying to plant an idea in?","Robert Fischer",["Saito","Mal","Arthur"],"Cillian Murphy plays him."],
[2,"In Point Break (1991), the surfer bank robbers wear masks of whom?","Former U.S. presidents",["The Beatles","Clowns","Superheroes"],"They call themselves the Ex-Presidents."],
[2,"Who stars in the original The Italian Job (1969)?","Michael Caine",["Sean Connery","Roger Moore","Peter Sellers"],"“You were only supposed to blow the bloody doors off!”"]
]);
more("mv-sequel", [
[1,"In Shrek 2, who voices Puss in Boots?","Antonio Banderas",["Eddie Murphy","Mike Myers","Javier Bardem"],"He got his own movies later."],
[1,"In Toy Story 3, what’s the name of the strawberry-scented villain bear?","Lotso",["Stinky Pete","Chunk","Big Baby"],"His full name is Lots-o’-Huggin’ Bear."],
[1,"Who plays Michael Corleone in The Godfather Part II?","Al Pacino",["Robert De Niro","James Caan","Robert Duvall"],"De Niro plays young Vito."],
[2,"In Finding Dory, where does Dory find her family?","The Marine Life Institute in California",["Sydney Harbour","The Great Barrier Reef","Hawaii"],"Sigourney Weaver voices the aquarium announcer."],
[2,"In Jurassic World (2015), what’s the name of the made-up hybrid dinosaur?","Indominus rex",["Indoraptor","Spinosaurus","Mosasaurus"],"The Indoraptor came in the next movie."]
]);
more("mv-speedway", [
[1,"In Cars, who voices Lightning McQueen?","Owen Wilson",["Paul Newman","Larry the Cable Guy","Ben Stiller"],"Paul Newman voices Doc Hudson."],
[2,"In Cars, which oil company does Lightning McQueen dream of being sponsored by?","Dinoco",["Rust-eze","Gask-its","Leak Less"],"Its champion is the King, voiced by Richard Petty."],
[2,"In Smokey and the Bandit, what car does the Bandit drive?","A black Pontiac Trans Am",["A Camaro","A Mustang","A Corvette"],"Burt Reynolds plays the Bandit."],
[1,"In The Fast and the Furious: Tokyo Drift, what driving style is the movie about?","Drifting",["Drag racing","Rally","Demolition derby"],"Sliding sideways through turns on purpose."],
[1,"In Grease, what’s the name of the hot rod the T-Birds fix up?","Greased Lightnin’",["Thunder Road","Hot Rod Lincoln","Black Beauty"],"Danny wins the race in it."]
]);
more("mv-snackbar", [
[2,"In The Matrix, what is the Oracle baking when Neo meets her?","Cookies",["Bread","A pie","Cupcakes"],"“I’d ask you to sit down, but you’re not going to anyway.”"],
[1,"In Cloudy with a Chance of Meatballs, what falls from the sky?","Food",["Candy only","Toys","Money"],"Flint’s invention turns water into food."],
[1,"In Willy Wonka, what’s hidden inside five chocolate bar wrappers?","Golden tickets",["Silver coins","Gold stars","Free candy coupons"],"Charlie finds the last one."],
[2,"In Julie & Julia, whose recipes does Julie cook her way through?","Julia Child’s",["Martha Stewart’s","Betty Crocker’s","Ina Garten’s"],"Meryl Streep plays Julia Child."],
[1,"What gives Popeye his super strength?","Spinach",["Broccoli","Carrots","Olive oil"],"Robin Williams played him in 1980."]
]);
})();
