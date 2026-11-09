import type { CategoryId, CategorySelection } from './categories'

// [question, correct answer, [five wrong answers]]
type Raw = [string, string, [string, string, string, string, string]]

const BANK: Record<CategoryId, Raw[]> = {
  'science': [
    ['What is the chemical formula for water?', 'H2O', ['CO2', 'HO2', 'O2H', 'HO3', 'H2O2']],
    ['Which gas do plants absorb for photosynthesis?', 'Carbon dioxide', ['Oxygen', 'Nitrogen', 'Hydrogen', 'Methane', 'Carbon Monoxide']],
    ['Which planet is closest to the Sun?', 'Mercury', ['Venus', 'Earth', 'Mars', 'Saturn', 'Ceres']],
    ['Which part of the cell is known as its powerhouse?', 'Mitochondria', ['Nucleus', 'Ribosome', 'Golgi apparatus', 'Cytoplasm', 'Cell Membrane']],
    ['What is the lightest chemical element?', 'Hydrogen', ['Helium', 'Lithium', 'Oxygen', 'Deuterium', 'Argon']],
    ['About how fast does light travel?', '300,000 km per second', ['30,000 km per second', '3,000,000 km per second', '150,000 km per second', '15,000,000 km per second', '750,000 km per second']],
    ['Which force keeps the planets in orbit around the Sun?', 'Gravity', ['Magnetism', 'Friction', 'Static electricity', 'Upthrust', 'Centrifugal']],
    ['How many bones does an adult human body have?', '206', ['186', '220', '254', '193', '275']],
    ['Which blood cells carry oxygen around the body?', 'Red blood cells', ['White blood cells', 'Platelets', 'Neurons', 'O-Cells', 'Plasma']],
    ['At sea level, at what temperature does water boil?', '100 °C', ['90 °C', '110 °C', '212 °C', '105 °C', '142 °C']],
    ['What is the scientific study of earthquakes called?', 'Seismology', ['Meteorology', 'Ecology', 'Astronomy', 'Ecography', 'Fissiology']],
    ['Which planet is best known for its bright rings?', 'Saturn', ['Mars', 'Mercury', 'Venus', 'Makemake', 'Neptune']],
    ['What is the chemical symbol for gold?', 'Au', ['Ag', 'Gd', 'Go', 'W', 'A']],
    ['What kind of animal is a dolphin?', 'Mammal', ['Fish', 'Reptile', 'Amphibian', 'Dinosaur', 'Marsupial']],
    ['Which organ produces insulin?', 'Pancreas', ['Liver', 'Kidney', 'Stomach', 'Appendix', 'Duodenum']],
    ['What is the most abundant gas in Earth\'s atmosphere?', 'Nitrogen', ['Oxygen', 'Carbon dioxide', 'Argon', 'Water Vapour', 'Hydrogen']],
    ['How many elements are on the periodic table?', '118', ['100', '132', '97', '64', '213']],
    ['What is the nearest star to the Sun?', 'Proxima Centauri', ['Alpha Centauri', 'TON 618', 'Betelgeuse', 'Sirius', 'Sol']],
    ['What element are diamonds made of?', 'Carbon', ['Krypton', 'Calcium', 'Iridium', 'Gallium', 'Darmstadtium']],
    ['How many chromosomes does a potato have?', '48', ['32', '94', '12', '56', '77']],

    //20
    //['What is the question?', 'Correct Answer', ['Wrong Answer 1', 'Wrong Answer 2', 'Wrong Answer 3', 'Wrong Answer 4', 'Wrong Answer 5']],
  ],
  'history': [
    ['Who was the first President of the United States?', 'George Washington', ['Thomas Jefferson', 'Abraham Lincoln', 'John Adams', 'Douglas Hyde', 'Aaron Burr']],
    ['Which ancient civilization built the pyramids at Giza?', 'Ancient Egyptians', ['Romans', 'Greeks', 'Persians', 'Ottomans', 'Meroitic']],
    ['In which year did World War II end?', '1945', ['1939', '1918', '1950', '1952', '1887']],
    ['Which Renaissance artist painted the Mona Lisa?', 'Leonardo da Vinci', ['Michelangelo', 'Raphael', 'Botticelli', 'Pablo Picasso', 'Salaì']],
    ['In which year did the Berlin Wall fall?', '1989', ['1979', '1985', '1991', '1945', '2000']],
    ['Who was the first person to walk on the Moon?', 'Neil Armstrong', ['Buzz Aldrin', 'Yuri Gagarin', 'John Glenn', 'Michael Collins', 'Gene Kranz']],
    ['In which year did the Titanic sink?', '1912', ['1905', '1915', '1921', '1901', '1919']],
    ['Which ship carried the Pilgrims to America in 1620?', 'The Mayflower', ['The Santa Maria', 'The Endeavour', 'The Beagle', 'The Black Pearl', 'The Resoluution']],
    ['Who was Britain\'s Prime Minister for most of World War II?', 'Winston Churchill', ['Neville Chamberlain', 'Clement Attlee', 'Margaret Thatcher', 'King George VI', 'Franklin D. Roosevelt']],
    ['Which ancient wonder stood in the Egyptian city of Alexandria?', 'Pharos', ['The Hanging Gardens', 'The Colossus', 'The Temple of Artemis', 'Statue of Zeus', 'The Sphinx']],
    ['In which year did the French Revolution begin?', '1789', ['1776', '1804', '1815', '1829', '1743']],
    ['Who was the first emperor of a unified China?', 'Qin Shi Huang', ['Kublai Khan', 'Sun Yat-sen', 'Confucius', 'Hong Xiuquan', 'Xi Jinping']],
    ['Which empire did Hernán Cortés conquer?', 'The Aztec Empire', ['The Inca Empire', 'The Maya Empire', 'The Ottoman Empire', 'The Roman Empire', 'The Majapahit Empire']],
    ['In which year was the Magna Carta sealed?', '1215', ['1066', '1348', '1492', '1111', '1402']],
    ['Who led India\'s independence movement with nonviolent protest?', 'Mahatma Gandhi', ['Nelson Mandela', 'Martin Luther King Jr.', 'Ho Chi Minh', 'King George VI', 'Muhammad Ali Jinnah']],
    ['Which superpower dissolved in 1991, ending the Cold War?', 'The Soviet Union', ['Austria-Hungary', 'The Ottoman Empire', 'Prussia', 'Holy Roman Empire', 'United States of America']],
    ['In which year did Columbus first sail across the Atlantic?', '1492', ['1453', '1519', '1607', '1512', '1620']],
    ['Giza\'s Great Pyramid was a tomb for which pharaoh?', 'Khufu', ['Tutankhamun', 'Khafre', 'Menkaure', 'Cleopatra', 'Djoser']],
    ['How long ago did all non-avian dinosaurs go extinct?', '65 million years', ['132 million years', '13 million years', '1.4 billion years', '270 thousand years', '554 million years']],
    ['What was the name of Alexander the Great\'s horse?', 'Bucephalus', ['Epona', 'Hippocampus', 'Silbannacus', 'Marengo', 'Aurelius']],

    //20
    //['What is the question?', 'Correct Answer', ['Wrong Answer 1', 'Wrong Answer 2', 'Wrong Answer 3', 'Wrong Answer 4', 'Wrong Answer 5']],
  ],
  'geography': [
    ['What is the capital of Australia?', 'Canberra', ['Sydney', 'Melbourne', 'Perth', 'Darwin', 'Batmania']],
    ['Which river flows through Cairo?', 'The Nile', ['The Congo', 'The Niger', 'The Tigris', 'The Danube', 'Tanganyika']],
    ['Which is the largest country in the world by area?', 'Russia', ['Canada', 'China', 'United States', 'Australia', 'Brazil']],
    ['In which mountain range is Mount Everest?', 'The Himalayas', ['The Andes', 'The Alps', 'The Rockies', 'The Karakoram', 'The Eastern Rift']],
    ['Which is the largest hot desert in the world?', 'The Sahara', ['The Gobi', 'The Kalahari', 'The Arabian Desert', 'Antarctica', 'Western Siberian Plain']],
    ['What is the capital of Japan?', 'Tokyo', ['Kyoto', 'Osaka', 'Seoul', 'Beijing', 'Okinawa']],
    ['In which country is Machu Picchu?', 'Peru', ['Chile', 'Bolivia', 'Mexico', 'Indonesia', 'USA']],
    ['What is the smallest country in the world?', 'Vatican City', ['Monaco', 'San Marino', 'Liechtenstein', 'Singapore', 'Hong Kong']],
    ['Which ocean lies between Africa and Australia?', 'Indian Ocean', ['Atlantic Ocean', 'Pacific Ocean', 'Arctic Ocean', 'Yellow Sea', 'Mozambique Channel']],
    ['What is the capital of Canada?', 'Ottawa', ['Toronto', 'Vancouver', 'Montreal', 'Seattle', 'Ontario']],
    ['Which country is shaped like a boot?', 'Italy', ['Greece', 'Portugal', 'Chile', 'Argentina', 'Norway']],
    ['Which strait separates Spain from Morocco?', 'Strait of Gibraltar', ['Bering Strait', 'Strait of Malacca', 'Strait of Hormuz', 'Strait of Magellan', 'Bab al-Mandab Strait']],
    ['What is the capital of Brazil?', 'Brasília', ['Rio de Janeiro', 'São Paulo', 'Buenos Aires', 'Campo Grande', 'Canberra']],
    ['Which is the largest US state by area?', 'Alaska', ['Texas', 'California', 'Montana', 'Rhode Island', 'Delaware']],
    ['In which country is the city of Marrakech?', 'Morocco', ['Tunisia', 'Egypt', 'Algeria', 'Spain', 'Saudi Arabia']],
    ['Which is the world\'s highest waterfall?', 'Angel Falls', ['Niagara Falls', 'Victoria Falls', 'Iguazú Falls', 'Devil\'s Chimney', 'Olo\'upena Falls']],
    ['What mythical creature is featured on the flag of Bhutan', 'Thunder Dragon', ['Silver Lion', 'Golden Eagle', 'Yeti', 'Water Monitor', 'Mountain Crab']],
    ['What is the only country with a non-rectangular flag?', 'Nepal', ['Switzerland', 'Eritrea', 'Bangladesh', 'Bosnia and Herzegovina', 'Barbados']],
    ['How far below sea level is the Challenger Deep', '11 kilometers', ['8 kilometers', '15 kilometers', '5 kilometers', '22 kilometers', '18 kilometers']],
    ['The countries of Haiti and the Dominican Republic share what island?', 'Hispaniola', ['New Guinea', 'Tasmania', 'Tartupaluk', 'Cuba', 'Dominica']],

    //20
    //['What is the question?', 'Correct Answer', ['Wrong Answer 1', 'Wrong Answer 2', 'Wrong Answer 3', 'Wrong Answer 4', 'Wrong Answer 5']],
  ],
  'movies-tv': [
    ['Which animated film features a lion cub named Simba?', 'The Lion King', ['Bambi', 'Tarzan', 'Madagascar', 'Ferdinand', 'The Jungle Book']],
    ['Who directed the 1993 film Jurassic Park?', 'Steven Spielberg', ['James Cameron', 'George Lucas', 'Ridley Scott', 'Quentin Tarantino', 'Ian Malcolm']],
    ['Which film features the line “I\'ll be back”?', 'The Terminator', ['Predator', 'RoboCop', 'Die Hard', 'Jingle All the Way', 'Aliens']],
    ['What is the name of the cowboy doll in Toy Story?', 'Woody', ['Buzz', 'Rex', 'Slinky', 'Sid', 'Andy']],
    ['In which TV show does Walter White become a drug manufacturer?', 'Breaking Bad', ['The Wire', 'Ozark', 'Dexter', 'Malcolm in the Middle', 'How to Sell Drugs Online (Fast)']],
    ['Who played Jack Dawson in Titanic?', 'Leonardo DiCaprio', ['Brad Pitt', 'Matt Damon', 'Johnny Depp', 'Ryan Gosling', 'Zac Efron']],
    ['Which sitcom is set around a coffee shop called Central Perk?', 'Friends', ['Seinfeld', 'Cheers', 'How I Met Your Mother', 'Broke Girls', 'Young Sheldon']],
    ['What was Pixar\'s first feature-length film?', 'Toy Story', ['A Bug\'s Life', 'Finding Nemo', 'Monsters, Inc.', 'Antz', 'A Goofy Movie']],
    ['In which film do the blue Na\'vi live on the moon Pandora?', 'Avatar', ['Dune', 'Tron', 'Star Trek', 'Ender\'s Game', 'Borderlands']],
    ['Who carries the One Ring to Mount Doom in The Lord of the Rings?', 'Frodo', ['Gandalf', 'Aragorn', 'Legolas', 'Sauron', 'Bilbo']],
    ['Which TV series is set in the continent of Westeros?', 'Game of Thrones', ['The Witcher', 'Vikings', 'Outlander', 'Rings of Power', 'South Park']],
    ['What is the name of Dorothy\'s dog in The Wizard of Oz?', 'Toto', ['Fido', 'Benji', 'Lassie', 'Milou', 'Buddy']],
    ['Which superhero\'s secret identity is Bruce Wayne?', 'Batman', ['Superman', 'Iron Man', 'Daredevil', 'The Hulk', 'Cyborg']],
    ['In Disney\'s Frozen, what is Elsa\'s sister called?', 'Anna', ['Moana', 'Rapunzel', 'Ariel', 'Olaf', 'Merida']],
    ['Who directed the 2010 film Inception?', 'Christopher Nolan', ['Denis Villeneuve', 'Quentin Tarantino', 'Martin Scorsese', 'James Cameron', 'Steven Spielberg']],
    ['Which TV series features a place called the Upside Down?', 'Stranger Things', ['Dark', 'Black Mirror', 'Westworld', 'Ghosts', 'Rick and Morty']],
    ['How many Oscars has Tom Hanks won?', 'Two', ['One', 'None', 'Three', 'Five', 'Six']],
    ['Who plays Captain America in the movie Captain America: Brave New World?', 'Anthony Mackie', ['Chris Evans', 'Sebastian Stan', 'Robert Downey Jr.', 'Don Cheadle', 'Edward Norton']],
    ['Whao plays Jake Sully in James Cameron\'s Avatar?', 'Sam Worthington', ['Alan Ritchson', 'Ben Affleck', 'John Cena', 'Channing Tatum', 'Glen Powell']],
    ['House, M.D. ran for how many seasons?', '8', ['7', '9', '10', '11', '5']],

    //20
    //['What is the question?', 'Correct Answer', ['Wrong Answer 1', 'Wrong Answer 2', 'Wrong Answer 3', 'Wrong Answer 4', 'Wrong Answer 5']],
  ],
  'sports': [
    ['How many players does a soccer team have on the pitch?', '11', ['9', '10', '12', '7', '15']],
    ['Which country hosted the 2016 Summer Olympics?', 'Brazil', ['China', 'United Kingdom', 'Japan', 'France', 'Australia']],
    ['In tennis, what is a score of zero called?', 'Love', ['Nil', 'Blank', 'Zip', 'Spare', 'Blue']],
    ['How many rings are on the Olympic flag?', 'Five', ['Four', 'Six', 'Seven', 'Two', 'Eleven']],
    ['Which sport is played with a shuttlecock?', 'Badminton', ['Squash', 'Tennis', 'Table tennis', 'Lacrosse', 'Polo']],
    ['Which country won the 2018 FIFA World Cup?', 'France', ['Croatia', 'Brazil', 'Germany', 'Italy', 'Czechia']],
    ['How many players per team are on the court in basketball?', 'Five', ['Four', 'Six', 'Seven', 'Eight', 'Ten']],
    ['In which sport is Tiger Woods a famous champion?', 'Golf', ['Tennis', 'Boxing', 'Baseball', 'Luge', 'Cricket']],
    ['In which sport do players score a “touchdown”?', 'American football', ['Baseball', 'Basketball', 'Ice hockey', 'Rugby', 'Diving']],
    ['How long is a full marathon?', '42.195 km', ['21.1 km', '40 km', '50 km', '30.4 km', '26.55 km']],
    ['Which country has won the most men\'s FIFA World Cups?', 'Brazil', ['Germany', 'Italy', 'Argentina', 'England', 'USA']],
    ['Which gymnastics apparatus has two handles on a padded body?', 'Pommel horse', ['Balance beam', 'Rings', 'Parallel bars', 'Springboard', 'Uneven Bars']],
    ['On what surface is the Wimbledon tennis tournament played?', 'Grass', ['Clay', 'Hard court', 'Carpet', 'Sponge', 'Astroturf']],
    ['How many points is a basket worth inside the three-point line?', 'Two', ['One', 'Three', 'Four', 'Zero', 'One and a Half']],
    ['Which sprinter is nicknamed “Lightning Bolt”?', 'Usain Bolt', ['Michael Phelps', 'Carl Lewis', 'Mo Farah', 'Noah Lyles', 'Oblique Seville']],
    ['How many holes are played in a full round of golf?', '18', ['9', '12', '21', '7', '15']],
    ['Which country is the birthplace of sumo wrestling?', 'Japan', ['China', 'South Korea', 'Mongolia', 'Indonesia', 'Laos']],
    ['What is the fastest field sport in the world?', 'Hurling', ['Baseball', 'Lacrosse', 'Field Hockey', 'Polo', 'Cricket']],
    ['The tabletop soccer game Subbuteo was created in what year?', '1946', ['1919', '1899', '1973', '2002', '2010']],
    ['What is the highest possible score in 10 pin bowling?', '300', ['330', '450', '100', '180', '400']],

    //20
    //['What is the question?', 'Correct Answer', ['Wrong Answer 1', 'Wrong Answer 2', 'Wrong Answer 3', 'Wrong Answer 4', 'Wrong Answer 5']],
  ],
}

export type Question = {
  prompt: string
  options: string[]
  answer: number
}

export const QUESTIONS_PER_QUIZ = 10

export function questionCount(id: CategoryId) {
  return BANK[id].length
}

export type Rng = () => number

export function shuffle<T>(items: T[], rng: Rng = Math.random): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function toQuestion([prompt, correct, wrong]: Raw, rng: Rng = Math.random): Question {
  const options = shuffle([correct, ...wrong], rng)
  return { prompt, options, answer: options.indexOf(correct) }
}

/** Draws a fresh set of questions, each with shuffled options. */
export function buildQuiz(id: CategorySelection): Question[] {
  const pool = id === 'all' ? Object.values(BANK).flat() : BANK[id]
  return shuffle(pool)
    .slice(0, QUESTIONS_PER_QUIZ)
    .map((raw) => toQuestion(raw))
}

/**
 * Deterministic daily set: one question from each of five categories (chosen and
 * ordered by the seeded `rng`), with options shuffled by the same `rng`.
 * Categories are walked in the fixed order of BANK so the output depends only on the seed.
 */
export function buildDailyQuiz(rng: Rng, count = 5): Question[] {
  const ids = shuffle(Object.keys(BANK) as CategoryId[], rng).slice(0, count)
  return ids.map((id) => {
    const bank = BANK[id]
    const raw = bank[Math.floor(rng() * bank.length)]
    return toQuestion(raw, rng)
  })
}

/**
 * A stream of questions that never repeats until every question in the pool has
 * been used, then reshuffles (avoiding an immediate repeat across the seam).
 */
export function createQuestionSource(category: CategorySelection) {
  const pool: Raw[] =
    category === 'all' ? (Object.keys(BANK) as CategoryId[]).flatMap((id) => BANK[id]) : BANK[category]
  let queue: Raw[] = []
  let last: Raw | undefined

  function refill() {
    queue = shuffle(pool)
    if (queue.length > 1 && queue[queue.length - 1] === last) {
      ;[queue[0], queue[queue.length - 1]] = [queue[queue.length - 1], queue[0]]
    }
  }

  return {
    poolSize: pool.length,
    take(n: number): Question[] {
      const out: Question[] = []
      for (let i = 0; i < n; i++) {
        if (queue.length === 0) refill()
        const raw = queue.pop() as Raw
        last = raw
        out.push(toQuestion(raw))
      }
      return out
    },
  }
}

export function poolSize(category: CategorySelection) {
  return category === 'all'
    ? (Object.keys(BANK) as CategoryId[]).reduce((n, id) => n + BANK[id].length, 0)
    : BANK[category].length
}
