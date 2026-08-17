import type { Character } from "@mdebator/shared";

const wikipediaImageUrls: Record<string, string> = {
  "goku": "https://upload.wikimedia.org/wikipedia/en/4/4c/GokumangaToriyama.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "superman": "https://upload.wikimedia.org/wikipedia/en/3/35/Supermanflying.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "batman": "https://upload.wikimedia.org/wikipedia/en/c/c7/Batman_Infobox.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "naruto": "https://upload.wikimedia.org/wikipedia/en/9/9a/NarutoUzumaki.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "gandhi": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Mahatma-Gandhi%2C_studio%2C_1931.jpg/330px-Mahatma-Gandhi%2C_studio%2C_1931.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
  "einstein": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Albert_Einstein_Head_cleaned.jpg/330px-Albert_Einstein_Head_cleaned.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
  "darth-vader": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Darth_Vader_at_Galaxy%E2%80%99s_Edge_%28cropped%29.jpg/330px-Darth_Vader_at_Galaxy%E2%80%99s_Edge_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
  "spider-man": "https://upload.wikimedia.org/wikipedia/en/2/21/Web_of_Spider-Man_Vol_1_129-1.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "thanos": "https://upload.wikimedia.org/wikipedia/en/b/b7/Thanos_%28Infobox_image%29.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "john-wick": "https://upload.wikimedia.org/wikipedia/en/9/9f/John_Wick_Keanu.jpeg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "saitama": "https://upload.wikimedia.org/wikipedia/en/9/98/SaitamaWikipediapage.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "michael-jordan": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/Steve_Lipfosky_--_Michael_Jordan_%281997%29.jpg/330px-Steve_Lipfosky_--_Michael_Jordan_%281997%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
  "sherlock": "https://upload.wikimedia.org/wikipedia/commons/c/cd/Sherlock_Holmes_Portrait_Paget.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "wonder-woman": "https://upload.wikimedia.org/wikipedia/en/6/6b/Wonder_Woman_750.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "hulk": "https://upload.wikimedia.org/wikipedia/en/a/aa/Hulk_%28circa_2019%29.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "light-yagami": "https://upload.wikimedia.org/wikipedia/en/0/0c/Light_from_Death_Note.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "iron-man": "https://upload.wikimedia.org/wikipedia/en/4/47/Iron_Man_%28circa_2018%29.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "kratos": "https://upload.wikimedia.org/wikipedia/en/2/2f/Kratos_PS4.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "muhammad-ali": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/Muhammad_Ali_NYWTS.jpg/500px-Muhammad_Ali_NYWTS.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
  "julius-caesar": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/62/Retrato_de_Julio_C%C3%A9sar_%2826724093101%29_%28cropped%29.jpg/500px-Retrato_de_Julio_C%C3%A9sar_%2826724093101%29_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
  "leia": "https://upload.wikimedia.org/wikipedia/en/1/1b/Princess_Leia%27s_characteristic_hairstyle.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "pikachu": "https://upload.wikimedia.org/wikipedia/en/a/a6/Pok%C3%A9mon_Pikachu_art.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "cleopatra": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Kleopatra-VII.-Altes-Museum-Berlin1.jpg/500px-Kleopatra-VII.-Altes-Museum-Berlin1.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
  "serena-williams": "https://upload.wikimedia.org/wikipedia/commons/2/2f/Guests_at_the_2026_Met_Gala_209_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "link": "https://upload.wikimedia.org/wikipedia/en/9/9d/Link_%28Hyrule_Historia%29.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "hermione": "https://upload.wikimedia.org/wikipedia/en/d/d3/Hermione_Granger_poster.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "black-panther": "https://upload.wikimedia.org/wikipedia/en/f/f7/Black_Panther_%28T%27Challa%29.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "joan-of-arc": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Joan_of_Arc_miniature_graded.jpg/330px-Joan_of_Arc_miniature_graded.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
  "lara-croft": "https://upload.wikimedia.org/wikipedia/en/a/a8/LaraCroftInfobox.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "mario": "https://upload.wikimedia.org/wikipedia/en/5/5c/Mario_by_Shigehisa_Nakaue.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled"
};

const baseSeedCharacters: Character[] = [
  { id: "goku", name: "Goku", source: "Dragon Ball", universe: "Dragon Ball", category: "Anime", description: "A Saiyan martial artist with relentless drive and world-shaking power." },
  { id: "superman", name: "Superman", source: "DC Comics", universe: "DC", category: "Comic Book", description: "Kryptonian hero known for strength, speed, flight, and moral certainty." },
  { id: "batman", name: "Batman", source: "DC Comics", universe: "Gotham", category: "Comic Book", description: "A strategist, detective, and martial artist with deep resources." },
  { id: "naruto", name: "Naruto Uzumaki", source: "Naruto", universe: "Naruto", category: "Anime", description: "A ninja powered by stubborn optimism, shadow clones, and Kurama's chakra." },
  { id: "gandhi", name: "Mahatma Gandhi", source: "History", universe: "20th century India", category: "Historical", description: "A political and spiritual leader associated with nonviolent resistance." },
  { id: "einstein", name: "Albert Einstein", source: "History", universe: "Modern physics", category: "Scientist", description: "A theoretical physicist whose ideas reshaped space, time, and gravity." },
  { id: "darth-vader", name: "Darth Vader", source: "Star Wars", universe: "Star Wars", category: "Movie", description: "A Sith Lord with Force mastery, intimidation, and battlefield experience." },
  { id: "spider-man", name: "Spider-Man", source: "Marvel Comics", universe: "Marvel", category: "Comic Book", description: "A clever hero with agility, web-slinging, danger sense, and heart." },
  { id: "thanos", name: "Thanos", source: "Marvel Comics", universe: "Marvel", category: "Comic Book", description: "A cosmic warlord with monstrous strength and a ruthless strategic mind." },
  { id: "john-wick", name: "John Wick", source: "John Wick", universe: "The Continental", category: "Movie", description: "A legendary assassin defined by precision, endurance, and focus." },
  { id: "saitama", name: "Saitama", source: "One-Punch Man", universe: "One-Punch Man", category: "Anime", description: "A bored hero whose physical power breaks most comparisons." },
  { id: "michael-jordan", name: "Michael Jordan", source: "NBA", universe: "Basketball", category: "Athlete", description: "An elite competitor with iconic clutch performance and killer instinct." },
  { id: "sherlock", name: "Sherlock Holmes", source: "Arthur Conan Doyle", universe: "221B Baker Street", category: "Literary", description: "A master detective who wins with observation, deduction, and composure." },
  { id: "wonder-woman", name: "Wonder Woman", source: "DC Comics", universe: "Themyscira", category: "Comic Book", description: "An Amazon warrior with divine gifts, combat skill, and conviction." },
  { id: "hulk", name: "Hulk", source: "Marvel Comics", universe: "Marvel", category: "Comic Book", description: "A gamma-powered force whose strength rises with anger." },
  { id: "light-yagami", name: "Light Yagami", source: "Death Note", universe: "Death Note", category: "Anime", description: "A brilliant manipulator armed with a supernatural notebook." },
  { id: "iron-man", name: "Iron Man", source: "Marvel Comics", universe: "Marvel", category: "Comic Book", description: "An inventive billionaire in adaptable powered armor." },
  { id: "kratos", name: "Kratos", source: "God of War", universe: "God of War", category: "Video Game", description: "A god-slayer with brutal combat skill and mythic weapons." },
  { id: "muhammad-ali", name: "Muhammad Ali", source: "Boxing", universe: "Sports history", category: "Athlete", description: "A heavyweight champion with unmatched confidence, speed, and rhetoric." },
  { id: "julius-caesar", name: "Julius Caesar", source: "History", universe: "Ancient Rome", category: "Historical", description: "A military and political commander skilled in conquest and persuasion." },
  { id: "leia", name: "Princess Leia", source: "Star Wars", universe: "Star Wars", category: "Movie", description: "A rebel leader with courage, diplomacy, and battlefield resolve." },
  { id: "pikachu", name: "Pikachu", source: "Pokemon", universe: "Pokemon", category: "Video Game", description: "An electric companion with speed, agility, and loyal teamwork." },
  { id: "cleopatra", name: "Cleopatra", source: "History", universe: "Ancient Egypt", category: "Historical", description: "A ruler known for political intelligence, charisma, and alliance building." },
  { id: "serena-williams", name: "Serena Williams", source: "Tennis", universe: "Sports history", category: "Athlete", description: "A dominant champion with power, precision, and mental toughness." },
  { id: "link", name: "Link", source: "The Legend of Zelda", universe: "Hyrule", category: "Video Game", description: "A courageous adventurer with tools, swordplay, and puzzle-solving instincts." },
  { id: "hermione", name: "Hermione Granger", source: "Harry Potter", universe: "Wizarding World", category: "Literary", description: "A disciplined witch whose preparation and intelligence change outcomes." },
  { id: "black-panther", name: "Black Panther", source: "Marvel Comics", universe: "Wakanda", category: "Comic Book", description: "A king, scientist, and fighter enhanced by training and technology." },
  { id: "joan-of-arc", name: "Joan of Arc", source: "History", universe: "Medieval France", category: "Historical", description: "A young commander remembered for conviction and battlefield leadership." },
  { id: "lara-croft", name: "Lara Croft", source: "Tomb Raider", universe: "Tomb Raider", category: "Video Game", description: "An explorer with survival skill, athleticism, and archaeological expertise." },
  { id: "mario", name: "Mario", source: "Super Mario", universe: "Mushroom Kingdom", category: "Video Game", description: "A nimble hero with improbable durability and a long record of rescues." }
];

export const seedCharacters: Character[] = baseSeedCharacters.map((character) => {
  const imageUrl = wikipediaImageUrls[character.id];
  return imageUrl ? { ...character, imageUrl } : character;
});
