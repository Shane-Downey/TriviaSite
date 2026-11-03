import type { CategoryId } from './categories'

// [question, correct answer, [three wrong answers]]
type Raw = [string, string, [string, string, string]]

const BANK: Record<CategoryId, Raw[]> = {
  general: [
    ['How many continents are there on Earth?', 'Seven', ['Five', 'Six', 'Eight']],
    ['Which planet is known as the Red Planet?', 'Mars', ['Venus', 'Jupiter', 'Mercury']],
    ['What is the largest ocean on Earth?', 'Pacific Ocean', ['Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean']],
    ['How many colors are in a traditional rainbow?', 'Seven', ['Five', 'Six', 'Eight']],
    ['What is the main language spoken in Brazil?', 'Portuguese', ['Spanish', 'English', 'Italian']],
    ['Which animal is the tallest in the world?', 'Giraffe', ['Elephant', 'Ostrich', 'Camel']],
    ['What is the hardest natural substance on Earth?', 'Diamond', ['Quartz', 'Granite', 'Iron']],
    ['How many minutes are there in one day?', '1,440', ['1,240', '1,600', '2,400']],
    ['Which metal is liquid at normal room temperature?', 'Mercury', ['Lead', 'Copper', 'Silver']],
    ['Which is the only mammal that can truly fly?', 'Bat', ['Flying squirrel', 'Sugar glider', 'Colugo']],
    ['What do bees collect from flowers to make honey?', 'Nectar', ['Sap', 'Water', 'Resin']],
    ['How many strings does a standard violin have?', 'Four', ['Three', 'Five', 'Six']],
    ['What is the currency of Japan?', 'Yen', ['Won', 'Yuan', 'Ringgit']],
    ['How many sides does a hexagon have?', 'Six', ['Five', 'Seven', 'Eight']],
    ['Which fruit is the main ingredient of guacamole?', 'Avocado', ['Mango', 'Lime', 'Papaya']],
    ['What is the smallest prime number?', '2', ['0', '1', '3']],
  ],
  science: [
    ['What is the chemical formula for water?', 'H2O', ['CO2', 'HO2', 'O2H']],
    ['Which gas do plants absorb for photosynthesis?', 'Carbon dioxide', ['Oxygen', 'Nitrogen', 'Hydrogen']],
    ['Which planet is closest to the Sun?', 'Mercury', ['Venus', 'Earth', 'Mars']],
    ['Which part of the cell is known as its powerhouse?', 'Mitochondria', ['Nucleus', 'Ribosome', 'Golgi apparatus']],
    ['What is the lightest chemical element?', 'Hydrogen', ['Helium', 'Lithium', 'Oxygen']],
    ['About how fast does light travel?', '300,000 km per second', ['30,000 km per second', '3,000,000 km per second', '150,000 km per second']],
    ['Which force keeps the planets in orbit around the Sun?', 'Gravity', ['Magnetism', 'Friction', 'Static electricity']],
    ['How many bones does an adult human body have?', '206', ['186', '226', '256']],
    ['Which blood cells carry oxygen around the body?', 'Red blood cells', ['White blood cells', 'Platelets', 'Neurons']],
    ['At sea level, at what temperature does water boil?', '100 °C', ['90 °C', '110 °C', '212 °C']],
    ['What is the scientific study of earthquakes called?', 'Seismology', ['Meteorology', 'Ecology', 'Astronomy']],
    ['Which planet is best known for its bright rings?', 'Saturn', ['Mars', 'Mercury', 'Venus']],
    ['What is the chemical symbol for gold?', 'Au', ['Ag', 'Gd', 'Go']],
    ['What kind of animal is a dolphin?', 'Mammal', ['Fish', 'Reptile', 'Amphibian']],
    ['Which organ produces insulin?', 'Pancreas', ['Liver', 'Kidney', 'Stomach']],
    ['What is the most abundant gas in Earth’s atmosphere?', 'Nitrogen', ['Oxygen', 'Carbon dioxide', 'Argon']],
  ],
  history: [
    ['Who was the first President of the United States?', 'George Washington', ['Thomas Jefferson', 'Abraham Lincoln', 'John Adams']],
    ['Which ancient civilization built the pyramids at Giza?', 'Ancient Egyptians', ['Romans', 'Greeks', 'Persians']],
    ['In which year did World War II end?', '1945', ['1939', '1918', '1950']],
    ['Which Renaissance artist painted the Mona Lisa?', 'Leonardo da Vinci', ['Michelangelo', 'Raphael', 'Botticelli']],
    ['In which year did the Berlin Wall fall?', '1989', ['1979', '1985', '1991']],
    ['Who was the first person to walk on the Moon?', 'Neil Armstrong', ['Buzz Aldrin', 'Yuri Gagarin', 'John Glenn']],
    ['In which year did the Titanic sink?', '1912', ['1905', '1915', '1921']],
    ['Which ship carried the Pilgrims to America in 1620?', 'The Mayflower', ['The Santa Maria', 'The Endeavour', 'The Beagle']],
    ['Who was Britain’s Prime Minister for most of World War II?', 'Winston Churchill', ['Neville Chamberlain', 'Clement Attlee', 'Margaret Thatcher']],
    ['Which ancient wonder stood in the Egyptian city of Alexandria?', 'The Lighthouse (Pharos)', ['The Hanging Gardens', 'The Colossus', 'The Temple of Artemis']],
    ['In which year did the French Revolution begin?', '1789', ['1776', '1804', '1815']],
    ['Who was the first emperor of a unified China?', 'Qin Shi Huang', ['Kublai Khan', 'Sun Yat-sen', 'Confucius']],
    ['Which empire did Hernán Cortés conquer?', 'The Aztec Empire', ['The Inca Empire', 'The Maya Empire', 'The Ottoman Empire']],
    ['In which year was the Magna Carta sealed?', '1215', ['1066', '1348', '1492']],
    ['Who led India’s independence movement with nonviolent protest?', 'Mahatma Gandhi', ['Nelson Mandela', 'Martin Luther King Jr.', 'Ho Chi Minh']],
    ['Which superpower dissolved in 1991, ending the Cold War?', 'The Soviet Union', ['Austria-Hungary', 'The Ottoman Empire', 'Prussia']],
    ['In which year did Columbus first sail across the Atlantic?', '1492', ['1453', '1519', '1607']],
  ],
  geography: [
    ['What is the capital of Australia?', 'Canberra', ['Sydney', 'Melbourne', 'Perth']],
    ['Which river flows through Cairo?', 'The Nile', ['The Congo', 'The Niger', 'The Tigris']],
    ['Which is the largest country in the world by area?', 'Russia', ['Canada', 'China', 'United States']],
    ['In which mountain range is Mount Everest?', 'The Himalayas', ['The Andes', 'The Alps', 'The Rockies']],
    ['Which is the largest hot desert in the world?', 'The Sahara', ['The Gobi', 'The Kalahari', 'The Arabian Desert']],
    ['What is the capital of Japan?', 'Tokyo', ['Kyoto', 'Osaka', 'Seoul']],
    ['In which country is Machu Picchu?', 'Peru', ['Chile', 'Bolivia', 'Mexico']],
    ['What is the smallest country in the world?', 'Vatican City', ['Monaco', 'San Marino', 'Liechtenstein']],
    ['Which ocean lies between Africa and Australia?', 'Indian Ocean', ['Atlantic Ocean', 'Pacific Ocean', 'Arctic Ocean']],
    ['What is the capital of Canada?', 'Ottawa', ['Toronto', 'Vancouver', 'Montreal']],
    ['Which country is shaped like a boot?', 'Italy', ['Greece', 'Portugal', 'Chile']],
    ['Which strait separates Spain from Morocco?', 'Strait of Gibraltar', ['Bering Strait', 'Strait of Malacca', 'Strait of Hormuz']],
    ['What is the capital of Brazil?', 'Brasília', ['Rio de Janeiro', 'São Paulo', 'Buenos Aires']],
    ['Which is the largest US state by area?', 'Alaska', ['Texas', 'California', 'Montana']],
    ['In which country is the city of Marrakech?', 'Morocco', ['Tunisia', 'Egypt', 'Algeria']],
    ['Which is the world’s highest waterfall?', 'Angel Falls', ['Niagara Falls', 'Victoria Falls', 'Iguazú Falls']],
  ],
  'movies-tv': [
    ['Which animated film features a lion cub named Simba?', 'The Lion King', ['Bambi', 'Tarzan', 'Madagascar']],
    ['Who directed the 1993 film Jurassic Park?', 'Steven Spielberg', ['James Cameron', 'George Lucas', 'Ridley Scott']],
    ['Which Hogwarts house is Harry Potter sorted into?', 'Gryffindor', ['Slytherin', 'Hufflepuff', 'Ravenclaw']],
    ['Which film features the line “I’ll be back”?', 'The Terminator', ['Predator', 'RoboCop', 'Die Hard']],
    ['What is the name of the cowboy doll in Toy Story?', 'Woody', ['Buzz', 'Rex', 'Slinky']],
    ['In which TV show does Walter White become a drug manufacturer?', 'Breaking Bad', ['The Wire', 'Ozark', 'Dexter']],
    ['Who played Jack Dawson in Titanic?', 'Leonardo DiCaprio', ['Brad Pitt', 'Matt Damon', 'Johnny Depp']],
    ['Which sitcom is set around a coffee shop called Central Perk?', 'Friends', ['Seinfeld', 'Cheers', 'How I Met Your Mother']],
    ['What was Pixar’s first feature-length film?', 'Toy Story', ['A Bug’s Life', 'Finding Nemo', 'Monsters, Inc.']],
    ['In which film do the blue Na’vi live on the moon Pandora?', 'Avatar', ['Dune', 'Tron', 'Star Trek']],
    ['Who carries the One Ring to Mount Doom in The Lord of the Rings?', 'Frodo Baggins', ['Gandalf', 'Aragorn', 'Legolas']],
    ['Which TV series is set in the continent of Westeros?', 'Game of Thrones', ['The Witcher', 'Vikings', 'Outlander']],
    ['What is the name of Dorothy’s dog in The Wizard of Oz?', 'Toto', ['Fido', 'Benji', 'Lassie']],
    ['Which superhero’s secret identity is Bruce Wayne?', 'Batman', ['Superman', 'Iron Man', 'Daredevil']],
    ['In Disney’s Frozen, what is Elsa’s sister called?', 'Anna', ['Moana', 'Rapunzel', 'Ariel']],
    ['Who directed the 2010 film Inception?', 'Christopher Nolan', ['Denis Villeneuve', 'Quentin Tarantino', 'Martin Scorsese']],
    ['Which TV series features a place called the Upside Down?', 'Stranger Things', ['Dark', 'Black Mirror', 'Westworld']],
  ],
  sports: [
    ['How many players does a soccer team have on the pitch?', '11', ['9', '10', '12']],
    ['Which country hosted the 2016 Summer Olympics?', 'Brazil', ['China', 'United Kingdom', 'Japan']],
    ['In tennis, what is a score of zero called?', 'Love', ['Nil', 'Blank', 'Zip']],
    ['How many rings are on the Olympic flag?', 'Five', ['Four', 'Six', 'Seven']],
    ['Which sport is played with a shuttlecock?', 'Badminton', ['Squash', 'Tennis', 'Table tennis']],
    ['Which country won the 2018 FIFA World Cup?', 'France', ['Croatia', 'Brazil', 'Germany']],
    ['How many players per team are on the court in basketball?', 'Five', ['Four', 'Six', 'Seven']],
    ['In which sport is Tiger Woods a famous champion?', 'Golf', ['Tennis', 'Boxing', 'Baseball']],
    ['In which sport do players score a “touchdown”?', 'American football', ['Baseball', 'Basketball', 'Ice hockey']],
    ['How long is a full marathon?', '42.195 km', ['21.1 km', '40 km', '50 km']],
    ['Which country has won the most men’s FIFA World Cups?', 'Brazil', ['Germany', 'Italy', 'Argentina']],
    ['Which gymnastics apparatus has two handles on a padded body?', 'Pommel horse', ['Balance beam', 'Rings', 'Parallel bars']],
    ['On what surface is the Wimbledon tennis tournament played?', 'Grass', ['Clay', 'Hard court', 'Carpet']],
    ['How many points is a basket worth inside the three-point line?', 'Two', ['One', 'Three', 'Four']],
    ['Which sprinter is nicknamed “Lightning Bolt”?', 'Usain Bolt', ['Michael Phelps', 'Carl Lewis', 'Mo Farah']],
    ['How many holes are played in a full round of golf?', '18', ['9', '12', '21']],
    ['Which country is the birthplace of sumo wrestling?', 'Japan', ['China', 'South Korea', 'Mongolia']],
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
export function buildQuiz(id: CategoryId): Question[] {
  return shuffle(BANK[id])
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
export function createQuestionSource(category: CategoryId | 'all') {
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

export function poolSize(category: CategoryId | 'all') {
  return category === 'all'
    ? (Object.keys(BANK) as CategoryId[]).reduce((n, id) => n + BANK[id].length, 0)
    : BANK[category].length
}
