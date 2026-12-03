import jaggeryBlocks from "../assets/gur.jpeg";
import jaggeryPowder from "../assets/gur-powder.jpeg";
import jaggeryCubes from "../assets/fresh-gur.jpeg";
import freshgurSyrup from "../assets/freshgur-syrup.jpeg";
import blocksGalleryImage from "../assets/gur-frame.jpeg";
import blocksFieldImage from "../assets/image_52c69e5e.jpeg";
import powderGalleryImage from "../assets/image_f5dbc933.jpeg";

export const gurProducts = [
  {
    id: "gur-life-blocks",
    price: 0,
    name: "Jaggery Blocks",
    description: "Rustic jaggery brings molasses-like depth to traditional sweets and slow-cooked sauces. Crumble a little in for a rounded finish.",
    image: jaggeryBlocks,
    images: [jaggeryBlocks, blocksGalleryImage, blocksFieldImage],
  },
  {
    id: "gur-life-powder",
    price: 0,
    name: "Jaggery Powder",
    description: "This fine jaggery dissolves in warm milk and adds a caramel note to puddings. Sprinkle a little over oats or fruit before serving.",
    image: jaggeryPowder,
    images: [jaggeryPowder, powderGalleryImage],
  },
  {
    id: "gur-life-cubes",
    price: 0,
    name: "Jaggery Cubes",
    description: "Small jaggery cubes are easy to portion for lunch boxes, travel or a cup of chai. Enjoy their mellow cane flavour whenever a little sweetness fits.",
    image: jaggeryCubes,
  },
  {
    id: "gur-life-syrup",
    price: 0,
    name: "Liquid Jaggery",
    description: "Flowing liquid jaggery stirs smoothly into drinks, marinades and breakfast toppings. Pour just what you need for a balanced, familiar sweetness.",
    image: freshgurSyrup,
  },
];
