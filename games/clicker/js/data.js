
export const animals = [
    {
        id: "rabbit",
        name: "European Rabbit",
        rarity: "common",
        description: "Rabbits can see almost 360 degrees around themselves, helping them spot predators approaching from nearly any direction.",
        image: "../../img/clicker/animals/rabbit.png",
        bonusText: "+4 currency per second",
        bonuses: { cps: 4 }
    },
    {
        id: "hedgehog",
        name: "European Hedgehog",
        rarity: "common",
        description: "Hedgehogs have around 5,000 to 7,000 spines, and they replace them regularly throughout their lives.",
        image: "../../img/clicker/animals/hedgehog.png",
        bonusText: "+4 currency per click",
        bonuses: { clickFlat: 4 }
    },
    {
        id: "deer",
        name: "Sika Deer",
        rarity: "common",
        description: "Sika deer can make a wide range of sounds, including whistles, barks and screams.",
        image: "../../img/clicker/animals/deer.png",
        bonusText: "+1 currency per click, +2 currency per second",
        bonuses: { clickFlat: 1, cps: 2 }
    },
    {
        id: "ant",
        name: "Fire Ants",
        rarity: "common",
        description: "Fire ants can link their bodies together to form floating rafts and survive floods.",
        image: "../../img/clicker/animals/ants.png",
        bonusText: "+2 currency per click",
        bonuses: { clickFlat: 2 }
    },
    {
        id: "squirrel",
        name: "Red Squirrel",
        rarity: "common",
        description: "Red squirrels use their bushy tails for balance, warmth and communication.",
        image: "../../img/clicker/animals/squirrel.png",
        bonusText: "+3 currency per second",
        bonuses: { cps: 3 }
    },
    {
        id: "bee",
        name: "Honey Bee",
        rarity: "common",
        description: "Honey bees communicate with each other through a unique 'waggle dance' to share information about food sources.",
        image: "../../img/clicker/animals/bee.png",
        bonusText: "+1,5 currency per click, +1,5 currency per second",
        bonuses: { clickFlat: 1.5, cps: 1.5 }
    },
    {
        id: "chinchilla",
        name: "Short-Tailed Chinchilla",
        rarity: "common",
        description: "Chinchillas can jump several times their own body length, using their powerful hind legs to escape danger.",
        image: "../../img/clicker/animals/chinchilla.png",
        bonusText: "+3 currency per click",
        bonuses: { clickFlat: 3 }
    },
    {
        id: "rhino",
        name: "White Rhinoceros",
        rarity: "common",
        description: "Despite their name, white rhinos are actually grey. Their name probably comes from a mistranslation of the Dutch word for wide.",
        image: "../../img/clicker/animals/rhino.png",
        bonusText: "+3 currency per click, +1 currency per second",
        bonuses: { clickFlat: 3, cps: 1 }
    },
    {
        id: "shrimp",
        name: "Shrimp",
        rarity: "common",
        description: "Some shrimp species have transparent bodies, making them surprisingly difficult to spot underwater.",
        image: "../../img/clicker/animals/shrimp.png",
        bonusText: "+3 currency per click",
        bonuses: { clickFlat: 3 }
    },
    {
        id: "robin",
        name: "Robin",
        rarity: "common",
        description: "European robins are famously territorial and may attack their own reflection, mistaking it for a rival.",
        image: "../../img/clicker/animals/robin.png",
        bonusText: "+0,25% animal discovery chance",
        bonuses: { animalPct: 0.0025 }
    },
    {
        id: "toad",
        name: "Yellow-bellied Toad",
        rarity: "common",
        description: "When threatened, this toad can expose its brightly coloured belly to warn predators that it is poisonous.",
        image: "../../img/clicker/animals/toad.png",
        bonusText: "+1% rare animal chance",
        bonuses: { rarePct: 0.002 }
    },
    {
        id: "rat",
        name: "Brown Rat",
        rarity: "common",
        description: "Rats can laugh at ultrasonic frequencies when tickled, even though humans cannot hear it.",
        image: "../../img/clicker/animals/rat.png",
        bonusText: "+3 currency per second",
        bonuses: { cps: 3 }
    },
    {
        id: "owl",
        name: "Eagle Owl",
        rarity: "rare",
        description: "Eagle owls have such powerful talons that they can catch prey much larger than themselves.",
        image: "../../img/clicker/animals/owl.png",
        bonusText: "+4 currency per click, +4 currency per second",
        bonuses: { clickFlat: 4, cps: 4 }
    },
    {
        id: "frog",
        name: "Glass Frogs",
        rarity: "rare",
        description: "Some glass frogs can make their blood less visible by hiding most of their red blood cells in their liver while resting.",
        image: "../../img/clicker/animals/frogs.png",
        bonusText: "+0,5% animal discovery chance",
        bonuses: { animalPct: 0.005 }
    },
    {
        id: "wolf",
        name: "Eurasian Wolf",
        rarity: "rare",
        description: "Wolves can travel enormous distances in search of food, sometimes covering more than 50 kilometres in a single day.",
        image: "../../img/clicker/animals/wolf.png",
        bonusText: "+2,5% rare animal chance",
        bonuses: { rarePct: 0.025 }
    },
    {
        id: "bear",
        name: "Brown Bear",
        rarity: "rare",
        description: "Brown bears can smell food from several kilometres away, making their sense of smell far better than their eyesight.",
        image: "../../img/clicker/animals/bear.png",
        bonusText: "+10 currency per click",
        bonuses: { clickFlat: 10 }
    },
    {
        id: "lynx",
        name: "Eurasian Lynx",
        rarity: "rare",
        description: "A lynx's enormous paws act like natural snowshoes, helping it move across deep snow.",
        image: "../../img/clicker/animals/lynx.png",
        bonusText: "+10 currency per second",
        bonuses: { cps: 10 }
    },
    {
        id: "dragonfly",
        name: "Grashawk Dragonfly",
        rarity: "rare",
        description: "Dragonflies can fly forwards, backwards and sideways.",
        image: "../../img/clicker/animals/dragonfly.png",
        bonusText: "0,5% epic animal chance, +5 currency per second",
        bonuses: { epicPct: 0.006, cps: 5 }
    },
    {
        id: "fox",
        name: "Red Fox",
        rarity: "epic",
        description: "In Japanese folklore, foxes are regarded as sacred animals and messengers of the deity Inari.",
        image: "../../img/clicker/animals/fox.png",
        bonusText: "1,5% mythical animal chance, +0,5% animal discovery chance",
        bonuses: { mythicalPct: 0.015, animalPct: 0.005 }
    },
    {
        id: "raccoon",
        name: "Common Raccoon",
        rarity: "epic",
        description: "Raccoons have extremely sensitive front paws and can recognise objects through touch alone.",
        image: "../../img/clicker/animals/raccoon.png",
        bonusText: "+1% animal discovery chance",
        bonuses: { animalPct: 0.01 }
    },
    {
        id: "penguin",
        name: "Humboldt Penguin",
        rarity: "epic",
        description: "Male Humboldt penguins have been known to raise chicks together, adopting eggs abandoned by other pairs.",
        image: "../../img/clicker/animals/penguin.png",
        bonusText: "+20 currency per click",
        bonuses: { clickFlat: 20 }
    },
    {
        id: "crow",
        name: "Carrion Crow",
        rarity: "epic",
        description: "Crows can recognise individual human faces and remember people who have treated them badly.",
        image: "../../img/clicker/animals/crow.png",
        bonusText: "+20 currency per second",
        bonuses: { cps: 20 }
    },
    {
        id: "dragon",
        name: "Dragon (Malzeno)",
        rarity: "mythical",
        description: "A Elder Dragon from a distant world, always followed by a swarm of leech-like creatures.",
        image: "../../img/clicker/animals/dragon.png",
        bonusText: "+10% currency per second",
        bonuses: { cpsPct: 0.10 }
    },
    {
        id: "weird-bug",
        name: "Weird Bug (Knight)",
        rarity: "mythical",
        description: "A weird bug which suddenly appeared in a kingdom far away. Noone knows where it came from or what it's purpose is.",
        image: "../../img/clicker/animals/bug.png",
        bonusText: "+10% click value",
        bonuses: { clickPct: 0.10  }
    }
];


export const animalVariants = [
    
    {
        id: "rabbit-variant",
        baseAnimalId: "rabbit",
        name: "Arctic Hare",
        description: "	Arctic hares can run at speeds of up to 60 kilometres per hour.",
        image: "../../img/clicker/animals/rabbit-arctic-hare.png"
    },

    {
        id: "hedgehog-variant",
        baseAnimalId: "hedgehog",
        name: "Long-Eared Hedgehog",
        description: "Its enormous ears help it hear approaching insects and release excess body heat.",
        image: "../../img/clicker/animals/hedgehog-ear.png"
    },
    {
        id: "deer-variant",
        baseAnimalId: "deer",
        name: "Reindeer",
        description: "Reindeer are the only deer species in which both males and females normally grow antlers.",
        image: "../../img/clicker/animals/deer-reindeer.png"
    },
    {
        id: "ant-variant",
        baseAnimalId: "ant",
        name: "Bullant",
        description: "Bull ants can use their powerful jaws to grab onto attackers and deliver a painful sting.",
        image: "../../img/clicker/animals/ant-bullant.png"
    },
    {
        id: "squirrel-variant",
        baseAnimalId: "squirrel",
        name: "Asian tri-coloured squirrel",
        description: "Squirrels sometimes pretend to bury food to trick other animals that might be watching them.",
        image: "../../img/clicker/animals/squirrel-tri-colored.png"
    },
    {
        id: "bee-variant",
        baseAnimalId: "bee",
        name: "Bumblebee",
        description: "Bumblebees can warm up their flight muscles by shivering, allowing them to fly in surprisingly cold weather.",
        image: "../../img/clicker/animals/bee-bumblebee.png"
    },
    {
        id: "chinchilla-variant",
        baseAnimalId: "chinchilla",
        name: "Long-Tailed Chinchilla",
        description: "Chinchillas take dust baths instead of water baths to keep their incredibly thick fur clean.",
        image: "../../img/clicker/animals/chinchilla-longtailed.png"
    },
    {
        id: "rhino-variant",
        baseAnimalId: "rhino",
        name: "Sumatran Rhinoceros",
        description: "Sumatran rhinos are covered in reddish-brown hair, making them look more like ancient woolly rhinos.",
        image: "../../img/clicker/animals/rhino-sumatran.png"
    },
    {
        id: "shrimp-variant",
        baseAnimalId: "shrimp",
        name: "Mantis Shrimp",
        description: "A mantis shrimp's powerful strike can create tiny collapsing bubbles that release additional energy when they burst.",
        image: "../../img/clicker/animals/shrimp-mantis.png"
    },
    {
        id: "robin-variant",
        baseAnimalId: "robin",
        name: "White-starred Robin",
        description: "Robins often use different calls to warn others about approaching predators.",
        image: "../../img/clicker/animals/robin-white-stared.png"
    },
    {
        id: "toad-variant",
        baseAnimalId: "toad",
        name: "Mexican Burrowing Toad",
        description: "This toad spends much of its life underground and emerges during heavy rains to breed.",
        image: "../../img/clicker/animals/toad-burrowing.png"
    },
    {
        id: "rat-variant",
        baseAnimalId: "rat",
        name: "Ricefield Rat",
        description: "Despite its name, the ricefield rat eats much more than rice, including insects and other small animals.",
        image: "../../img/clicker/animals/rat-ricefield.png"
    },
    {
        id: "owl-variant",
        baseAnimalId: "owl",
        name: "Barn-Owl",
        description: "	A barn owl can locate prey in complete darkness using sound alone.",
        image: "../../img/clicker/animals/owl-barn.png"
    },
    {
        id: "frog-variant",
        baseAnimalId: "frog",
        name: "Strawberry poison dart Frog",
        description: "Some strawberry poison dart frogs carry their tadpoles on their backs and transport them to tiny pools of water.",
        image: "../../img/clicker/animals/frog-strawberry.png"
    },
    {
        id: "wolf-variant",
        baseAnimalId: "wolf",
        name: "Arctic Wolf",
        description: "Arctic wolves have furry paws that provide insulation and help them walk across ice and snow.",
        image: "../../img/clicker/animals/wolf-arctic.png"
    },
    {
        id: "bear-variant",
        baseAnimalId: "bear",
        name: "Panda Bear",
        description: "Giant pandas have a special wrist bone that works like an extra thumb to help them grip bamboo.",
        image: "../../img/clicker/animals/bear-panda.png"
    },
    {
        id: "lynx-variant",
        baseAnimalId: "lynx",
        name: "Canada Lynx",
        description: "Canada lynx are specialised hunters of snowshoe hares, which make up most of their diet.",
        image: "../../img/clicker/animals/lynx-canada.png"
    },
    {
        id: "dragonfly-variant",
        baseAnimalId: "dragonfly",
        name: "Migrant hawker Dragonfly",
        description: "Migrant hawker dragonflies can travel across seas during migration, sometimes covering hundreds of kilometres.",
        image: "../../img/clicker/animals/dragonfly-hawk.png"
    },
    {
        id: "fox-variant",
        baseAnimalId: "fox",
        name: "Arctic Fox",
        description: "Arctic foxes can survive temperatures as low as -50°C thanks to their thick fur and compact bodies.",
        image: "../../img/clicker/animals/fox-snow.png"
    },
    {
        id: "raccoon-variant",
        baseAnimalId: "raccoon",
        name: "Crab-eating raccoon",
        description: "Unlike many raccoons, as the name suggests, this species is particularly adapted to searching for crabs and other aquatic animals.",
        image: "../../img/clicker/animals/raccoon-crab.png"
    },
    {
        id: "penguin-variant",
        baseAnimalId: "penguin",
        name: "King Penguin",
        description: "King penguins can dive more than 300 metres underwater while hunting for food.",
        image: "../../img/clicker/animals/penguin-king.png"
    },
    {
        id: "crow-variant",
        baseAnimalId: "crow",
        name: "Hooded Crow",
        description: "Hooded crows sometimes pretend to hide food in one place before secretly moving it elsewhere to fool other animals.",
        image: "../../img/clicker/animals/crow-hooded.png"
    },
    {
        id: "dragon-variant",
        baseAnimalId: "dragon",
        name: "Primordial Dragon (Malzeno)",
        description: "The original form of Malzeno, it rid itself of its leech-like parasites to return to its mroe sturdy, silver and golden appearance.",
        image: "../../img/clicker/animals/dragon-primordial.png"
    },
    {
        id: "weird-bug-variant",
        baseAnimalId: "weird-bug",
        name: "Weird Bug (Hornet)",
        description: "A weird bug protecting a long lost kingdom. Who knows what connects her to this fallen kingdom?",
        image: "../../img/clicker/animals/bug-hornet.png"
    }
];
export const allAnimals = [
  ...animals,
  ...animalVariants.map(variant => {
    const original = animals.find(
      animal => animal.id === variant.baseAnimalId
    );

    return {
      ...original,
      ...variant,
      rarity: original.rarity,
      bonusText: original.bonusText,
      bonuses: { ...original.bonuses }
    };
  })
];


export const upgrades = [

    {
        id: "clickPower",
        name: "Stronger Clicks",
        description: "+1 currency per manual click",
        baseCost: 15,
        multiplier: 1.5,
        level: 0,
        effect: "click"
    },

    {
        id: "autoClick",
        name: "Automatic Collector",
        description: "+1 currency per second",
        baseCost: 15,
        multiplier: 1.5,
        level: 0,
        effect: "auto"
    },

    {
        id: "animalLuck",
        name: "Animal Attraction",
        description: "+0.25% animal discovery chance",
        baseCost: 100,
        multiplier: 1.5,
        effect: "animal",
        level: 0,
        maxLevel: 20
    },

    {
        id: "rareLuck",
        name: "Luck",
        description: "+1% Epic and +1% Mythical chance",
        baseCost: 200,
        multiplier: 2,
        effect: "rare",
        level: 0,
        maxLevel: 10
    },

    {
        id: "animalTracker",
        name: "Animal Tracker",
        description: "Attempts to discover an animal once every 5 seconds.",
        baseCost: 500,
        multiplier: 1,
        effect: "catch",
        level: 0,
        maxLevel: 1
    },

    {
        id: "animalSanctuary",
        name: "Animal Sanctuary",
        description: "Increases all bonuses from owned animals by 50%, including rarity chances.",
        baseCost: 5000,
        multiplier: 1,
        effect: "animalBoost",
        level: 0,
        maxLevel: 1
    },

    {
        id: "doubleDiscovery",
        name: "Double Discovery",
        description: "5% chance to discover an additional animal.",
        baseCost: 6000,
        multiplier: 1,
        effect: "doubleDiscovery",
        level: 0,
        maxLevel: 1
    },

    {
        id: "variantResearch",
        name: "Variant Research",
        description: "Unlocks animal variants.",
        baseCost: 7500,
        multiplier: 1,
        effect: "variants",
        level: 0,
        maxLevel: 1
    }

];
